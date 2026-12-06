import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Respiratory courses A: "The airway and lungs" (foundation) and "Breathing and gas exchange" (core).
 * The lessons teach from the canonical anatomy and physiology pages and link to them for the numbers.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const WEST = 'src.west-respiratory';
const BTS_O2 = 'src.bts-oxygen-2017';

const AIRWAY = 'respiratory.course.airway-and-lungs';
const GAS = 'respiratory.course.gas-exchange';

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

export const RESP_COURSES_A: ModuleCourse[] = [
  // ─── Course 1: The airway and lungs ───────────────────────────────────────
  {
    id: AIRWAY,
    system: 'respiratory',
    title: 'The airway and lungs',
    summary:
      'Follow a breath from the nostrils to the air sacs and learn what each part is built to do, how the chest moves air, and how blood and nerves serve the lungs. Each lesson ties the structure to what goes wrong when it fails.',
    audience:
      'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
    level: 'foundation',
    prerequisites: [],
    sources: [OPENSTAX, WEST],
    review: 'draft',
    lessons: [
      // 1 ─ path of air
      {
        id: `${AIRWAY}.path-of-air`,
        title: 'From nose to air sac: the path of a breath',
        objectives: [
          'Trace a breath from the nostrils to the alveoli, naming each structure in order.',
          'Explain how the upper airway warms, moistens and cleans the air before it reaches the lungs.',
          'Explain why the throat of an unconscious person blocks and why moving the jaw or head opens it.',
          'Distinguish the airways that only carry air from the part of the lung that exchanges gas.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'A snoring sound that matters',
            body: [
              'A person collapses and lies on their back. They are still breathing, but each breath makes a snoring sound. Nothing is wrong with their lungs yet: the problem is at the very start of the path that air takes.',
              'To see why, you need the map. Air has one route in and the same route out, and every part of that route has a job and a typical way of failing.',
              'This lesson walks the route once from top to bottom. Later lessons return to the [[anat.larynx|larynx]], the [[anat.bronchial-tree|bronchial tree]] and the [[anat.alveoli|alveoli]] in detail.',
            ],
          },
          {
            title: 'The route, step by step',
            body: [
              'Nose or mouth, then the throat (pharynx): together the [[anat.upper-airway|upper airway]]. Air and food share the pharynx, which is why swallowing and breathing must be coordinated.',
              'The [[anat.larynx|larynx]] (voice box) is the gateway to the lower airway; the vocal folds sit here.',
              'The [[anat.trachea|trachea]] (windpipe) is a tube about 10–12 cm long, held open by C-shaped cartilage rings. It lies in front of the esophagus (the food pipe), not behind it.',
              'At the carina, behind the ridge you can feel near the top of the breastbone (the sternal angle), the trachea divides into the right and left main bronchi.',
              'The bronchi keep dividing, about 23 times in all, into ever smaller bronchioles ([[anat.bronchial-tree|bronchial tree]]) and end in clusters of air sacs, the [[anat.alveoli|alveoli]], where gas exchange happens.',
            ],
          },
          {
            title: 'Conditioning the air',
            body: [
              'Lung tissue is delicate. The nose and throat protect it by warming and moistening the air: by the time air reaches the trachea it is close to body temperature and almost saturated with water vapor.',
              'They also clean it. Nasal hairs stop large particles; a sticky mucus layer traps smaller ones, and tiny hairs (cilia) sweep the mucus toward the throat to be swallowed. In the trachea and bronchi this moving sheet is called the mucociliary escalator.',
              'This matters when the route is bypassed. A breathing tube or tracheostomy delivers gas below the nose, so added humidification and [[proc.airway-suctioning|suctioning]] take over part of the work.',
              'The nose is also the largest single site of airflow resistance in quiet nasal breathing, one reason people switch to mouth breathing when they need to move more air.',
            ],
          },
          {
            title: 'A soft-walled tube: why the throat blocks',
            body: [
              'The trachea has cartilage to hold it open. The pharynx has none: muscle tone keeps it open. Sleep, sedation, intoxication or unconsciousness reduce that tone.',
              'In an unconscious person lying on the back, the tongue and soft palate fall against the back of the throat. This is the most common cause of [[cond.upper-airway-obstruction|upper airway obstruction]], and it explains the snoring in the opening scene.',
              'The tongue is attached to the lower jaw. Tilting the head and lifting the chin, or pushing the jaw forward, pulls the tongue off the back wall. Simple [[dev.airway-adjuncts|airway adjuncts]] do the same job by holding the tongue forward.',
              'Listen to the sound: snoring or gurgling means partial blockage; a harsh noise on breathing in ([[find.stridor|stridor]]) points to narrowing at or above the larynx. Silence in someone making breathing efforts can mean complete blockage.',
            ],
          },
          {
            title: 'Pipes versus exchange surface',
            body: [
              'Roughly the first 16 generations of airway only carry air: the conducting zone. Only the last few, which carry alveoli, exchange gas: the respiratory zone.',
              'The air left in the pipes at the end of a breath in never reaches an alveolus. In a typical adult this is about 150 mL, the anatomic [[phys.dead-space|dead space]].',
              'An analogy that holds: a river spreading into a wide delta. Each branch is narrower than its parent, but there are so many branches that the total cross-section becomes enormous and the air slows almost to a stop at the alveoli.',
              'Misconception: "gas exchange happens all along the airways." It does not. The trachea and bronchi are plumbing; oxygen enters the blood only across the thin walls of the alveoli.',
              'Misconception: "the lungs pull the air in." The lungs have no muscle to do that. The diaphragm and chest wall enlarge the chest and air flows in; the lesson on the pleura explains how.',
            ],
          },
        ],
        activity: {
          id: 'tool.body-atlas',
          prompt:
            'Open the respiratory system in the body atlas. Starting at the nose, trace the airway down to one lung and say each structure aloud in order. Find where the trachea ends and note how close it lies to the heart and great vessels.',
        },
        checks: [
          check(`${AIRWAY}.path-of-air`, 1, 'Airway anatomy', 'decision', 1,
            'An adult is found unresponsive on their back, breathing with a loud snoring sound. What is the most likely cause of the noise, and what addresses it?',
            [
              'Fluid in the alveoli; sitting the person upright clears it',
              'The tongue and soft palate lying against the back of the throat; tilting the head and lifting the chin (jaw thrust if spinal injury is suspected) moves the tongue forward',
              'Spasm of the muscle around the small bronchi; it settles once the person wakes',
              'Collapse of the trachea; pressing on the front of the neck holds it open',
            ],
            1,
            'The pharynx has no cartilage and stays open through muscle tone, which is lost in unconsciousness, so the tongue falls back; opening the airway moves it forward. The trachea is the tempting wrong answer, but its cartilage rings keep it open, and pressing on the neck would not help.',
            ['anat.upper-airway', 'cond.upper-airway-obstruction', 'dev.airway-adjuncts'], [OPENSTAX]),
          check(`${AIRWAY}.path-of-air`, 2, 'Airway anatomy', 'recall', 1,
            'Where along the path of a breath does oxygen actually pass into the blood?',
            [
              'Across the lining of the nose, where the blood supply is richest',
              'Along the whole length of the trachea and bronchi',
              'Mainly in the main bronchi, because they are the widest airways',
              'Only at the far end of the tree, across the thin walls of the alveoli and the smallest airways that carry them',
            ],
            3,
            'About the first 16 generations of airway only conduct air; gas exchange needs the very thin, capillary-wrapped wall of the alveoli. The rich blood supply of the nose is tempting, but it is there to warm and moisten the air, not to take up oxygen.',
            ['anat.bronchial-tree', 'anat.alveoli', 'phys.dead-space'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.path-of-air`, 3, 'Airway anatomy', 'interpretation', 2,
            'A patient breathes through a tracheostomy tube, so inspired gas no longer passes through the nose and throat. Which problem follows most directly from bypassing the upper airway?',
            [
              'The gas arrives cooler and drier, so secretions thicken unless humidification is added',
              'The anatomic dead space becomes larger than before',
              'The vocal folds can no longer open on inspiration',
              'The trachea loses its cartilage support and tends to collapse',
            ],
            0,
            'Warming, humidifying and filtering are the upper airway\'s jobs; bypass them and dry gas reaches the lower airway, so humidification and suctioning take over. Dead space is the tempting option, but a tracheostomy reduces anatomic dead space rather than increasing it.',
            ['anat.upper-airway', 'anat.trachea', 'proc.airway-suctioning'], [OPENSTAX, WEST]),
        ],
        summary: [
          'Air travels nose or mouth → pharynx → larynx → trachea → bronchi → bronchioles → alveoli; only the last part exchanges gas.',
          'The upper airway warms, moistens and filters air, and is the part most easily blocked because muscle tone, not cartilage, holds it open.',
          'About 150 mL of each breath stays in the conducting airways as anatomic dead space.',
        ],
      },

      // 2 ─ larynx
      {
        id: `${AIRWAY}.larynx-and-airway-protection`,
        title: 'The larynx: guarding the airway',
        objectives: [
          'Explain the three jobs of the larynx: protecting the lower airway, regulating airflow and making sound.',
          'Trace what happens at the larynx during a swallow and during a cough.',
          'Predict who is at risk of aspiration when laryngeal reflexes or the cough are weak.',
          'Recognize stridor and a changed voice as warnings of narrowing at the larynx.',
        ],
        minutes: 10,
        sections: [
          {
            title: 'One crossroads, two destinations',
            body: [
              'Every swallow sends food and drink across the entrance to the lungs. Most people do this hundreds of times a day without trouble because the [[anat.larynx|larynx]] closes the airway each time.',
              'After a stroke, with sedation or intoxication, or with a breathing tube in place, that protection can fail. Food, saliva or stomach contents then enter the lungs: [[cond.aspiration|aspiration]].',
              'The larynx sits at the front of the neck between the throat and the [[anat.trachea|trachea]]. You can feel its largest cartilage, the thyroid cartilage (Adam\'s apple), move up when you swallow.',
            ],
          },
          {
            title: 'What it is made of',
            body: [
              'A frame of cartilages suspended from the hyoid bone. The thyroid cartilage is the shield at the front; below it the cricoid cartilage is the only complete ring of cartilage in the airway.',
              'Between those two, in the midline, is a soft gap close to the skin: the cricothyroid membrane. It is the site of the emergency front-of-neck airway, a procedure for trained providers under local protocol.',
              'The epiglottis is a leaf of elastic cartilage above the opening. The vocal folds (cords) and the gap between them form the glottis, usually described as the narrowest part of the adult airway.',
              'All of its nerves come from the vagus nerve. The recurrent laryngeal nerve drives nearly every muscle that moves the vocal folds; on the left it loops down under the [[aortic-arch|aortic arch]] before climbing back to the larynx.',
            ],
          },
          {
            title: 'Three jobs',
            body: [
              'Protection: during a swallow the larynx rises, the epiglottis folds over the inlet and the vocal folds close, so food is directed into the esophagus.',
              'Airflow: the vocal folds are pulled apart with each breath in. For a cough they close while the chest builds pressure, then open suddenly to release a fast jet of air that clears the airway.',
              'Voice: breathed-out air sets the closed folds vibrating; their tension and length set the pitch.',
              'Misconception: "the epiglottis is the lid that keeps food out." It helps, but the rise of the larynx and, above all, closure of the vocal folds and a working cough are what protect the lungs.',
            ],
          },
          {
            title: 'When the gateway narrows',
            body: [
              'Because the glottis is narrow, a small amount of swelling causes a large rise in resistance. Compare a thin layer of ice inside a drinking straw with the same layer inside a drainpipe.',
              'Warning signs are a harsh sound on breathing in ([[find.stridor|stridor]]) and a hoarse or muffled voice. They point to [[cond.upper-airway-obstruction|upper airway obstruction]] and need urgent senior help.',
              'Causes act at the same level: allergic swelling in [[cond.anaphylaxis|anaphylaxis]], heat injury after [[cond.smoke-inhalation|smoke inhalation]] and infection of the epiglottis ([[cond.epiglottitis|epiglottitis]]).',
              'Stridor is not wheeze. Stridor comes from the larynx or above and is heard on breathing in; [[find.wheeze|wheeze]] comes from narrowed bronchi inside the chest and is usually louder on breathing out. They call for different thinking.',
            ],
          },
          {
            title: 'When protection fails',
            body: [
              'A weak or absent cough and poor laryngeal closure, as after a stroke, with sedation or with a tube passing between the cords, raise the risk of aspiration.',
              'Irritation of the larynx by secretions, blood or instruments in a lightly sedated patient can trigger reflex closure of the folds (laryngospasm).',
              'Damage to one recurrent laryngeal nerve, from neck surgery or a chest tumor such as [[cond.lung-cancer|lung cancer]], causes hoarseness. Damage on both sides can leave the folds near the midline and obstruct breathing.',
              'A breathing tube ([[proc.endotracheal-intubation|endotracheal intubation]]) passes between the vocal folds; a [[dev.supraglottic-airway|supraglottic airway]] seals above the inlet instead.',
            ],
          },
        ],
        activity: {
          id: 'tool.lung-sounds',
          prompt:
            'Play stridor, then wheeze. For each, decide in which phase of breathing it is loudest and whether the narrowing is at the larynx or in the bronchi. Say why the difference changes how urgent the airway problem is.',
        },
        checks: [
          check(`${AIRWAY}.larynx-and-airway-protection`, 1, 'Airway protection', 'interpretation', 1,
            'Three days after a stroke, a patient coughs weakly and splutters whenever they drink. What does this most strongly put them at risk of?',
            [
              'Collapse of the trachea during swallowing',
              'Air entering the pleural space',
              'Aspiration, because laryngeal closure and the cough that protect the lower airway are impaired',
              'Spasm of the bronchi caused by the vagus nerve',
            ],
            2,
            'Swallowing safely needs the larynx to rise and the vocal folds to close, backed up by a strong cough; a stroke can weaken all of these, so material enters the lungs. Bronchospasm is tempting because coughing is involved, but the failing step here is protection at the larynx.',
            ['anat.larynx', 'cond.aspiration'], [OPENSTAX]),
          check(`${AIRWAY}.larynx-and-airway-protection`, 2, 'Airway protection', 'safety', 2,
            'A person rescued from a house fire has soot around the mouth, a hoarse voice and a harsh noise each time they breathe in. How should these findings be read?',
            [
              'As signs of narrowing at or above the larynx that may progress to a blocked airway, so help is called early',
              'As wheeze from narrowed bronchi, which is expected after smoke and not urgent',
              'As a normal response to coughing that needs no action while oxygen saturation is normal',
              'As fluid in the alveoli, best managed by lying the person flat',
            ],
            0,
            'Noisy breathing in (stridor) with a changed voice localizes the problem to the larynx or above, where a little more swelling can close the airway; heat injury can progress. Calling it wheeze is the tempting error: wheeze arises in the bronchi and is usually louder on breathing out. A normal saturation does not exclude a threatened airway.',
            ['find.stridor', 'cond.smoke-inhalation', 'cond.upper-airway-obstruction', 'find.wheeze'], [OPENSTAX]),
          check(`${AIRWAY}.larynx-and-airway-protection`, 3, 'Airway protection', 'recall', 2,
            'A patient is hoarse after an operation on the neck. Injury to which nerve best explains a vocal fold that no longer moves?',
            [
              'The phrenic nerve',
              'The glossopharyngeal nerve',
              'The hypoglossal nerve',
              'The recurrent laryngeal nerve, a branch of the vagus',
            ],
            3,
            'The recurrent laryngeal nerve drives nearly all the muscles that move the vocal folds, so injury on one side causes hoarseness. The phrenic nerve is the tempting choice because it also matters for breathing, but it supplies the diaphragm, not the larynx.',
            ['anat.larynx', 'anat.mediastinum'], [OPENSTAX]),
        ],
        summary: [
          'The larynx protects the lower airway, shapes airflow for breathing and coughing, and makes the voice.',
          'Safe swallowing depends on the larynx rising, the vocal folds closing and a working cough; when these fail, aspiration follows.',
          'Stridor or a changed voice means narrowing at the larynx: a small further swelling can block the airway.',
        ],
      },

      // 3 ─ bronchial tree and lobes
      {
        id: `${AIRWAY}.bronchial-tree-and-lobes`,
        title: 'The bronchial tree and the lobes',
        objectives: [
          'Trace the branching of the airways from the main bronchi to the bronchioles and say what changes in the wall on the way.',
          'Explain why inhaled objects and a breathing tube pushed too far tend to enter the right lung.',
          'Explain why a small narrowing of an airway causes a large fall in airflow.',
          'Predict which lobe lies under the stethoscope at the front, side and back of the chest.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Why things go right',
            body: [
              'A child inhales a peanut; an adult aspirates while sedated; a breathing tube is advanced a few centimeters too far. In each case the right lung is the more likely destination.',
              'The reason is geometry. The right main bronchus is wider, shorter and more vertical than the left, more nearly in line with the [[anat.trachea|trachea]]. The left is longer and angles away under the [[aortic-arch|aortic arch]].',
              'So after [[proc.endotracheal-intubation|intubation]], breath sounds heard on the right only suggest a tube sitting in the right main bronchus, ventilating one lung.',
            ],
          },
          {
            title: 'An upside-down tree',
            body: [
              'Order of branching in the [[anat.bronchial-tree|bronchial tree]]: main bronchi → lobar bronchi (three right, two left) → segmental bronchi → smaller bronchi → bronchioles → terminal bronchioles → respiratory bronchioles → [[anat.alveoli|alveolar sacs]].',
              'Bronchi have cartilage plates, mucus glands and cilia. Bronchioles, under about 1 mm wide, have no cartilage: they are held open by the pull of the surrounding lung, like tent walls held out by guy ropes.',
              'A spiral of smooth muscle wraps the airways down to the terminal bronchioles. Vagus nerve fibers narrow the airways and increase mucus; beta-2 receptors on the muscle relax it.',
              'Those two controls are the targets of bronchodilator drugs: [[albuterol]] stimulates beta-2 receptors and [[drug.ipratropium|ipratropium]] blocks the vagal narrowing.',
            ],
          },
          {
            title: 'Small changes in width, large changes in flow',
            body: [
              'Resistance to airflow rises steeply as an airway narrows. For smooth flow it depends on the fourth power of the radius, so halving the radius multiplies resistance sixteen-fold ([[phys.compliance-and-resistance|compliance and resistance]]).',
              'That is why a little muscle spasm, wall swelling and mucus together can turn easy breathing into an [[cond.asthma|asthma]] attack, and why relaxing the muscle helps so quickly.',
              'Airways widen as the lung inflates and narrow as it empties, so the whistle of narrowed airways ([[find.wheeze|wheeze]]) is usually louder on breathing out.',
              'Misconception: "the tiniest airways must have the highest resistance." In health most resistance lies in the medium-sized bronchi; the very small airways are so numerous, side by side, that together they contribute little. Disease there can advance far before routine tests detect it.',
            ],
          },
          {
            title: 'Lobes and fissures',
            body: [
              'The right lung has three lobes (upper, middle, lower), separated by an oblique and a horizontal fissure. The left has two (upper and lower) and one oblique fissure; its lingula corresponds to the right middle lobe ([[anat.lungs-and-lobes|lungs and lobes]]).',
              'The left lung is narrower because the heart bulges to the left. Each lung sits in its own [[anat.pleura|pleural sac]] with its base on the [[anat.diaphragm|diaphragm]].',
              'Each lobe is built of segments, each with its own bronchus and artery. Disease often respects these borders: [[cond.pneumonia|pneumonia]] may fill one lobe and stop sharply at a fissure.',
              'The top of each lung (the apex) rises 2–3 cm above the inner third of the collarbone, so a needle or wound at the root of the neck can cause a [[cond.pneumothorax|pneumothorax]].',
            ],
          },
          {
            title: 'The lobes under your stethoscope',
            body: [
              'The oblique fissure runs from high at the back to low at the front. The result: the front of the chest overlies mainly the upper lobes, and the back overlies mainly the lower lobes.',
              'The right middle lobe is reached at the front, between about the fourth and sixth ribs; the lingula at the front and side on the left.',
              'Misconception: "the lower lobes are at the bottom of the front of the chest." Listening only at the front largely misses them. A lower lobe pneumonia is found at the back ([[proc.auscultation|auscultation]]).',
              'Worked example: a patient with fever has [[find.crackles|crackles]] low at the back on the right and a clear front. The lobe involved is most likely the right lower lobe, not the middle lobe.',
            ],
          },
        ],
        activity: {
          id: 'tool.lung-sounds',
          prompt:
            'Move the listening point across the front, the sides and the back of the chest. At each point say which lobe lies underneath before you listen, and work out where you would have to listen to hear the right middle lobe and each lower lobe.',
        },
        checks: [
          check(`${AIRWAY}.bronchial-tree-and-lobes`, 1, 'Bronchi and lobes', 'interpretation', 2,
            'Just after a breathing tube is placed, the chest rises and breath sounds are heard on the right but not on the left. What is the most likely explanation?',
            [
              'The tube is in the esophagus, which lies to the right of the trachea',
              'The tube has passed too far into the right main bronchus, which is wider, shorter and more in line with the trachea',
              'The left lung normally has quieter breath sounds because it has only two lobes',
              'The left main bronchus has gone into spasm',
            ],
            1,
            'The right main bronchus continues almost straight on from the trachea, so an over-advanced tube usually enters it and ventilates one lung. The esophagus is the tempting distractor, but it lies behind the trachea, and a tube there would not give breath sounds on one side.',
            ['anat.bronchial-tree', 'anat.trachea', 'proc.endotracheal-intubation'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.bronchial-tree-and-lobes`, 2, 'Bronchi and lobes', 'decision', 1,
            'A clinician listens carefully over the front of the chest only and finds nothing abnormal. Which part of the lungs has been examined least?',
            [
              'The upper lobes',
              'The right middle lobe',
              'The lower lobes, which lie mainly under the back of the chest',
              'The lingula',
            ],
            2,
            'The oblique fissures slope from high at the back to low at the front, so the back overlies mainly the lower lobes and the front mainly the upper lobes. The middle lobe is tempting because it is small, but it is reached at the front; the lower lobes are the ones missed.',
            ['anat.lungs-and-lobes', 'proc.auscultation', 'tool.lung-sounds'], [OPENSTAX]),
          check(`${AIRWAY}.bronchial-tree-and-lobes`, 3, 'Bronchi and lobes', 'interpretation', 2,
            'In an asthma attack the airway walls swell a little and the muscle around them tightens. Why does this modest narrowing make breathing so much harder?',
            [
              'Resistance rises very steeply as the radius falls, so a small loss of width costs a large amount of airflow',
              'The narrowed airways stop the cilia from beating',
              'The alveoli beyond the narrowing lose their blood supply',
              'The cartilage rings of the bronchioles collapse',
            ],
            0,
            'For smooth flow, resistance depends on the fourth power of the radius: halving the radius raises resistance sixteen-fold. Collapsing cartilage is the tempting wrong answer, but bronchioles have no cartilage; they are narrowed by muscle, swelling and mucus.',
            ['anat.bronchial-tree', 'phys.compliance-and-resistance', 'cond.asthma'], [WEST]),
        ],
        summary: [
          'The airways branch from two main bronchi to cartilage-free bronchioles wrapped in smooth muscle; the right main bronchus is the straighter path.',
          'Resistance rises steeply as an airway narrows, which is why small changes in muscle tone, swelling or mucus matter so much.',
          'Right lung three lobes, left lung two; the front of the chest covers mainly upper lobes and the back mainly lower lobes.',
        ],
      },

      // 4 ─ pleura and mechanics
      {
        id: `${AIRWAY}.pleura-and-breathing-mechanics`,
        title: 'The pleura, the chest wall and the diaphragm: how air is moved',
        objectives: [
          'Explain how the pleura couples the lung to the chest wall and why the lung collapses when the seal is broken.',
          'Trace the events of one quiet breath in and out, naming the muscles and the pressure changes.',
          'Predict the effect on breathing of a spinal cord injury above or below the origin of the phrenic nerves.',
          'Recognize the visible signs that the work of breathing is high.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'A lung that collapses although it is barely injured',
            body: [
              'A tall young adult feels sudden sharp chest pain and breathlessness. A small leak has let air into the space around one lung, and the lung has shrunk away from the chest wall: a [[cond.pneumothorax|pneumothorax]].',
              'The lung tissue itself is almost unharmed. What failed is the coupling between lung and chest wall. To understand that, and normal breathing, start with the [[anat.pleura|pleura]].',
            ],
          },
          {
            title: 'Two membranes and a film of fluid',
            body: [
              'Each lung is wrapped in a double membrane. The visceral pleura covers the lung; the parietal pleura lines the [[anat.chest-wall|chest wall]], the [[anat.diaphragm|diaphragm]] and the [[anat.mediastinum|mediastinum]].',
              'Between them is only a thin film of slippery fluid, a few milliliters on each side in health. It lets the lung slide, while holding the two layers together like two wet panes of glass: they slide easily but resist being pulled apart.',
              'The lung is elastic and always trying to shrink inward; the chest wall tends to spring outward. Pulling in opposite directions across a sealed space makes the pressure there slightly below atmospheric: about −5 cmH2O at the end of a quiet breath out.',
              'Each lung has its own separate sac, so one side can collapse while the other keeps working.',
            ],
          },
          {
            title: 'One quiet breath',
            body: [
              'Breathing in: the diaphragm, the main muscle of inspiration, contracts. Its domes flatten and descend about 1–2 cm, and the external intercostal muscles lift the ribs ([[anat.respiratory-muscles|muscles of breathing]]).',
              'The chest enlarges, pleural pressure falls further (to about −8 cmH2O), the lungs are drawn outward and pressure inside the alveoli drops slightly below atmospheric. Air flows in down that small pressure difference ([[phys.ventilation|ventilation]]).',
              'Breathing out at rest needs no muscle work: the muscles relax, the stretched lung recoils, alveolar pressure rises slightly above atmospheric and air flows out.',
              'Worked observation: place a hand on your abdomen and breathe in quietly. It moves out, because the descending diaphragm pushes the abdominal contents down. The upper ribs lift like a pump handle and the lower ribs swing out like a bucket handle.',
              'Misconception: "air is pushed into the lungs" or "the lungs inflate themselves." In natural breathing air is drawn in by a fall in pressure made by the muscles. A ventilator or a bag does the opposite and pushes gas in under positive pressure ([[proc.mechanical-ventilation|mechanical ventilation]]).',
            ],
          },
          {
            title: 'The wiring: phrenic nerves from C3 to C5',
            body: [
              'The diaphragm is driven by the two phrenic nerves, which leave the spinal cord in the neck at segments C3, C4 and C5. The intercostal and abdominal muscles are driven by nerves that leave lower down.',
              'So the level of a spinal cord injury predicts the effect. Above about C3–C5 the diaphragm can be paralysed and breathing stops. Below that level the diaphragm works, but the intercostal and abdominal muscles are lost and the cough is weak.',
              'The same nerves carry sensation from the central diaphragm, which is why irritation there can be felt as pain at the tip of the shoulder.',
              'Drugs used to relax muscles for intubation, such as [[rocuronium]], paralyse the diaphragm too, so breathing must be supported until they wear off.',
            ],
          },
          {
            title: 'Signs that breathing is hard work',
            body: [
              'When quiet breathing is not enough, extra muscles join in: the neck muscles lift the upper chest for inspiration, and the abdominal muscles drive air out. Visible effort of this kind is [[find.accessory-muscle-use|accessory muscle use]].',
              'Look for neck muscles standing out, skin drawing in between the ribs and above the collarbones, and the person leaning forward on their arms (tripod position).',
              'A tiring diaphragm is drawn up into the chest on inspiration, so the abdomen moves in while the chest moves out (paradoxical breathing). This warns that the breathing pump is failing ([[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]]).',
              'Pain from broken ribs makes people breathe shallowly and avoid coughing; parts of the lung then collapse ([[cond.atelectasis|atelectasis]]).',
            ],
          },
          {
            title: 'When the seal is broken or the space fills',
            body: [
              'Air in the pleural space breaks the seal and the lung recoils away from the chest wall: a pneumothorax. If air enters with each breath and cannot leave, pressure builds and compresses the heart and great veins: a [[cond.tension-pneumothorax|tension pneumothorax]], an emergency.',
              'Fluid collecting in the space is a [[cond.pleural-effusion|pleural effusion]]; blood is a [[cond.hemothorax|hemothorax]]. Both take up room the lung needs.',
              'The parietal pleura feels pain and the lung itself does not, so inflamed pleura causes sharp pain that is worse on breathing in.',
              'Needles and drains enter just above the upper border of a rib, because the vessels and nerve of each space run in a groove under the rib above ([[proc.chest-tube|chest tube]]).',
            ],
          },
        ],
        activity: {
          id: 'tool.ventilator-lab',
          prompt:
            'Watch the pressure trace while the ventilator delivers a breath: the pressure in the airway goes up to push gas in. Compare that with natural breathing, where pressure in the chest goes down to draw air in, and say what each does to the pressure around the heart and veins.',
        },
        checks: [
          check(`${AIRWAY}.pleura-and-breathing-mechanics`, 1, 'Mechanics of breathing', 'interpretation', 1,
            'A small wound lets air enter the pleural space on one side. What happens to that lung, and why?',
            [
              'It over-inflates, because air can now enter it from two directions',
              'Nothing changes, because the lung is inflated by its own muscle',
              'It fills with fluid, because the pleural fluid drains into the alveoli',
              'It recoils inward and partly collapses, because the sealed, below-atmospheric pressure that held it against the chest wall is lost',
            ],
            3,
            'The lung is elastic and is held open only by the sealed pleural space; let air in and its recoil is unopposed. The idea that the lung inflates itself is the tempting misconception: lungs have no muscle for that, and they follow the chest wall only while the seal is intact.',
            ['anat.pleura', 'cond.pneumothorax'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.pleura-and-breathing-mechanics`, 2, 'Mechanics of breathing', 'interpretation', 2,
            'A patient has a spinal cord injury just below the origin of the phrenic nerves, in the lower neck. Which pattern would you predict?',
            [
              'Breathing stops completely, because every breathing muscle is paralysed',
              'The diaphragm still works, but the intercostal and abdominal muscles are lost, so the cough is weak',
              'Breathing is normal, because all breathing muscles are supplied from the brainstem directly',
              'Only breathing out is affected, because quiet expiration depends on the abdominal muscles',
            ],
            1,
            'The phrenic nerves (C3–C5) leave above the injury, so the diaphragm keeps working; the muscles supplied from lower segments do not, and coughing needs them. The last option is tempting, but quiet expiration is passive recoil; it is forced expiration and coughing that need the abdominal muscles.',
            ['anat.diaphragm', 'anat.respiratory-muscles'], [OPENSTAX]),
          check(`${AIRWAY}.pleura-and-breathing-mechanics`, 3, 'Mechanics of breathing', 'recall', 1,
            'Which muscles must work to breathe out during quiet breathing at rest?',
            [
              'None: the muscles relax and the stretched lung and chest wall recoil on their own',
              'The abdominal muscles, which push the diaphragm upward',
              'The internal intercostal muscles, which pull the ribs down',
              'The diaphragm, which contracts upward into the chest',
            ],
            0,
            'Quiet expiration is passive: energy stored in the stretched lung during inspiration drives the air out. The abdominal muscles are the tempting answer, but they join in only for forced expiration and coughing, or when airways are narrowed and breathing out becomes active.',
            ['phys.ventilation', 'anat.respiratory-muscles', 'anat.diaphragm'], [OPENSTAX, WEST]),
        ],
        summary: [
          'The pleura seals the elastic lung to the springy chest wall; the pressure between them is slightly below atmospheric, and air or fluid in the space lets the lung fall away.',
          'The diaphragm (phrenic nerves, C3–C5) does most of the work of breathing in; quiet breathing out is passive recoil.',
          'Accessory muscle use, drawing-in between the ribs and paradoxical movement of the abdomen are signs of high or failing work of breathing.',
        ],
      },

      // 5 ─ alveolus
      {
        id: `${AIRWAY}.alveolus-and-blood-gas-barrier`,
        title: 'The alveolus and the blood–gas barrier',
        objectives: [
          'Explain how the structure of the alveolus (large area, very thin wall, dense capillaries) makes gas exchange fast.',
          'Explain what surfactant does and predict what happens to alveoli without it.',
          'Trace how fluid is normally kept out of the air spaces and what lets it in.',
          'Recognize how fluid, pus, collapse and destroyed walls each disturb gas exchange.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Air sacs that have stopped holding air',
            body: [
              'A person with [[cond.pneumonia|pneumonia]] is breathing fast and their oxygen saturation is low. Air is reaching the lung, and blood is flowing through it, yet oxygen is not getting across.',
              'In the affected lobe the air sacs are filled with inflammatory fluid and pus. To see why that matters so much, look at how the [[anat.alveoli|alveoli]] are built.',
            ],
          },
          {
            title: 'Built for exchange',
            body: [
              'An adult has several hundred million alveoli. Spread flat, their surface is commonly quoted as roughly 50–100 square meters, depending on body size and how it is measured.',
              'Each alveolus is wrapped in a dense mesh of capillaries, so the blood forms an almost continuous thin sheet around the air.',
              'Air and blood are separated by the blood–gas barrier: the thin alveolar cell, a fused basement membrane and the capillary wall. At its thinnest it is only a few tenths of a micrometer thick.',
              'Gas crosses by passive diffusion, each gas moving from higher to lower pressure ([[phys.gas-diffusion|gas diffusion]]). Misconception: "the lungs pump oxygen into the blood." Nothing is pumped; area, thinness and a pressure difference do all the work.',
              'The design leaves a reserve: at rest blood is fully loaded with oxygen in about a third of its time in the capillary.',
            ],
          },
          {
            title: 'Three cells to know',
            body: [
              'Type I cells: very thin, flat cells covering most of the surface. They form the air side of the barrier, are easily injured and cannot divide.',
              'Type II cells: rounder cells in the corners that make surfactant and divide to replace damaged type I cells.',
              'Alveolar macrophages: roaming cleaners that engulf dust and microbes that get past the mucus and cilia of the airways.',
            ],
          },
          {
            title: 'Surfactant: why the sacs do not collapse',
            body: [
              'The inside of each alveolus is wet, and a wet curved surface tries to shrink, as a soap bubble does. This surface tension is the larger share of the lung\'s tendency to collapse.',
              'The law of Laplace (pressure = 2 × surface tension ÷ radius) says the smaller the bubble, the more pressure it takes to hold it open. Left alone, small alveoli would empty into larger ones.',
              'Surfactant, a mix of phospholipids and proteins, lowers surface tension, and lowers it more as an alveolus gets smaller. Small alveoli stay open and the whole lung becomes far easier to inflate ([[phys.compliance-and-resistance|compliance]]).',
              'An everyday comparison: a new wet plastic bag whose sides stick together is hard to open; the same bag is easy to open once the sticking is broken. Surfactant keeps the sides from sticking.',
              'Surfactant is made late in fetal life, which is why very premature babies can have stiff, collapsing lungs (outside the scope of this adult course).',
            ],
          },
          {
            title: 'Keeping the air spaces dry',
            body: [
              'The capillaries sit a fraction of a micrometer from the air, so fluid balance matters. Pressure in the lung capillaries is low, plasma proteins hold water in the blood, and lymph vessels carry away what does leak.',
              'Fluid floods the tissue and then the alveoli when that balance fails: [[cond.pulmonary-edema|pulmonary edema]].',
              'Two routes: pressure in the capillaries rises, as when the left side of the heart fails ([[hfref|heart failure]]); or the barrier itself becomes leaky, as in [[cond.ards|acute respiratory distress syndrome]].',
              'Air bubbling through fluid, or alveoli snapping open, makes fine crackling sounds through a stethoscope: [[find.crackles|crackles]].',
            ],
          },
          {
            title: 'Four ways the exchange surface fails',
            body: [
              'Filled: fluid in pulmonary edema, pus in pneumonia. Blood still flows past alveoli that hold no air and leaves without picking up oxygen (a [[phys.shunt|shunt]]), causing [[find.hypoxemia|low blood oxygen]].',
              'Collapsed: [[cond.atelectasis|atelectasis]], from shallow breathing, a blocked airway or lost surfactant.',
              'Destroyed: emphysema, part of [[cond.copd|chronic obstructive pulmonary disease]], breaks down alveolar walls. There is less surface for exchange and less elastic recoil.',
              'Thickened: scarring in [[cond.interstitial-lung-disease|interstitial lung disease]] stiffens the lung and slows diffusion, showing first on exertion.',
              'Misconception: "emphysema is a thickening of the alveolar wall." It is the opposite: walls are lost, leaving fewer, larger, floppier air spaces.',
            ],
          },
        ],
        activity: {
          id: 'tool.lung-sounds',
          prompt:
            'Play the crackles and compare them with normal breath sounds. Note at which point in the breath they occur, then explain in one sentence what is happening in the alveoli or small airways to make the sound.',
        },
        checks: [
          check(`${AIRWAY}.alveolus-and-blood-gas-barrier`, 1, 'Alveoli', 'interpretation', 2,
            'Suppose the alveoli had no surfactant. What would you predict?',
            [
              'Gas would diffuse faster, because the liquid lining would be thinner',
              'The alveoli would over-expand, because nothing would limit their size',
              'Small alveoli would tend to collapse and the lung would be stiff and hard to inflate',
              'The airways would narrow, because surfactant relaxes bronchial muscle',
            ],
            2,
            'Without surfactant, surface tension is high, and by the law of Laplace the smallest alveoli need the highest pressure to stay open, so they collapse and the lung becomes stiff. Over-expansion is the tempting opposite: surface tension pulls alveoli closed, it does not hold them back from stretching.',
            ['anat.alveoli', 'phys.compliance-and-resistance', 'cond.atelectasis'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.alveolus-and-blood-gas-barrier`, 2, 'Alveoli', 'interpretation', 2,
            'A patient whose left ventricle is failing becomes breathless, with crackles at both lung bases. What is happening at the alveoli?',
            [
              'The alveolar walls are being destroyed, leaving large floppy air spaces',
              'Raised pressure in the lung capillaries is pushing fluid into the lung tissue and alveoli faster than it can be drained',
              'The capillary wall has become leaky although the pressure inside it is normal',
              'Surfactant is being overproduced and is filling the air spaces',
            ],
            1,
            'A failing left heart raises the pressure behind it, in the left atrium and so in the lung capillaries, and fluid is pushed out: cardiogenic pulmonary edema. A leaky barrier at normal pressure is the tempting alternative; that is the mechanism of acute respiratory distress syndrome, not of heart failure.',
            ['cond.pulmonary-edema', 'anat.alveoli', 'hfref', 'find.crackles'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.alveolus-and-blood-gas-barrier`, 3, 'Alveoli', 'recall', 1,
            'Emphysema destroys the walls between alveoli. Which pair of consequences follows?',
            [
              'A thicker barrier and a stiffer lung',
              'More surfactant and smaller alveoli',
              'Fluid-filled alveoli and a leaky barrier',
              'Less surface area for gas exchange and less elastic recoil',
            ],
            3,
            'Losing walls removes exchange surface and the elastic tissue that makes the lung spring back and holds small airways open. A thicker barrier with a stiffer lung is tempting, but that describes scarring in interstitial lung disease; emphysema makes the lung floppier, not stiffer.',
            ['anat.alveoli', 'cond.copd', 'cond.interstitial-lung-disease'], [WEST]),
        ],
        summary: [
          'Alveoli give a huge, extremely thin, blood-wrapped surface across which gases move by passive diffusion.',
          'Surfactant from type II cells lowers surface tension, keeping small alveoli open and the lung easy to inflate.',
          'Exchange fails when alveoli are filled, collapsed, destroyed or their walls thickened; low capillary pressure and lymph drainage normally keep them dry.',
        ],
      },

      // 6 ─ circulations and nerves
      {
        id: `${AIRWAY}.circulations-and-nerves`,
        title: 'Two blood supplies and the nerves that drive breathing',
        objectives: [
          'Trace blood from the right ventricle through the lungs to the left atrium and say what is unusual about the pulmonary arteries and veins.',
          'Distinguish the pulmonary circulation from the bronchial circulation by source, pressure and purpose.',
          'Explain where the rhythm of breathing comes from and which signal mainly drives it.',
          'Predict the effect of opioids, a high spinal cord injury and a clot in a pulmonary artery.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Two patients, two systems',
            body: [
              'A week after a long flight a traveler becomes suddenly breathless: a clot from a leg vein has travelled to the lungs ([[pulmonary-embolism|pulmonary embolism]]).',
              'In the next room a patient given a strong opioid painkiller is drowsy and breathing six times a minute ([[cond.opioid-respiratory-depression|opioid respiratory depression]]).',
              'The first is a problem of the lung\'s blood supply, the second of the nerves that drive breathing. Both systems are easy to overlook because they cannot be seen or heard at the bedside.',
            ],
          },
          {
            title: 'The pulmonary circulation: all the blood, at low pressure',
            body: [
              'Route: [[right-ventricle|right ventricle]] → [[pulmonary-trunk|pulmonary trunk]] → right and left pulmonary arteries → capillaries around the [[anat.alveoli|alveoli]] → four [[pulmonary-veins|pulmonary veins]] → [[left-atrium|left atrium]].',
              'Misconception: "arteries carry oxygen-rich blood." Arteries are vessels that leave the heart. The [[anat.pulmonary-circulation|pulmonary circulation]] is the one place where arteries carry oxygen-poor blood and veins carry oxygen-rich blood.',
              'It receives the entire output of the heart, about 5 L/min in a resting adult, yet works at about one sixth of the pressure in the body\'s arteries, because its vessels are short, wide, thin-walled and very numerous.',
              'Low pressure helps keep the alveoli dry. When flow rises in exercise, closed capillaries open and open ones widen, so pressure rises only a little.',
              'Because all venous blood passes through them, the lung capillaries act as a filter. That is why a clot from a leg vein lodges in a pulmonary artery and not in the brain.',
            ],
          },
          {
            title: 'The bronchial circulation: feeding the airways',
            body: [
              'The airway walls need their own oxygenated blood. Small bronchial arteries bring it from the aorta: the bronchial circulation.',
              'It is small in volume but at the high pressure of the body\'s arteries. Large bleeding into the airways ([[find.hemoptysis|hemoptysis]]) usually comes from these vessels, not from the low-pressure pulmonary arteries.',
              'Some of its used blood drains into the pulmonary veins, adding a little oxygen-poor blood to the oxygen-rich blood returning to the heart: one reason arterial blood is never quite as well oxygenated as the alveolar gas.',
            ],
          },
          {
            title: 'A vessel reflex unique to the lung',
            body: [
              'Where a region of lung is poorly ventilated, the small arteries supplying it narrow and blood is steered to better-ventilated lung: [[phys.hypoxic-pulmonary-vasoconstriction|hypoxic pulmonary vasoconstriction]].',
              'This is the opposite of the rest of the body, where low oxygen widens arteries to bring more blood in. The lung\'s purpose is different: there is no benefit in sending blood to air sacs with no fresh air.',
              'The two sides of the heart are linked through the lungs. Disease of the lung vessels strains the right side ([[cond.pulmonary-hypertension|pulmonary hypertension]]); failure of the left side raises pressure in the lung capillaries and floods the lungs ([[cond.pulmonary-edema|pulmonary edema]]).',
            ],
          },
          {
            title: 'Where the urge to breathe comes from',
            body: [
              'Breathing is started by the brainstem, not by the lungs. Networks of nerve cells in the medulla and pons ([[anat.respiratory-centers|respiratory centers]]) fire rhythmically for life, about 12–20 times a minute in a resting adult.',
              'Their commands travel down the spinal cord and out through the phrenic nerves (C3–C5) to the [[anat.diaphragm|diaphragm]] and through the intercostal nerves to the rib muscles.',
              'Sensors adjust the rhythm. Central chemoreceptors in the medulla respond to carbon dioxide, which forms acid in the fluid around them; this is the main moment-to-moment drive. The carotid bodies in the neck respond within seconds to low oxygen.',
              'Misconception: "we breathe because we run short of oxygen." In everyday life it is rising carbon dioxide that makes you breathe. When you hold your breath, the urge that forces you to stop comes mainly from carbon dioxide ([[phys.control-of-breathing|control of breathing]]).',
              'The vagus nerve supplies the airways (narrowing, mucus, cough). Lung tissue itself has no pain fibers; chest pain on breathing comes from the lining of the chest wall, the parietal [[anat.pleura|pleura]].',
            ],
          },
          {
            title: 'What breaks, and what you would see',
            body: [
              'Opioids act on the brainstem networks: breathing slows, carbon dioxide rises ([[find.hypercapnia|hypercapnia]]) and the patient becomes drowsier. The antidote is [[naloxone]], alongside support of breathing.',
              'A spinal cord injury above the origin of the phrenic nerves cuts the centers off from the diaphragm even though the centers are intact.',
              'A clot in a pulmonary artery leaves lung that is ventilated but has no blood flow, so that ventilation is wasted, and a large clot can acutely overload the right ventricle.',
              'In each case the lungs themselves may be normal. Asking "is it the pipes, the pump, the blood supply or the controller?" is a useful habit for the rest of this module.',
            ],
          },
        ],
        activity: {
          id: 'tool.heart-3d',
          prompt:
            'On the 3D heart, find the right ventricle, the pulmonary trunk, the pulmonary veins and the left atrium. Trace a red cell from a leg vein through the heart to the lungs and back, and say at which point a clot from the leg would be stopped.',
        },
        checks: [
          check(`${AIRWAY}.circulations-and-nerves`, 1, 'Lung circulation and control', 'interpretation', 1,
            'A clot breaks off in a deep vein of the leg. Following the blood flow, where does it lodge first?',
            [
              'In a pulmonary artery, after passing through the right atrium and right ventricle',
              'In an artery of the brain, after passing through the left ventricle',
              'In a pulmonary vein, on its way to the left atrium',
              'In a bronchial artery supplying the airway wall',
            ],
            0,
            'Venous blood returns to the right heart and is pumped into the pulmonary arteries, whose narrowing branches trap the clot. The brain is the tempting answer, but a venous clot can reach the body\'s arteries only through an abnormal channel between the right and left sides of the heart.',
            ['anat.pulmonary-circulation', 'pulmonary-embolism', 'right-ventricle'], [OPENSTAX]),
          check(`${AIRWAY}.circulations-and-nerves`, 2, 'Lung circulation and control', 'recall', 1,
            'A healthy person holds their breath. What mainly produces the growing, irresistible urge to breathe?',
            [
              'Falling oxygen sensed by the lungs themselves',
              'Stretch of the diaphragm sensed by the phrenic nerves',
              'Rising carbon dioxide, sensed as acid by chemoreceptors in the brainstem',
              'A fall in blood pressure sensed in the carotid arteries',
            ],
            2,
            'Carbon dioxide crosses into the fluid around the brainstem and forms acid there; central chemoreceptors respond by driving breathing. Falling oxygen is the tempting answer, but oxygen becomes a strong stimulus only when it falls substantially, and it is sensed by the carotid bodies, not by the lungs.',
            ['anat.respiratory-centers', 'phys.control-of-breathing', 'lab.paco2'], [OPENSTAX, WEST]),
          check(`${AIRWAY}.circulations-and-nerves`, 3, 'Lung circulation and control', 'interpretation', 2,
            'A patient with pneumonia has sharp pain at one spot on the chest, worse with each breath in. Which structure is the source of the pain?',
            [
              'The inflamed lung tissue itself',
              'The parietal pleura lining the chest wall, which is supplied by the intercostal nerves',
              'The visceral pleura covering the lung',
              'The walls of the pulmonary arteries',
            ],
            1,
            'The parietal pleura has pain fibers from the intercostal nerves, so inflammation there gives sharp, well-localized pain on breathing in. Lung tissue is the tempting answer because that is where the infection is, but the lung and its visceral pleura have no pain fibers.',
            ['anat.pleura', 'anat.lungs-and-lobes', 'cond.pneumonia'], [OPENSTAX]),
        ],
        summary: [
          'The pulmonary circulation carries the whole cardiac output through the lungs at low pressure; the small bronchial circulation feeds the airway walls from the aorta.',
          'The brainstem generates the rhythm of breathing and adjusts it mainly to carbon dioxide; its commands reach the diaphragm through the phrenic nerves (C3–C5).',
          'Breathing can fail with normal lungs when the controller is depressed, the wiring is cut or the blood supply is blocked.',
        ],
      },
    ],
  },

  // ─── Course 2: Breathing and gas exchange ─────────────────────────────────
  {
    id: GAS,
    system: 'respiratory',
    title: 'Breathing and gas exchange',
    summary:
      'How air and blood are brought together and what limits the exchange: ventilation and lung volumes, dead space, diffusion, perfusion and V/Q matching, shunt, and how blood carries oxygen and carbon dioxide. The course ends with the control of breathing.',
    audience:
      'Students and clinicians of every role who have taken "The airway and lungs" or know that anatomy. Simple arithmetic is used; every equation is also explained in words.',
    level: 'core',
    prerequisites: [AIRWAY],
    sources: [WEST, OPENSTAX, BTS_O2],
    review: 'draft',
    lessons: [
      // 1 ─ ventilation and lung volumes
      {
        id: `${GAS}.ventilation-and-lung-volumes`,
        title: 'Ventilation and the lung volumes',
        objectives: [
          'Distinguish ventilation from oxygenation and calculate minute ventilation from tidal volume and rate.',
          'Explain the four lung volumes and how they add up to the capacities, especially functional residual capacity.',
          'Interpret FEV1, FVC and their ratio as an obstructive or a restrictive pattern.',
          'Predict how a small functional residual capacity shortens the safe time without breathing.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Two numbers from one hard blow',
            body: [
              'A 58-year-old who has smoked for decades is short of breath on hills. After a full breath in, they blow out as hard and as long as they can into a machine. Two numbers from that one blow separate the main families of lung disease.',
              'Before reading them, be clear about a word. [[phys.ventilation|Ventilation]] is moving gas in and out of the lungs. Oxygenation is getting oxygen into the blood. They are different: a person can move plenty of air and still have low blood oxygen, or the reverse.',
              'Ventilation is, above all, how the body controls carbon dioxide. The next lesson shows why.',
            ],
          },
          {
            title: 'Minute ventilation',
            body: [
              'Tidal volume is the size of one normal breath: about 500 mL in a typical resting adult. The rate is 12–20 breaths a minute.',
              'Minute ventilation = tidal volume × rate. For 500 mL × 14 that is 7 L/min; the usual resting range is about 6–8 L/min.',
              'Air flows only down a pressure difference. The muscles enlarge the chest, pressure in the alveoli falls slightly below atmospheric, and air flows in; quiet breathing out is passive recoil.',
              'Misconception: "hyperventilating means breathing fast." Hyperventilation and hypoventilation are defined by the arterial carbon dioxide pressure ([[lab.paco2|PaCO2]]), low and high, not by how fast someone appears to breathe. A fast rate is [[find.tachypnea|tachypnea]].',
            ],
          },
          {
            title: 'Four volumes, four capacities',
            body: [
              'Think of the lungs as a tank that is never emptied. A volume is one compartment; a capacity is two or more volumes added together ([[phys.lung-volumes|lung volumes]]).',
              'The four volumes: tidal volume (a normal breath), inspiratory reserve (the extra you can breathe in), expiratory reserve (the extra you can breathe out) and residual volume (what stays after a maximal breath out).',
              'Illustrative textbook values for a healthy young adult male of average size: about 0.5 L, 3 L, 1.2 L and 1.2 L. They add up to a total lung capacity of about 6 L, and a vital capacity (everything that can be moved) of about 4.7 L.',
              'These scale with height, age and sex, so a measured result is always compared with the value predicted for that person, never with one fixed number.',
            ],
          },
          {
            title: 'Functional residual capacity: the resting point and the reserve tank',
            body: [
              'Functional residual capacity (FRC) is the gas left in the lungs at the end of a quiet breath out: expiratory reserve plus residual volume, about 2.4 L in the example above.',
              'It is a balance point. The lung pulls inward, the [[anat.chest-wall|chest wall]] springs outward, and at FRC the two are equal and the muscles are relaxed.',
              'It is also the oxygen reservoir. Gas exchange continues from it between breaths, and during a pause in breathing it is the only store the lungs have.',
              'FRC falls on lying down, and further with obesity, late pregnancy, a distended abdomen and general anesthesia. A smaller reservoir empties faster, so these patients lose saturation sooner when breathing stops.',
              'This is why patients breathe high-concentration oxygen before [[rapid-sequence-intubation|rapid sequence intubation]]: it fills the FRC with oxygen and lengthens the safe time.',
            ],
          },
          {
            title: 'Reading a forced breath: obstruction versus restriction',
            body: [
              '[[proc.spirometry|Spirometry]] records the volume blown out against time. FVC is the total volume exhaled in the forced blow, FEV1 the volume in the first second, and FEV1/FVC the fraction of the breath that came out in that second.',
              'Obstructive pattern: narrowed airways slow the emptying, so FEV1 falls more than FVC and the ratio is low. Seen in [[cond.asthma|asthma]] (where it improves after a bronchodilator) and [[cond.copd|COPD]] (where it persists).',
              'Restrictive pattern: a small or stiff system; FEV1 and FVC fall together, so the ratio is normal or high. Seen in [[cond.interstitial-lung-disease|interstitial lung disease]], chest wall disease and muscle weakness.',
              'Worked example 1: FEV1 1.8 L, FVC 3.6 L. Ratio 1.8 ÷ 3.6 = 0.50. Half the breath took longer than a second to leave: an obstructive pattern. This is the smoker in the opening scene.',
              'Worked example 2: FEV1 2.0 L, FVC 2.4 L, both well below predicted. Ratio 0.83. The air that is there leaves quickly; there is just too little of it. This suggests restriction.',
              'The ratio is normally about 0.75–0.80 or higher in young and middle-aged adults and declines with age; laboratories judge it against a lower limit of normal for the person.',
            ],
          },
          {
            title: 'What spirometry cannot see',
            body: [
              'Residual volume cannot be breathed out, so a spirometer cannot measure it, nor FRC or total lung capacity. Those need other methods, such as body plethysmography.',
              'Misconception: "a low FVC proves restriction." Trapped gas in severe obstruction also lowers FVC. Restriction is confirmed by a low total lung capacity.',
              'In obstruction, trapped air raises FRC and flattens the [[anat.diaphragm|diaphragm]], leaving little room to breathe in. Patients feel this as [[find.dyspnea|breathlessness]] on exertion.',
              '[[proc.peak-flow|Peak expiratory flow]] is a simpler bedside measure of how fast air can be blown out, best compared with the person\'s own best value.',
            ],
          },
        ],
        activity: {
          id: 'tool.spirometry-lab',
          prompt:
            'Choose the obstruction preset and watch what happens to FEV1 before FVC changes; read the FEV1/FVC ratio. Then switch to the restriction preset and explain why the ratio stays normal or high although both volumes are small.',
        },
        checks: [
          check(`${GAS}.ventilation-and-lung-volumes`, 1, 'Ventilation and lung volumes', 'interpretation', 2,
            'A long-term smoker has spirometry: FEV1 1.5 L and FVC 3.5 L, both measured correctly. What pattern is this?',
            [
              'Restrictive, because the FEV1 is low',
              'Obstructive, because FEV1 is reduced much more than FVC, so the ratio (about 0.43) is low',
              'Normal, because the FVC is above 3 L',
              'Mixed, because any low value means two problems',
            ],
            1,
            'The ratio is 1.5 ÷ 3.5 ≈ 0.43: less than half the breath left in the first second, the mark of slowed emptying through narrowed airways. Restriction is tempting because FEV1 is low, but in restriction FVC falls with it and the ratio stays normal or high.',
            ['phys.lung-volumes', 'proc.spirometry', 'cond.copd', 'tool.spirometry-lab'], [WEST, 'src.spirometry-2019']),
          check(`${GAS}.ventilation-and-lung-volumes`, 2, 'Ventilation and lung volumes', 'interpretation', 2,
            'Two patients stop breathing for the same length of time during a procedure. One is lean and sitting up; the other has severe obesity and is lying flat. Why does the second lose oxygen saturation sooner?',
            [
              'Obesity thickens the blood–gas barrier',
              'Lying flat increases the anatomic dead space',
              'Their tidal volume before the pause was larger',
              'Their functional residual capacity, the oxygen reservoir during a pause in breathing, is smaller',
            ],
            3,
            'FRC is the only store of gas the lungs have between breaths, and it falls on lying down and with obesity, so it is used up sooner. Dead space is the tempting distractor, but it is a volume of airway that takes no part in exchange and does not set how long the store lasts.',
            ['phys.lung-volumes', 'rapid-sequence-intubation', 'anat.diaphragm'], [WEST]),
          check(`${GAS}.ventilation-and-lung-volumes`, 3, 'Ventilation and lung volumes', 'decision', 3,
            'Spirometry shows FEV1 and FVC both well below predicted, with an FEV1/FVC ratio of 0.85. What is the most accurate conclusion?',
            [
              'It suggests a restrictive pattern, which needs a measurement of total lung capacity to confirm',
              'It proves restriction, because spirometry measures total lung capacity directly',
              'It shows obstruction, because the FEV1 is low',
              'It is normal, because the ratio is above 0.70',
            ],
            0,
            'Volumes that fall together with a preserved ratio suggest a small or stiff system, but a spirometer cannot measure residual volume, so total lung capacity must be measured another way to confirm restriction. Calling it normal because of the ratio is the tempting error: the ratio says how fast the air leaves, not how much there is.',
            ['phys.lung-volumes', 'proc.spirometry', 'cond.interstitial-lung-disease'], [WEST, 'src.spirometry-2019']),
        ],
        summary: [
          'Minute ventilation is tidal volume × rate; ventilation is about moving gas and is judged by carbon dioxide, not by the rate.',
          'FRC is the resting volume and the oxygen reservoir; it shrinks when lying flat, with obesity, pregnancy and anesthesia.',
          'Low FEV1/FVC means obstruction; FEV1 and FVC reduced together with a normal ratio suggests restriction, confirmed by a low total lung capacity.',
        ],
      },

      // 2 ─ dead space and alveolar ventilation
      {
        id: `${GAS}.dead-space-and-alveolar-ventilation`,
        title: 'Dead space and alveolar ventilation',
        objectives: [
          'Calculate alveolar ventilation from tidal volume, dead space and rate, and explain why rapid shallow breathing is inefficient.',
          'Explain the link between alveolar ventilation and arterial carbon dioxide.',
          'Distinguish anatomic from alveolar dead space and name what increases each.',
          'Predict what end-tidal carbon dioxide does when blood flow to the lungs falls.',
        ],
        minutes: 12,
        sections: [
          {
            title: 'Breathing fast and getting nowhere',
            body: [
              'After abdominal surgery a patient is in pain. They breathe 24 times a minute, each breath small because a deeper one hurts. Their minute ventilation looks fine on paper, yet their carbon dioxide is climbing.',
              'The explanation is that not all of each breath does useful work. Part of every breath only fills the pipes.',
            ],
          },
          {
            title: 'Anatomic dead space: the gas in the pipes',
            body: [
              'The conducting airways hold about 150 mL in an adult, roughly 2 mL per kg of body weight. Gas there never meets blood: the anatomic [[phys.dead-space|dead space]].',
              'At the end of a breath out the pipes are full of used alveolar gas. The next breath in pushes that used gas back into the alveoli first; the last fresh air of the breath stops in the pipes and is breathed out unused.',
              'Analogy: breathing through a snorkel. The longer the tube, the more of each breath is your own exhaled gas coming back. A breath no bigger than the tube would bring no fresh air at all.',
              'So with a 500 mL breath, about 350 mL of fresh gas reaches the alveoli. Tubing and masks beyond the mouth add equipment dead space; a breathing tube that bypasses the [[anat.upper-airway|upper airway]] reduces it.',
            ],
          },
          {
            title: 'Alveolar ventilation: the part that counts',
            body: [
              'Alveolar ventilation = (tidal volume − dead space) × rate. It is the share of [[phys.ventilation|minute ventilation]] that reaches gas-exchanging lung.',
              'Worked contrast: 500 mL × 12 breaths = 6 L/min. Alveolar ventilation = (500 − 150) × 12 = 4.2 L/min.',
              'Now the patient in pain: 250 mL × 24 breaths = 6 L/min, the same minute ventilation. Alveolar ventilation = (250 − 150) × 24 = 2.4 L/min. Little more than half.',
              'Because dead space is roughly fixed, rapid shallow breaths waste a larger fraction of each breath than slow deep ones.',
              'Misconception: "a fast respiratory rate means the patient is ventilating well." A high rate with small breaths can go with a rising carbon dioxide; a fast rate is a sign of trouble, not of success.',
            ],
          },
          {
            title: 'Alveolar ventilation sets carbon dioxide',
            body: [
              'The body makes carbon dioxide continuously, about 200 mL a minute at rest, and alveolar ventilation is the only way out.',
              'The relationship is a simple inverse one: if carbon dioxide production is unchanged, halving alveolar ventilation doubles the arterial carbon dioxide pressure ([[lab.paco2|PaCO2]]); doubling it halves PaCO2.',
              'A high PaCO2 ([[find.hypercapnia|hypercapnia]]) therefore means alveolar ventilation is too low for the carbon dioxide being made, whatever the rate looks like. It makes the blood more acid ([[find.respiratory-acidosis|respiratory acidosis]]).',
              'Misconception: "a normal oxygen saturation on oxygen shows breathing is adequate." Supplemental oxygen can keep the saturation normal while PaCO2 keeps rising. Watch the rate, the depth and the level of alertness, and where available measure exhaled carbon dioxide ([[proc.capnography|capnography]]).',
            ],
          },
          {
            title: 'Alveolar dead space: air without blood',
            body: [
              'Alveoli that are ventilated but receive little or no blood are also dead space. In healthy lungs this alveolar dead space is negligible; in disease it grows. Anatomic plus alveolar is the physiologic (total) dead space.',
              'Causes: a blocked artery ([[pulmonary-embolism|pulmonary embolism]]), low blood flow to the lungs in shock or cardiac arrest, capillaries destroyed by emphysema in [[cond.copd|COPD]], and alveoli stretched so hard by a ventilator that their capillaries are squeezed.',
              'When dead space rises, PaCO2 rises unless the patient breathes more. A patient with a pulmonary embolism typically breathes fast and keeps PaCO2 normal or low by raising minute ventilation.',
              'A bedside clue: gas from dead-space alveoli contains no carbon dioxide and dilutes the exhaled gas. End-tidal carbon dioxide normally sits about 2–5 mmHg below arterial; a wider gap means more alveolar dead space.',
              'This is why end-tidal carbon dioxide falls when blood flow to the lungs falls, even if ventilation is unchanged, and why it is used to follow blood flow during resuscitation.',
            ],
          },
        ],
        activity: {
          id: 'tool.ventilator-lab',
          prompt:
            'Set a tidal volume and rate and note the minute ventilation. Now halve the tidal volume and double the rate so that minute ventilation is unchanged. Work out the alveolar ventilation for both settings (use 150 mL of dead space) and predict which way carbon dioxide will move.',
        },
        checks: [
          check(`${GAS}.dead-space-and-alveolar-ventilation`, 1, 'Dead space and alveolar ventilation', 'interpretation', 2,
            'Patient A breathes 500 mL at 12 breaths a minute; patient B breathes 250 mL at 24 breaths a minute. Each has about 150 mL of anatomic dead space. Which statement is correct?',
            [
              'They have the same alveolar ventilation, because both move 6 L/min',
              'B has the higher alveolar ventilation, because the rate is higher',
              'A has the higher alveolar ventilation: about 4.2 L/min against about 2.4 L/min',
              'Neither can be calculated without a blood gas',
            ],
            2,
            'Subtract dead space from each breath before multiplying by the rate: (500 − 150) × 12 = 4.2 L/min; (250 − 150) × 24 = 2.4 L/min. Equal minute ventilation is the tempting trap: dead space is paid on every breath, so many small breaths waste more.',
            ['phys.dead-space', 'phys.ventilation'], [WEST]),
          check(`${GAS}.dead-space-and-alveolar-ventilation`, 2, 'Dead space and alveolar ventilation', 'interpretation', 3,
            'A ventilated patient\'s blood pressure and cardiac output fall suddenly. The ventilator settings are unchanged, yet the end-tidal carbon dioxide drops sharply. What best explains the drop?',
            [
              'Less blood is reaching ventilated alveoli, so alveolar dead space has risen and exhaled carbon dioxide is diluted',
              'The patient has started to over-breathe, lowering the arterial carbon dioxide',
              'The body has stopped producing carbon dioxide',
              'The anatomic dead space of the trachea has become smaller',
            ],
            0,
            'Exhaled carbon dioxide needs blood flow to bring it to the alveoli; when perfusion falls, more alveoli are ventilated without blood and their carbon-dioxide-free gas dilutes the breath. Over-breathing is tempting, but the ventilation is fixed, and arterial carbon dioxide in this situation tends to rise, not fall.',
            ['phys.dead-space', 'proc.capnography', 'phys.pulmonary-perfusion'], [WEST]),
          check(`${GAS}.dead-space-and-alveolar-ventilation`, 3, 'Dead space and alveolar ventilation', 'safety', 2,
            'A patient who has had opioids is breathing oxygen by mask. Saturation is 97%, but the breathing is slow and shallow and they are hard to rouse. If alveolar ventilation has fallen to half its usual value, what would you expect?',
            [
              'A normal PaCO2, because the saturation is normal',
              'A low PaCO2, because oxygen is being given',
              'A PaCO2 that is slightly raised but self-correcting',
              'A PaCO2 about double the usual value, despite the normal saturation',
            ],
            3,
            'With unchanged carbon dioxide production, halving alveolar ventilation doubles PaCO2. The normal saturation is the tempting reassurance: supplemental oxygen can hold saturation up while carbon dioxide climbs, so drowsiness and slow, shallow breathing must be acted on.',
            ['phys.ventilation', 'find.hypercapnia', 'cond.opioid-respiratory-depression', 'proc.capnography'], [WEST, BTS_O2]),
        ],
        summary: [
          'About 150 mL of every breath only fills the conducting airways; alveolar ventilation = (tidal volume − dead space) × rate.',
          'Alveolar ventilation sets PaCO2: halve it and PaCO2 doubles. Rapid shallow breathing wastes ventilation.',
          'Ventilated but unperfused alveoli add alveolar dead space; a widening gap between arterial and end-tidal carbon dioxide reveals it.',
        ],
      },

      // 3 ─ diffusion
      {
        id: `${GAS}.diffusion`,
        title: 'Diffusion: crossing the barrier',
        objectives: [
          'Explain what a partial pressure is and trace the fall in oxygen pressure from inspired air to mixed venous blood.',
          'Explain how area, thickness and pressure difference set the rate of diffusion, and why carbon dioxide crosses more easily than oxygen.',
          'Calculate alveolar oxygen pressure and the A–a gradient in a simple case and say what the result means.',
          'Predict when a thickened barrier will cause low oxygen.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Fine at rest, blue on the stairs',
            body: [
              'A patient with scarring of the lungs ([[cond.interstitial-lung-disease|interstitial lung disease]]) has a normal oxygen saturation sitting in clinic. After one flight of stairs it has fallen markedly.',
              'Nothing changed in the lungs in those thirty seconds. What changed is how long the blood spends at the exchange surface. To see why that matters, follow oxygen across the barrier.',
            ],
          },
          {
            title: 'Partial pressure: the push behind each gas',
            body: [
              'In a mixture each gas behaves as if it were alone. Its partial pressure is its share of the total pressure: fraction of the gas × total pressure. Gases move from higher to lower partial pressure and stop when the two are equal.',
              'Dry air at sea level is 21% oxygen at 760 mmHg. In the airways it is warmed and saturated with water vapor (47 mmHg), which dilutes it: inspired oxygen pressure ≈ 0.21 × (760 − 47) ≈ 150 mmHg.',
              'In the alveoli oxygen is constantly removed and carbon dioxide added, so alveolar oxygen pressure is about 100 mmHg and carbon dioxide about 40 mmHg.',
              'Blood arriving from the body carries oxygen at about 40 mmHg and carbon dioxide at about 45–46 mmHg. So oxygen is driven in by about 60 mmHg and carbon dioxide out by only about 5–6 mmHg ([[phys.gas-diffusion|gas diffusion]]).',
            ],
          },
          {
            title: 'What sets the speed',
            body: [
              'Fick\'s law in words: transfer is faster with more surface area, a thinner barrier and a bigger pressure difference. The [[anat.alveoli|alveoli]] are designed for the first two; breathing keeps up the third.',
              'Carbon dioxide is far more soluble than oxygen and crosses about 20 times faster for the same pressure difference. That is how it manages with a driving pressure of only a few mmHg.',
              'Consequence: diseases of the barrier lower oxygen long before they raise carbon dioxide. Misconception: "a high carbon dioxide means gas cannot cross the membrane." A high carbon dioxide is a ventilation problem, not a diffusion problem.',
              'Diffusion is passive. No energy is spent and nothing is pumped; oxygen simply runs downhill from alveolar gas to blood.',
            ],
          },
          {
            title: 'A threefold reserve of time',
            body: [
              'At rest a red cell spends about 0.75 seconds in a lung capillary and is fully loaded with oxygen in about 0.25 seconds. Two thirds of the journey is spare.',
              'So in healthy lungs at rest diffusion is not the limiting step. More oxygen uptake needs more blood flow, not faster diffusion: uptake is said to be perfusion-limited.',
              'Exercise raises blood flow and shortens the time in the capillary. A healthy barrier still completes the job. A thickened barrier, slower to cross, does not: blood leaves before it is fully loaded (diffusion-limited).',
              'That is the patient on the stairs. Diffusion is impaired when the barrier thickens or the surface shrinks: interstitial lung disease, emphysema in [[cond.copd|COPD]], [[cond.pulmonary-edema|pulmonary edema]]. Falling saturation on exertion is typical.',
            ],
          },
          {
            title: 'The alveolar gas equation and the A–a gradient',
            body: [
              'Alveolar oxygen cannot be measured at the bedside, so it is calculated: alveolar PO2 = inspired PO2 − (PaCO2 ÷ 0.8). In words: what you breathe in, minus the room taken up by carbon dioxide.',
              'The A–a gradient is that calculated alveolar value minus the measured arterial value ([[lab.pao2|PaO2]]). It asks: is the lung passing on the oxygen it is given?',
              'A normal gradient with low oxygen means the lungs transfer oxygen normally and the fault lies in the gas reaching them: hypoventilation or low inspired oxygen. A wide gradient means a problem in the lung itself.',
              'Worked example 1, breathing air at sea level: PaO2 60 mmHg, [[lab.paco2|PaCO2]] 40 mmHg. Alveolar PO2 ≈ 150 − 40 ÷ 0.8 = 100 mmHg. Gradient ≈ 100 − 60 = 40 mmHg: wide. The lung is the problem.',
              'Worked example 2, breathing air: PaCO2 80 mmHg from hypoventilation. Alveolar PO2 ≈ 150 − 80 ÷ 0.8 = 50 mmHg. Arterial oxygen cannot be higher than that. A patient who hypoventilates on room air must lose saturation, with healthy lungs.',
              'The normal gradient is small in young adults breathing air (roughly 5–15 mmHg) and widens with age and with added oxygen, so always interpret it with the age and the inspired oxygen in mind.',
            ],
          },
          {
            title: 'What oxygen therapy does to diffusion',
            body: [
              'Giving [[drug.oxygen|oxygen]] raises the inspired fraction and so the alveolar oxygen pressure. The steeper pressure difference pushes oxygen across faster.',
              'This is why supplemental oxygen corrects [[find.hypoxemia|hypoxemia]] from hypoventilation and from a diffusion problem. It does not treat the cause: the hypoventilating patient still has a rising carbon dioxide.',
              'At altitude the fraction of oxygen is still 21%, but barometric pressure is lower, so inspired and alveolar oxygen fall.',
              'Measure and reason with real numbers from an [[panel.abg|arterial blood gas]] whenever the cause of low oxygen is unclear.',
            ],
          },
        ],
        activity: {
          id: 'tool.abg-trainer',
          prompt:
            'Pick a blood gas with a low PaO2 and work through the oxygenation step. Calculate the alveolar PO2 for room air (150 − PaCO2 ÷ 0.8) and the A–a gradient yourself, then decide: is the problem in the lung, or in the gas reaching it?',
        },
        checks: [
          check(`${GAS}.diffusion`, 1, 'Diffusion', 'interpretation', 3,
            'A drowsy patient breathing room air at sea level has PaO2 55 mmHg and PaCO2 72 mmHg. Using alveolar PO2 ≈ 150 − PaCO2 ÷ 0.8, what does the A–a gradient show?',
            [
              'It is about 40 mmHg, so the lung itself is diseased',
              'It is about 5 mmHg, so the low oxygen is explained by hypoventilation and the lungs are transferring oxygen normally',
              'It cannot be calculated without the hemoglobin',
              'It is negative, so the sample must be venous',
            ],
            1,
            'Alveolar PO2 ≈ 150 − 72 ÷ 0.8 = 60 mmHg; 60 − 55 = 5 mmHg, a normal gradient, so the carbon dioxide crowding the alveoli accounts for the low oxygen. Assuming any low PaO2 means diseased lung is the tempting error; here the priority is the failing ventilation.',
            ['phys.gas-diffusion', 'lab.pao2', 'lab.paco2', 'tool.abg-trainer'], [WEST]),
          check(`${GAS}.diffusion`, 2, 'Diffusion', 'interpretation', 2,
            'A patient with interstitial lung disease has a normal saturation at rest that falls on climbing stairs. What is the best explanation?',
            [
              'Exercise makes them hypoventilate',
              'Exercise opens a channel between the right and left sides of the heart',
              'On exertion blood crosses the lung capillaries faster, and through a thickened barrier there is no longer time to load it fully',
              'Exercise lowers the oxygen fraction of the inspired air',
            ],
            2,
            'At rest the threefold reserve of time hides a slow barrier; exercise shortens the time in the capillary and the reserve is used up, so blood leaves partly loaded. Hypoventilation is tempting, but ventilation rises on exercise, and carbon dioxide, which crosses about 20 times more easily, is not retained.',
            ['phys.gas-diffusion', 'cond.interstitial-lung-disease', 'anat.alveoli'], [WEST]),
          check(`${GAS}.diffusion`, 3, 'Diffusion', 'recall', 2,
            'Why do diseases that thicken the blood–gas barrier lower blood oxygen long before they raise carbon dioxide?',
            [
              'Carbon dioxide is much more soluble and crosses the barrier about 20 times faster than oxygen',
              'Carbon dioxide is actively pumped out of the blood, whereas oxygen is not',
              'Carbon dioxide has a much larger pressure difference driving it across',
              'Carbon dioxide leaves through the airway walls and not through the alveoli',
            ],
            0,
            'Carbon dioxide diffuses about 20 times faster for the same pressure difference because it is far more soluble, so a thicker barrier hardly hinders it. A larger driving pressure is the tempting answer, but it is the reverse: carbon dioxide is driven by only about 5–6 mmHg against about 60 mmHg for oxygen.',
            ['phys.gas-diffusion', 'phys.co2-transport'], [WEST]),
        ],
        summary: [
          'Gases cross the barrier passively, down their partial pressure differences; area, thickness and the size of the difference set the rate.',
          'Healthy blood loads in a third of its time in the capillary, so diffusion limits oxygen uptake only when the barrier is diseased, typically on exertion.',
          'Alveolar PO2 ≈ inspired PO2 − PaCO2 ÷ 0.8; a normal A–a gradient with low oxygen points to hypoventilation or low inspired oxygen, a wide one to the lung.',
        ],
      },

      // 4 ─ perfusion and V/Q
      {
        id: `${GAS}.perfusion-and-vq-matching`,
        title: 'Perfusion and V/Q matching',
        objectives: [
          'Explain why blood flow and ventilation are uneven in the upright lung and how their ratio differs from apex to base.',
          'Predict the gas pressures in a lung unit with a low and with a high ventilation–perfusion ratio.',
          'Explain why well-ventilated units can make up for poorly ventilated ones for carbon dioxide but not for oxygen.',
          'Explain how hypoxic pulmonary vasoconstriction improves matching and when it becomes harmful.',
        ],
        minutes: 14,
        sections: [
          {
            title: 'Enough air, enough blood, in the wrong places',
            body: [
              'In an asthma attack a patient moves a great deal of air, and the heart pumps a normal amount of blood through the lungs, yet the arterial oxygen is low. The carbon dioxide, surprisingly, is low as well.',
              'The totals are adequate. The trouble is the distribution: some air sacs get blood but little air, others air but little blood. Gas exchange depends on matching the two, unit by unit ([[phys.vq-matching|V/Q matching]]).',
            ],
          },
          {
            title: 'Perfusion: a low-pressure circuit that gravity can steer',
            body: [
              'Perfusion (Q) is blood flow through the lung capillaries. The whole output of the [[right-ventricle|right ventricle]], about 5 L/min at rest, passes through them ([[phys.pulmonary-perfusion|pulmonary perfusion]]).',
              'The driving pressures are low, with a mean pulmonary artery pressure of about 15 mmHg. At such pressures the weight of the blood itself matters: in an upright person gravity sends more blood to the bases of the lungs than to the tops.',
              'When output rises in exercise, closed capillaries open and open ones widen, so pressure rises only a little.',
              'Lying down changes the direction of gravity: the back of the lungs becomes the dependent, best-perfused part.',
            ],
          },
          {
            title: 'The V/Q ratio',
            body: [
              'Each lung unit has its own ventilation (V, fresh gas arriving) and its own perfusion (Q, blood arriving). The ratio of the two decides the oxygen and carbon dioxide pressures in that unit.',
              'For the whole lung at rest: alveolar ventilation about 4–5 L/min and blood flow about 5 L/min, a ratio of about 0.8–1.',
              'In the upright lung both ventilation and perfusion increase from top to bottom, but perfusion increases more steeply. So the ratio is high at the apex (about 3 in classic measurements) and low at the base (about 0.6).',
              'Misconception: "the top of the lung gets the most air." It gets less air than the base, but much less blood, so it is over-ventilated relative to its blood flow.',
              'The two extremes have their own names: perfusion with no ventilation is [[phys.shunt|shunt]] (ratio 0); ventilation with no perfusion is [[phys.dead-space|dead space]] (ratio infinite).',
            ],
          },
          {
            title: 'Why good units cannot rescue bad ones',
            body: [
              'In a low V/Q unit blood removes oxygen faster than breathing replaces it. Its oxygen pressure falls toward that of venous blood and its carbon dioxide rises.',
              'In a high V/Q unit the gas approaches inspired air: high oxygen, low carbon dioxide. But little blood passes through to benefit.',
              'Analogy: trucks at loading docks. At a well-stocked dock each truck leaves full. A full truck cannot carry extra to make up for half-empty trucks leaving a poorly stocked dock. Hemoglobin leaving well-ventilated units is already nearly saturated ([[phys.oxygen-transport|oxygen transport]]).',
              'Carbon dioxide behaves differently. The amount of carbon dioxide in blood changes almost in a straight line with its pressure, so over-ventilated units can unload extra and offset the under-ventilated ones.',
              'This explains the opening case. Mismatch lowers oxygen, the patient breathes harder, and carbon dioxide is normal or low until they can no longer keep up. In a tiring patient with asthma, a carbon dioxide that is "back to normal" and rising is a warning, not a recovery.',
            ],
          },
          {
            title: 'The lung\'s own matching reflex',
            body: [
              'Where alveolar oxygen is low, the small arteries to that region narrow and blood is diverted to better-ventilated lung: [[phys.hypoxic-pulmonary-vasoconstriction|hypoxic pulmonary vasoconstriction]]. The rest of the body\'s arteries do the opposite.',
              'It is why oxygen levels in [[cond.pneumonia|pneumonia]] or [[cond.atelectasis|atelectasis]] are often better than the amount of airless lung would suggest.',
              'It works best when the poorly ventilated region is a modest fraction of the lung. When alveolar oxygen is low everywhere, as at altitude or in widespread lung disease, vessels narrow everywhere and the right ventricle must work against a higher pressure.',
              'Sustained for months or years, as in chronic [[cond.copd|COPD]], this leads to [[cond.pulmonary-hypertension|pulmonary hypertension]].',
            ],
          },
          {
            title: 'Mismatch at the bedside',
            body: [
              'V/Q mismatch is the most common cause of [[find.hypoxemia|hypoxemia]] in lung disease. Low V/Q units come from airways that are narrowed or partly filled: [[cond.asthma|asthma]], COPD, pneumonia, [[cond.pulmonary-edema|pulmonary edema]], retained secretions.',
              'Because these units still receive some air, a modest rise in inspired [[drug.oxygen|oxygen]] raises their oxygen pressure and corrects the hypoxemia. A poor response to oxygen suggests shunt, the subject of the next lesson.',
              'Misconception: "a [[pulmonary-embolism|pulmonary embolism]] lowers oxygen because the blocked lung is dead space." Dead space wastes ventilation. The low oxygen comes largely from blood diverted to the rest of the lung, which is then over-perfused for its ventilation, among other mechanisms.',
              'Position uses gravity. In one-sided disease in adults, lying with the good lung down often improves matching; in severe [[cond.ards|acute respiratory distress syndrome]], [[proc.prone-positioning|prone positioning]] helps.',
            ],
          },
        ],
        activity: {
          id: 'phys.vq-matching',
          prompt:
            'Read the "Numbers to know" and "Clinical relevance" sections of the V/Q matching page. For each condition listed, decide whether it mainly creates low V/Q units or high V/Q units, and predict what a modest amount of extra oxygen would do to the arterial oxygen.',
        },
        checks: [
          check(`${GAS}.perfusion-and-vq-matching`, 1, 'Perfusion and V/Q matching', 'recall', 2,
            'In a healthy person standing upright, how does the ventilation–perfusion ratio differ between the top and the bottom of the lung?',
            [
              'It is the same everywhere, because the reflexes match the two exactly',
              'It is low at the top, because the apex receives the most blood',
              'It is high at the base, because the base receives the most air',
              'It is high at the top and low at the base, because blood flow increases toward the base more steeply than ventilation does',
            ],
            3,
            'Both ventilation and perfusion are greater at the base, but gravity affects blood flow more, so the apex is over-ventilated for its small blood flow and the base is the reverse. "High at the base because it gets the most air" is tempting: the base does get the most air, but it gets even more of the blood.',
            ['phys.vq-matching', 'phys.pulmonary-perfusion', 'anat.lungs-and-lobes'], [WEST]),
          check(`${GAS}.perfusion-and-vq-matching`, 2, 'Perfusion and V/Q matching', 'interpretation', 3,
            'Early in an asthma attack a blood gas shows a low PaO2 and a low PaCO2. Why is carbon dioxide not raised although much of the lung is poorly ventilated?',
            [
              'Carbon dioxide production stops during an asthma attack',
              'Well-ventilated units can unload extra carbon dioxide to offset the poorly ventilated ones, but cannot load extra oxygen, because blood leaving them is already nearly saturated',
              'Narrowed airways trap oxygen but let carbon dioxide through',
              'The blood gas sample must have been venous',
            ],
            1,
            'The content of carbon dioxide in blood rises almost in a straight line with its pressure, so over-breathing through good units clears the excess; the oxygen curve is flat at the top, so those units cannot carry more oxygen. A PaCO2 that later rises to normal or above in a tiring patient signals failure to keep up, not improvement.',
            ['phys.vq-matching', 'cond.asthma', 'phys.oxygen-transport', 'lab.paco2'], [WEST]),
          check(`${GAS}.perfusion-and-vq-matching`, 3, 'Perfusion and V/Q matching', 'interpretation', 2,
            'A patient has pneumonia filling one lobe, yet the arterial oxygen is better than the amount of airless lung would predict. Which mechanism best explains this?',
            [
              'Small arteries in the poorly ventilated lobe have narrowed, diverting blood to better-ventilated lung',
              'The affected lobe is absorbing oxygen directly from the pus',
              'Arteries in the affected lobe have widened to bring in more blood',
              'The other lobes have grown new alveoli',
            ],
            0,
            'Hypoxic pulmonary vasoconstriction reduces blood flow to alveoli with low oxygen, limiting the amount of blood that leaves the lung unoxygenated. Widening is the tempting answer because that is what arteries elsewhere in the body do when oxygen is low; the lung does the opposite.',
            ['phys.hypoxic-pulmonary-vasoconstriction', 'phys.vq-matching', 'cond.pneumonia'], [WEST]),
        ],
        summary: [
          'Gas exchange depends on matching ventilation to blood flow unit by unit; in the upright lung the ratio is high at the apex and low at the base.',
          'Low V/Q units lower arterial oxygen and cannot be offset by high V/Q units; carbon dioxide can be, so it stays normal or low until the patient tires.',
          'Hypoxic pulmonary vasoconstriction diverts blood from poorly ventilated lung; mismatch hypoxemia corrects readily with modest extra oxygen.',
        ],
      },

      // 5 ─ shunt versus V/Q mismatch
      {
        id: `${GAS}.shunt-versus-vq-mismatch`,
        title: 'Shunt versus V/Q mismatch: why oxygen helps one and not the other',
        objectives: [
          'Distinguish shunt from V/Q mismatch by what happens in the lung unit and by the response to oxygen.',
          'Explain why raising the inspired oxygen cannot correct the hypoxemia of a large shunt.',
          'Classify a case of hypoxemia into one of the five mechanisms using the carbon dioxide, the A–a gradient and the response to oxygen.',
          'Predict which treatments improve oxygenation when the problem is shunt.',
        ],
        minutes: 15,
        sections: [
          {
            title: 'Two patients, one saturation',
            body: [
              'Two patients arrive with an oxygen saturation of 84% on room air. The first has an [[cond.asthma|asthma]] attack; with a little oxygen by nasal cannula the saturation rises to 95%.',
              'The second has severe [[cond.pneumonia|pneumonia]] in both lungs. On a high-concentration mask the saturation reaches only 88%.',
              'Same starting number, very different response. The difference between them is the difference between V/Q mismatch and [[phys.shunt|shunt]], and it changes what must be done next.',
            ],
          },
          {
            title: 'A matter of degree that becomes a difference in kind',
            body: [
              'In a low V/Q unit, blood flows past an air sac that is poorly ventilated. Some fresh gas still arrives ([[phys.vq-matching|V/Q matching]]).',
              'In a shunt, blood flows past an air sac that gets no ventilation at all, because it is collapsed or full of fluid, pus or blood, or the blood bypasses the alveoli altogether through an abnormal channel in the heart or lung vessels.',
              'Shunted blood returns to the arteries exactly as it arrived: oxygen-poor.',
              'Do not confuse it with its opposite. [[phys.dead-space|Dead space]] is air without blood and wastes ventilation; shunt is blood without air and lowers arterial oxygen.',
            ],
          },
          {
            title: 'Why oxygen fixes mismatch',
            body: [
              'A poorly ventilated unit has low oxygen because blood removes it faster than the small amount of fresh gas replaces it.',
              'Raise the inspired oxygen fraction and every liter of gas that does arrive carries more oxygen. The oxygen pressure in the unit rises and the blood leaving it is well saturated.',
              'So hypoxemia from low V/Q units corrects readily with a modest rise in inspired [[drug.oxygen|oxygen]]. This was the first patient.',
            ],
          },
          {
            title: 'Why oxygen does not fix shunt',
            body: [
              'Reason one: shunted blood never meets the gas. You can fill the ventilated alveoli with pure oxygen and the blood passing closed alveoli is untouched.',
              'Reason two: the blood that does pass ventilated alveoli cannot make up the difference. Its hemoglobin is already almost fully saturated; raising its oxygen pressure adds only a little dissolved oxygen ([[phys.oxygen-transport|oxygen transport]]).',
              'Worked numbers: raising the oxygen pressure of well-oxygenated blood from 100 to 500 mmHg adds only about 1.2 mL of oxygen per dL to blood that already holds about 20 mL per dL.',
              'Arterial blood is a mixture, and what mixes is the amount of oxygen, not the pressure. Because the oxygen–hemoglobin curve is steep at lower values, a modest share of oxygen-poor blood pulls the arterial oxygen pressure down markedly.',
              'Analogy: mixing paint. Stirring a cup of dark paint into a bucket of white leaves it gray. Making the white paint "whiter" is impossible; the only cure is to stop the dark paint going in.',
              'Bedside mark: in a healthy lung, breathing 100% oxygen raises PaO2 to several hundred mmHg. Failure to do so indicates shunt. As a rough guide, once the shunt approaches about a third of the cardiac output, high inspired oxygen has little effect on PaO2.',
            ],
          },
          {
            title: 'Five mechanisms of hypoxemia, three questions',
            body: [
              'Low blood oxygen ([[find.hypoxemia|hypoxemia]]) has five mechanisms: low inspired oxygen, hypoventilation, V/Q mismatch, shunt and diffusion limitation.',
              'Question 1: is the [[lab.paco2|PaCO2]] high? If so, hypoventilation is at least part of the cause.',
              'Question 2: is the A–a gradient normal? Low inspired oxygen and hypoventilation leave it normal; mismatch, shunt and diffusion limitation widen it ([[phys.gas-diffusion|alveolar gas equation]]).',
              'Question 3: does oxygen correct it? Mismatch and diffusion limitation respond readily; a large shunt does not.',
              'In shunt the PaCO2 is usually normal or low, because the patient breathes harder and carbon dioxide is easily cleared from the lung that still works.',
            ],
          },
          {
            title: 'What treats a shunt',
            body: [
              'The treatment is to get air back into the closed alveoli, or to treat what closed them. Positive end-expiratory pressure holds unstable alveoli open: [[cpap-niv|CPAP or noninvasive ventilation]], or [[proc.mechanical-ventilation|mechanical ventilation]].',
              'Other measures follow the same logic: [[proc.prone-positioning|prone positioning]] in severe [[cond.ards|acute respiratory distress syndrome]], clearing secretions, re-expanding collapsed lung ([[cond.atelectasis|atelectasis]]) and treating the infection or [[cond.pulmonary-edema|pulmonary edema]].',
              'Misconception: "if oxygen does not work, there is no point giving it." Oxygen is still given, because low V/Q units nearly always accompany a shunt and do respond. But a rising oxygen requirement with little effect is a signal to escalate ([[cond.hypoxemic-respiratory-failure|hypoxemic respiratory failure]]).',
              'The lung limits its own shunt through [[phys.hypoxic-pulmonary-vasoconstriction|hypoxic pulmonary vasoconstriction]]; drugs that widen lung vessels can blunt that and lower arterial oxygen a little.',
              'Breathing 100% oxygen for long periods can itself collapse poorly ventilated units as the oxygen is absorbed. One more reason to use the oxygen needed for the target, not the most available.',
            ],
          },
        ],
        activity: {
          id: 'tool.oxygen-delivery',
          prompt:
            'Step up through the devices from nasal cannula to the highest oxygen fraction available. For each, ask: would this be enough for a patient whose hypoxemia is V/Q mismatch? Then identify the point at which a patient with a large shunt has run out of options that depend on oxygen fraction alone, and name what would have to be added.',
        },
        checks: [
          check(`${GAS}.shunt-versus-vq-mismatch`, 1, 'Shunt and V/Q mismatch', 'decision', 3,
            'A patient with pneumonia in both lungs has a saturation of 86% that barely changes as oxygen is increased from nasal cannula to a high-concentration mask. What does this response indicate, and what does it imply?',
            [
              'Hypoventilation; oxygen should be reduced so the patient breathes more',
              'V/Q mismatch; the same oxygen can be continued and the patient reviewed later',
              'A large shunt; oxygen fraction alone will not be enough, so help is escalated for support that reopens lung, such as positive pressure',
              'Dead space; the patient needs a larger tidal volume',
            ],
            2,
            'Hypoxemia that improves little on high inspired oxygen is the hallmark of shunt: blood is passing alveoli that hold no air, so the remedy is to reopen them and treat the cause. Reading it as mismatch is the tempting error; mismatch corrects readily with modest oxygen, and waiting loses time.',
            ['phys.shunt', 'cond.hypoxemic-respiratory-failure', 'cpap-niv', 'cond.pneumonia'], [WEST, BTS_O2]),
          check(`${GAS}.shunt-versus-vq-mismatch`, 2, 'Shunt and V/Q mismatch', 'interpretation', 2,
            'Why can the healthy, well-ventilated parts of the lung not compensate for a shunt when the patient breathes 100% oxygen?',
            [
              'Blood leaving ventilated alveoli is already almost fully saturated, so extra oxygen pressure adds only a little dissolved oxygen, and shunted blood never meets the gas',
              'Pure oxygen cannot diffuse across a healthy blood–gas barrier',
              'Oxygen at high concentration is exhaled before it reaches the alveoli',
              'The healthy lung receives no blood when a shunt is present',
            ],
            0,
            'Hemoglobin from good units is nearly full on room air; raising its oxygen pressure from 100 to 500 mmHg adds only about 1.2 mL/dL of dissolved oxygen, far too little to offset oxygen-poor blood that bypassed the gas. The last option is tempting but wrong: the healthy lung is perfused; it simply has no spare carrying capacity.',
            ['phys.shunt', 'phys.oxygen-transport', 'drug.oxygen'], [WEST]),
          check(`${GAS}.shunt-versus-vq-mismatch`, 3, 'Shunt and V/Q mismatch', 'interpretation', 2,
            'A patient breathing room air has hypoxemia with a normal A–a gradient. Which mechanisms fit?',
            [
              'Shunt or V/Q mismatch',
              'Hypoventilation or a low inspired oxygen pressure, as at altitude',
              'Diffusion limitation or shunt',
              'Any of the five mechanisms equally',
            ],
            1,
            'A normal gradient means the lung is passing on the oxygen it receives, so the fault is in the gas reaching the alveoli: too little ventilation (with a high PaCO2) or too little oxygen inspired. Shunt and mismatch are the tempting choices because they are common, but both widen the gradient.',
            ['phys.gas-diffusion', 'phys.vq-matching', 'find.hypoxemia', 'tool.abg-trainer'], [WEST]),
        ],
        summary: [
          'Low V/Q units still get some air, so more inspired oxygen corrects them; shunted blood meets no air, so it does not.',
          'Well-ventilated lung cannot compensate for a shunt because its blood is already nearly saturated.',
          'A shunt is treated by reopening and re-aerating lung (positive pressure, positioning, treating the cause); oxygen is continued, and a poor response is a reason to escalate.',
        ],
      },

      // 6 ─ oxygen transport
      {
        id: `${GAS}.oxygen-transport`,
        title: 'Oxygen transport: saturation, pressure and content',
        objectives: [
          'Distinguish hemoglobin concentration, oxygen saturation, oxygen partial pressure and oxygen content, and say what each one does and does not tell you.',
          'Calculate oxygen content in a simple case and predict the effect of anemia.',
          'Explain the shape of the oxygen–hemoglobin dissociation curve in words and what shifts it.',
          'Recognize the situations in which a pulse oximeter reading is falsely reassuring.',
        ],
        minutes: 15,
        sections: [
          {
            title: 'A saturation of 99% in a patient who is short of oxygen',
            body: [
              'A man is pulled from a house fire, confused and with a headache. His pulse oximeter reads 99%. He is nonetheless dangerously short of oxygen ([[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]]).',
              'On the ward, a woman with a slowly bleeding ulcer has a saturation of 98% and a normal arterial oxygen pressure. She too is delivering far too little oxygen to her tissues.',
              'Both cases come from confusing four different quantities. Separating them is the single most useful idea in [[phys.oxygen-transport|oxygen transport]].',
            ],
          },
          {
            title: 'Four quantities',
            body: [
              'Think of a fleet of delivery trucks. [[lab.hemoglobin|Hemoglobin]] concentration (g/dL) is the number of trucks.',
              'Saturation ([[lab.sao2|SaO2]], %) is how full each truck is: the fraction of hemoglobin\'s binding sites holding oxygen. It says nothing about how many trucks there are.',
              'Partial pressure ([[lab.pao2|PaO2]], mmHg) is the pressure of the small amount of oxygen dissolved in the plasma. It is the push at the loading dock: it drives oxygen onto hemoglobin in the lungs and off it in the tissues.',
              'Content (mL of oxygen per dL of blood) is the total cargo: bound plus dissolved. It is what the tissues depend on.',
              'Delivery adds the speed of the convoy: content × cardiac output. Oxygen delivery can fail at any link, including the heart ([[sys.cardiovascular|cardiovascular system]]).',
            ],
          },
          {
            title: 'Working out the content',
            body: [
              'Content = (1.34 × hemoglobin × saturation) + (0.003 × PaO2). The first term is oxygen bound to hemoglobin; the second is dissolved oxygen.',
              'Worked example, healthy adult: hemoglobin 15 g/dL, saturation 0.98, PaO2 100 mmHg. Bound: 1.34 × 15 × 0.98 ≈ 19.7. Dissolved: 0.003 × 100 = 0.3. Total about 20 mL of oxygen per dL.',
              'Dissolved oxygen is only about 1.5% of the total when breathing air. Nearly everything rides on hemoglobin.',
              'Now the bleeding patient: hemoglobin 7.5 g/dL, same saturation, same PaO2. Bound: 1.34 × 7.5 × 0.98 ≈ 9.8. Total about 10 mL per dL. Content has halved, and neither the oximeter nor the PaO2 has moved.',
              'Misconception: "a saturation of 98% means the blood is carrying plenty of oxygen." It means the trucks that exist are full. Always ask how many trucks there are.',
            ],
          },
          {
            title: 'The dissociation curve, in words',
            body: [
              'Plot saturation against PaO2 and the line is S-shaped: a steep rise followed by a flat top. The shape comes from cooperation: each oxygen molecule that binds makes the next bind more easily.',
              'Landmarks worth remembering: about 100 mmHg gives 97–98%; 60 mmHg gives about 90%; 40 mmHg gives about 75% (typical venous blood at rest); 27 mmHg gives 50%.',
              'The flat top is a safety margin for the lungs: PaO2 can fall from 100 to about 60 mmHg with only a small loss of saturation.',
              'The steep part serves the tissues: there a small fall in oxygen pressure releases a large amount of oxygen.',
              'Clinical meaning: a saturation near 90% sits at the top of the steep part, like standing at the edge of a slope. A further small fall in PaO2 now causes a large fall in saturation. A drop from 97% to 90% is a far bigger change in PaO2 than it looks.',
            ],
          },
          {
            title: 'Shifting the curve',
            body: [
              'Right shift (hemoglobin holds oxygen less tightly and unloads more easily): higher temperature, more carbon dioxide and more acid. Working muscle produces exactly these conditions, so it draws off more oxygen.',
              'Left shift (hemoglobin holds on more tightly): lower temperature, less carbon dioxide, less acid, and carbon monoxide.',
              'Carbon monoxide does double damage. It binds hemoglobin a few hundred times more strongly than oxygen, taking trucks out of service, and it shifts the curve left so that the oxygen still carried is released less readily.',
              'Misconception: "more oxygen always means more oxygen in the blood." Once hemoglobin is saturated, extra [[drug.oxygen|oxygen]] adds very little content. Unnecessarily high oxygen levels are avoided in most acutely ill adults.',
            ],
          },
          {
            title: 'What the pulse oximeter cannot tell you',
            body: [
              '[[proc.pulse-oximetry|Pulse oximetry]] estimates saturation only. It cannot detect anemia.',
              'Standard two-wavelength devices read hemoglobin carrying carbon monoxide as if it were carrying oxygen. After [[cond.smoke-inhalation|smoke inhalation]] the reading and the PaO2 can both look normal; [[lab.co-oximetry|co-oximetry]] measures the abnormal hemoglobin directly.',
              'It does not measure ventilation: carbon dioxide can be rising behind a normal reading in a patient on oxygen.',
              'Blue discoloration ([[find.cyanosis|cyanosis]]) depends on the absolute amount of hemoglobin without oxygen, so it appears late or not at all in anemia.',
              'When delivery falls short, tissues first extract more from each dL of blood; when that reserve is used up they turn to metabolism without oxygen and [[lab.lactate|lactate]] rises.',
              'Treatment follows the failing term: raise PaO2 and saturation in [[find.hypoxemia|hypoxemia]], restore hemoglobin in bleeding or anemia, support the circulation when output is low. Target saturations and devices are covered in the [[tool.oxygen-delivery|oxygen delivery trainer]].',
            ],
          },
        ],
        activity: {
          id: 'tool.oxygen-delivery',
          prompt:
            'For each device, note roughly what oxygen fraction it gives. Then answer: once a patient\'s saturation is already 98%, how much oxygen content does moving to a higher-fraction device add? Compare that with the effect of the hemoglobin falling from 15 to 7.5 g/dL.',
        },
        checks: [
          check(`${GAS}.oxygen-transport`, 1, 'Oxygen transport', 'interpretation', 2,
            'A patient who has been bleeding has hemoglobin 7.5 g/dL, saturation 98% and PaO2 95 mmHg on room air. Which statement about their arterial oxygen content is correct?',
            [
              'It is normal, because saturation and PaO2 are normal',
              'It is raised, because the remaining hemoglobin binds oxygen more tightly',
              'It cannot be estimated without measuring cardiac output',
              'It is about half of normal (around 10 mL/dL), although saturation and PaO2 are normal',
            ],
            3,
            'Content ≈ 1.34 × 7.5 × 0.98 ≈ 9.8 mL/dL, about half the usual 20 mL/dL, because there is half the carrier. The first option is the tempting trap: saturation and PaO2 describe how full the hemoglobin is and the pressure loading it, not how much hemoglobin there is.',
            ['phys.oxygen-transport', 'lab.hemoglobin', 'lab.sao2', 'lab.pao2'], [WEST]),
          check(`${GAS}.oxygen-transport`, 2, 'Oxygen transport', 'safety', 2,
            'A person rescued from a smoke-filled room is confused and has a headache. The pulse oximeter reads 99%. How should the reading be interpreted?',
            [
              'It shows that oxygen delivery is adequate, so another cause of confusion should be sought first',
              'It may be falsely reassuring: a standard oximeter reads hemoglobin carrying carbon monoxide as if it carried oxygen, so co-oximetry is needed',
              'It shows that the PaO2 must be dangerously high',
              'It excludes carbon monoxide poisoning, because that always causes a low reading',
            ],
            1,
            'Two-wavelength oximeters cannot tell carboxyhemoglobin from oxyhemoglobin, and the PaO2 can also be normal, so oxygen content may be dangerously low behind a normal display; co-oximetry measures it directly. Accepting the number is the tempting and unsafe choice in anyone exposed to smoke.',
            ['cond.carbon-monoxide-poisoning', 'proc.pulse-oximetry', 'lab.co-oximetry', 'cond.smoke-inhalation'], [WEST, BTS_O2]),
          check(`${GAS}.oxygen-transport`, 3, 'Oxygen transport', 'interpretation', 2,
            'A patient\'s saturation drifts from 97% to 90% over an hour. Using the shape of the dissociation curve, what does this mean?',
            [
              'Very little: a change of 7% reflects an equally small change in PaO2',
              'The PaO2 has risen, because hemoglobin has released oxygen',
              'The PaO2 has fallen a long way, from roughly 100 to roughly 60 mmHg, and the patient is now at the top of the steep part, where further small falls cause large drops in saturation',
              'The hemoglobin concentration has fallen',
            ],
            2,
            'Across the flat top of the curve a large fall in PaO2 produces only a small fall in saturation; about 90% corresponds to about 60 mmHg, where the curve steepens. Treating it as a small change is the tempting error. Saturation says nothing about hemoglobin concentration.',
            ['phys.oxygen-transport', 'lab.sao2', 'lab.pao2', 'find.hypoxemia'], [WEST]),
        ],
        summary: [
          'Hemoglobin is how much carrier, saturation how full it is, PaO2 the pressure that loads it, and content the total oxygen carried; delivery is content × cardiac output.',
          'The curve is flat on top and steep below about 90% saturation (PaO2 about 60 mmHg): small falls there matter a great deal.',
          'A pulse oximeter cannot see anemia, carbon monoxide or a rising carbon dioxide.',
        ],
      },

      // 7 ─ CO2 transport and control of breathing
      {
        id: `${GAS}.co2-transport-and-control-of-breathing`,
        title: 'Carbon dioxide transport and the control of breathing',
        objectives: [
          'Explain the three forms in which blood carries carbon dioxide and why carbon dioxide behaves as an acid.',
          'Trace the control loop of breathing from sensor to muscle and say what each chemoreceptor responds to.',
          'Predict how opioids, anemia and long-standing carbon dioxide retention each affect the drive to breathe.',
          'Explain why oxygen is titrated to a target, not withheld, in patients at risk of retaining carbon dioxide.',
        ],
        minutes: 15,
        sections: [
          {
            title: 'A reassuring monitor and a patient who will not wake',
            body: [
              'A patient receiving an opioid after surgery is on oxygen by mask. The saturation reads 97%. The nurse notices six breaths a minute and cannot rouse the patient easily.',
              'A blood gas shows a high carbon dioxide and an acid pH. The oxygen number was fine throughout. To understand what went wrong, follow carbon dioxide from the tissues to the lungs, and then the system that is supposed to keep it steady.',
            ],
          },
          {
            title: 'Three ways to carry carbon dioxide',
            body: [
              'Cells make carbon dioxide continuously, about 200 mL a minute at rest. Blood carries it to the lungs in three forms ([[phys.co2-transport|carbon dioxide transport]]).',
              'As bicarbonate, the largest share (roughly 70% in introductory figures). Inside red cells an enzyme, carbonic anhydrase, speeds the reaction: carbon dioxide + water ⇌ carbonic acid ⇌ hydrogen ion + bicarbonate.',
              'Bound to proteins, chiefly hemoglobin (about 20–23%), at a different site from the one oxygen uses.',
              'Dissolved (about 7–10%). Only this part exerts a partial pressure, which is what a blood gas reports as [[lab.paco2|PaCO2]]. The exact shares differ between sources.',
              'Misconception: "carbon dioxide travels on hemoglobin the way oxygen does." Most travels as bicarbonate in the plasma, and hemoglobin\'s main role is to mop up the hydrogen ions the reaction releases.',
            ],
          },
          {
            title: 'Hemoglobin helps, and carbon dioxide is an acid',
            body: [
              'Hemoglobin that has given up its oxygen binds more hydrogen ions and more carbon dioxide. So in the tissues, unloading oxygen makes room for carbon dioxide: the Haldane effect.',
              'In the lungs everything reverses: taking up oxygen releases hydrogen ions and carbon dioxide from hemoglobin, bicarbonate turns back into carbon dioxide, and it diffuses into the alveoli.',
              'The amount of carbon dioxide in blood rises almost in a straight line with its pressure, with no flat top. So breathing more always removes more carbon dioxide, although it cannot push saturated hemoglobin above 100% ([[phys.oxygen-transport|oxygen transport]]).',
              'Because carbon dioxide forms carbonic acid in water, holding it back makes the blood acid and blowing it off makes it alkaline.',
              'Too little alveolar ventilation: carbon dioxide accumulates ([[find.hypercapnia|hypercapnia]]) and pH falls, a [[find.respiratory-acidosis|respiratory acidosis]]. Over-breathing does the opposite: [[find.respiratory-alkalosis|respiratory alkalosis]].',
              'High carbon dioxide widens the blood vessels of the brain and, at high levels, causes drowsiness and confusion. This is the opening patient. The full method for reading these numbers is on the [[phys.acid-base-balance|acid–base balance]] page.',
            ],
          },
          {
            title: 'The control loop',
            body: [
              'Breathing is controlled like a thermostat: sensors measure, a controller compares with a set point, and the muscles correct the error ([[phys.control-of-breathing|control of breathing]]).',
              'The controlled variable is carbon dioxide. PaCO2 is held within a few mmHg of about 40 mmHg through rest, sleep and moderate exercise.',
              'Central chemoreceptors in the medulla provide most of the response. Carbon dioxide crosses easily from blood into the fluid around the brain and forms acid there; the receptors sense that acid and raise ventilation.',
              'Peripheral chemoreceptors, mainly the carotid bodies, respond within seconds to low oxygen pressure, high carbon dioxide and acid in the blood. They provide essentially all of the response to low oxygen, which is small until [[lab.pao2|PaO2]] falls below about 60 mmHg and then rises steeply.',
              'The carotid bodies sense oxygen pressure, not oxygen content. In anemia and carbon monoxide poisoning the content is low but PaO2 is normal, so breathing is stimulated little: such patients may not look breathless.',
              'Misconception: "we breathe to get oxygen in." Minute by minute, breathing is regulated to keep carbon dioxide steady; oxygen becomes the main driver only when it falls substantially.',
            ],
          },
          {
            title: 'When the loop fails',
            body: [
              'A rising PaCO2 means the loop has failed somewhere: the controller will not drive, the nerves or muscles cannot respond, or the load from the lungs and chest wall is too great ([[cond.hypercapnic-respiratory-failure|hypercapnic respiratory failure]]).',
              'Opioids, sedatives and alcohol flatten the response to carbon dioxide. Breathing slows and PaCO2 climbs ([[cond.opioid-respiratory-depression|opioid respiratory depression]]); supplemental oxygen can hide it by keeping the saturation normal.',
              'So in a sedated patient on oxygen, watch the rate, the depth and the level of alertness and, where available, the exhaled carbon dioxide ([[proc.capnography|capnography]]).',
              'After days of carbon dioxide retention the kidneys raise bicarbonate and the fluid around the brain returns toward its usual acidity, so the central chemoreceptors respond less to the same PaCO2. A raised bicarbonate is a clue to long-standing retention.',
            ],
          },
          {
            title: 'Oxygen in the patient who retains carbon dioxide',
            body: [
              'Some patients with long-standing hypercapnia, as in severe [[cond.copd|COPD]], retain more carbon dioxide when given high-concentration oxygen.',
              'Misconception: "this happens because oxygen removes their drive to breathe, so oxygen should be withheld." Both halves are wrong. The main mechanisms are worsened V/Q matching (oxygen releases [[phys.hypoxic-pulmonary-vasoconstriction|hypoxic pulmonary vasoconstriction]] in poorly ventilated lung) and the Haldane effect; reduced drive plays a smaller part.',
              'And hypoxemia is the more immediate danger. Guidelines advise titrating [[drug.oxygen|oxygen]] to a lower target saturation for these at-risk patients, commonly 88–92%, not withholding it.',
              'Worked case: a patient with severe COPD arrives with a saturation of 80% on air. Oxygen is started and adjusted to the 88–92% range, and a blood gas is taken to see the PaCO2 and pH. Leaving them at 80% and driving them to 100% are both errors.',
            ],
          },
        ],
        activity: {
          id: 'tool.abg-trainer',
          prompt:
            'Find a gas with a high PaCO2 and a low pH and name the primary disorder. Then look at the bicarbonate: is it near normal (a new problem) or clearly raised (the kidneys have had days to respond)? Say what that tells you about how long the patient has been retaining carbon dioxide.',
        },
        checks: [
          check(`${GAS}.co2-transport-and-control-of-breathing`, 1, 'Carbon dioxide and control of breathing', 'recall', 1,
            'In what form is most carbon dioxide carried in the blood?',
            [
              'As bicarbonate, formed inside red cells and carried mostly in the plasma',
              'Bound to the same sites on hemoglobin that carry oxygen',
              'As dissolved gas, which is why it can be measured as PaCO2',
              'As carbonic acid stored in the lung capillaries',
            ],
            0,
            'Carbonic anhydrase in red cells converts carbon dioxide to hydrogen ions and bicarbonate, and the bicarbonate moves out into the plasma; this is the largest share. Dissolved gas is the tempting answer because it is what PaCO2 measures, but it is the smallest of the three forms.',
            ['phys.co2-transport', 'lab.bicarbonate', 'lab.paco2'], [OPENSTAX, WEST]),
          check(`${GAS}.co2-transport-and-control-of-breathing`, 2, 'Carbon dioxide and control of breathing', 'interpretation', 3,
            'A patient with severe anemia has a very low oxygen content, yet at rest is not breathing noticeably faster or deeper. Why does the low oxygen content not drive ventilation?',
            [
              'Anemia depresses the respiratory centers directly',
              'The central chemoreceptors respond only to oxygen',
              'The carotid bodies respond to the oxygen partial pressure, which is normal in anemia, not to the oxygen content',
              'Hemoglobin is needed to carry the signal from the chemoreceptors',
            ],
            2,
            'The peripheral chemoreceptors sense PaO2, and in anemia the lungs still load plasma to a normal PaO2, so there is little stimulus although far less oxygen is carried. The second option reverses the facts: central chemoreceptors respond to carbon dioxide through acid in the brain fluid, not to oxygen.',
            ['phys.control-of-breathing', 'phys.oxygen-transport', 'anat.respiratory-centers'], [WEST]),
          check(`${GAS}.co2-transport-and-control-of-breathing`, 3, 'Carbon dioxide and control of breathing', 'safety', 2,
            'A patient known to have severe COPD with long-standing carbon dioxide retention arrives breathless with a saturation of 82% on room air. Which approach to oxygen fits guideline teaching?',
            [
              'Withhold oxygen, because it will stop the patient breathing',
              'Give oxygen titrated to a lower target saturation, commonly 88–92%, and check a blood gas',
              'Give the highest oxygen concentration available and aim for 100%',
              'Wait for a blood gas result before giving any oxygen',
            ],
            1,
            'Hypoxemia is the more immediate danger, so oxygen is given, but controlled to a lower target because high concentrations can raise PaCO2 in at-risk patients, mainly through worsened V/Q matching and the Haldane effect. Withholding oxygen is the tempting error that comes from the "hypoxic drive" explanation, which describes only a smaller part of the effect.',
            ['drug.oxygen', 'cond.copd', 'find.hypercapnia', 'phys.control-of-breathing'], [BTS_O2, 'src.gold']),
        ],
        summary: [
          'Carbon dioxide travels mostly as bicarbonate, with smaller shares bound to protein and dissolved; retaining it acidifies the blood.',
          'Breathing is regulated chiefly to hold PaCO2 steady through central chemoreceptors; the carotid bodies respond to low oxygen pressure, not content.',
          'A normal saturation on oxygen does not prove adequate ventilation, and in patients who retain carbon dioxide oxygen is titrated to a lower target, not withheld.',
        ],
      },
    ],
  },
];

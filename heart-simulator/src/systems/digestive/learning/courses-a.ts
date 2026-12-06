import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Digestive courses A: "Foundations: the digestive tract, liver and pancreas" (foundation), "Assessing the abdomen"
 * (core) and "Common digestive conditions" (core). The lessons teach from the module's canonical pages and link to
 * them for detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const UGIB = 'src.ugib-acg-2021';
const LGIB = 'src.lgib-acg-2023';
const GERD = 'src.gerd-acg-2022';
const ATLANTA = 'src.pancreatitis-atlanta-2012';
const TG18_CHOLECYSTITIS = 'src.cholecystitis-tg18';
const TG18_CHOLANGITIS = 'src.cholangitis-tg18';
const WSES_APPENDICITIS = 'src.appendicitis-wses-2020';
const MASLD = 'src.masld-nomenclature-2023';
const CDIFF = 'src.cdiff-idsa-2021';

const FOUNDATIONS = 'digestive.course.foundations';
const ASSESSMENT = 'digestive.course.assessment';
const COMMON = 'digestive.course.common-conditions';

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

// ─── Course 1: Foundations ─────────────────────────────────────────────────
const FOUNDATIONS_COURSE: ModuleCourse = {
  id: FOUNDATIONS,
  system: 'digestive',
  title: 'Foundations: the digestive tract, liver and pancreas',
  summary:
    'Follow a meal from the mouth to the anus and learn what each organ adds, absorbs or removes. Each lesson ties normal structure and function to the problems that appear when it fails.',
  audience:
    'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
  level: 'foundation',
  prerequisites: [],
  sources: [OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ the tract
    {
      id: `${FOUNDATIONS}.tract-mouth-to-anus`,
      title: 'The digestive tract from mouth to anus',
      objectives: [
        'Name the organs of the digestive tract in the order food passes through them.',
        'Describe the four layers of the gut wall and what each does.',
        'Explain how the peritoneum and the three gut arteries organize the abdomen.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'One tube, several workshops',
          body: [
            'The digestive tract is a single muscular tube, several meters long, that runs from the lips to the anus. Food inside it is still outside the body in a strict sense: nothing counts as absorbed until it crosses the gut lining.',
            'The order is: [[anat.oral-cavity|mouth]], throat (pharynx), [[anat.esophagus|esophagus]], [[anat.stomach|stomach]], [[anat.small-intestine|small intestine]] (duodenum, jejunum, ileum), [[anat.large-intestine|colon]], then the [[anat.rectum-and-anus|rectum and anal canal]].',
            'Three organs pour their products into the tube without food ever entering them: the salivary glands, the [[anat.liver|liver]] with its [[anat.biliary-tree|gallbladder and bile ducts]], and the [[anat.pancreas|pancreas]].',
            'Ring-shaped muscles (sphincters) separate the sections and set the pace: at the top and bottom of the esophagus, at the stomach outlet (pylorus), between ileum and colon, and at the anus.',
          ],
        },
        {
          title: 'The wall has four layers',
          body: [
            'Mucosa: the inner lining. Its cells differ from region to region, which is why the stomach secretes acid, the small intestine absorbs and the colon mainly recovers water.',
            'Submucosa: connective tissue carrying blood vessels, lymph vessels and a nerve network.',
            'Muscle layer (muscularis): an inner circular and an outer lengthwise sheet of smooth muscle that mix and move the contents, with a second nerve network between them. The two networks form the [[anat.enteric-nervous-system|enteric nervous system]].',
            'Serosa: the smooth outer coat, which is part of the [[anat.peritoneum|peritoneum]].',
          ],
        },
        {
          title: 'Peritoneum, mesentery and blood supply',
          body: [
            'The peritoneum is a thin membrane that lines the abdominal cavity and wraps most of the gut. A double fold of it, the mesentery, anchors the bowel and carries its vessels and nerves.',
            'Some organs lie behind the peritoneum (retroperitoneal): most of the duodenum, the pancreas and parts of the colon. Disease there tends to cause back pain rather than pain at the front.',
            'Three branches of the aorta supply the tract ([[anat.mesenteric-circulation|mesenteric arteries]]): the celiac trunk for the stomach, liver and first part of the duodenum; the superior mesenteric artery for the rest of the small intestine and the right colon; the inferior mesenteric artery for the left colon and upper rectum.',
            'Venous blood from the gut does not return straight to the heart. It collects in the [[anat.portal-venous-system|portal vein]] and passes through the liver first.',
          ],
        },
        {
          title: 'Why the map matters',
          body: [
            'Pain from the gut itself is felt in the midline at a level set by the artery that supplies the organ: upper (epigastric) for celiac territory, around the navel for superior mesenteric territory, lower for inferior mesenteric territory. The lesson on history in the assessment course builds on this.',
            'When inflammation reaches the lining of the abdominal wall, pain becomes sharp and well localized, and the muscles over it tighten ([[find.peritonism|guarding]]).',
            'Misconception: "the stomach is the middle of the belly." The stomach lies high, under the left ribs; the area around the navel is mostly small intestine.',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the digestive system in the body atlas. Trace the tube from the mouth to the anus and name each part aloud. Then find the liver, gallbladder and pancreas and note where their ducts join the duodenum.',
      },
      checks: [
        check(`${FOUNDATIONS}.tract-mouth-to-anus`, 1, 'Digestive anatomy', 'recall', 1,
          'In which order does food pass through these parts of the digestive tract?',
          [
            'Stomach, esophagus, jejunum, duodenum, ileum, colon',
            'Esophagus, stomach, ileum, jejunum, duodenum, colon',
            'Esophagus, stomach, duodenum, jejunum, ileum, colon',
            'Esophagus, duodenum, stomach, jejunum, colon, ileum',
          ],
          2,
          'Food passes from the esophagus to the stomach and then through the three parts of the small intestine in the order duodenum, jejunum, ileum before it reaches the colon.',
          ['anat.esophagus', 'anat.stomach', 'anat.small-intestine', 'anat.large-intestine'], [OPENSTAX]),
        check(`${FOUNDATIONS}.tract-mouth-to-anus`, 2, 'Digestive anatomy', 'recall', 1,
          'Which layer of the gut wall mixes and propels the contents?',
          [
            'The muscle layer, with its circular and lengthwise sheets of smooth muscle',
            'The mucosa, by movement of its surface cells',
            'The serosa, by pulling on the mesentery',
            'The submucosa, by filling and emptying its blood vessels',
          ],
          0,
          'The two smooth muscle sheets of the muscle layer produce mixing and propulsion under control of the enteric nervous system. The mucosa secretes and absorbs; it does not move the contents along.',
          ['anat.small-intestine', 'anat.enteric-nervous-system', 'phys.gi-motility'], [OPENSTAX]),
        check(`${FOUNDATIONS}.tract-mouth-to-anus`, 3, 'Digestive anatomy', 'interpretation', 2,
          'Blood leaving the small intestine carries newly absorbed sugars and amino acids. Where does it go first?',
          [
            'Directly into the inferior vena cava and on to the heart',
            'Into the lymph vessels of the mesentery',
            'To the kidneys through the renal veins',
            'Through the portal vein to the liver',
          ],
          3,
          'Venous blood from the gut drains into the portal vein and passes through the liver before reaching the heart, so the liver can store, process or detoxify what was absorbed. Most absorbed fat is the exception: it travels in lymph.',
          ['anat.portal-venous-system', 'anat.liver', 'phys.portal-blood-flow'], [OPENSTAX]),
      ],
      summary: [
        'The tract is one tube: mouth, esophagus, stomach, small intestine, colon, rectum and anus, with the liver, biliary tree and pancreas emptying into the duodenum.',
        'Its wall has four layers: mucosa, submucosa, muscle and serosa; nerve networks in the wall form the enteric nervous system.',
        'Three arteries supply it, and its venous blood passes through the liver in the portal vein before returning to the heart.',
      ],
    },

    // 2 ─ swallowing and motility
    {
      id: `${FOUNDATIONS}.swallowing-motility-ens`,
      title: 'Swallowing, motility and the enteric nervous system',
      objectives: [
        'Describe the three phases of a swallow and how the airway is protected.',
        'Distinguish peristalsis, segmentation and the fasting "housekeeping" pattern of the gut.',
        'Explain how the enteric and autonomic nervous systems speed up or slow down the gut.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A swallow in three phases',
          body: [
            '[[phys.swallowing|Swallowing]] starts voluntarily: the tongue pushes a chewed, moistened ball of food (a bolus) to the back of the mouth.',
            'The pharyngeal phase is a reflex lasting about a second. The soft palate seals off the nose, the voice box rises and closes, breathing pauses and the upper esophageal sphincter opens.',
            'In the esophageal phase a wave of contraction carries the bolus down the [[anat.esophagus|esophagus]], and the lower esophageal sphincter relaxes to let it into the stomach.',
            'When this sequence fails, for example after a [[cond.ischemic-stroke|stroke]], the result is difficulty swallowing ([[find.dysphagia|dysphagia]]) and food or fluid entering the airway ([[cond.aspiration|aspiration]]).',
          ],
        },
        {
          title: 'Three movement patterns',
          body: [
            'Peristalsis: the circular muscle contracts behind the contents and relaxes ahead of them, so a wave pushes them forward. It works against gravity.',
            'Segmentation: alternating rings of contraction chop and mix the contents with digestive juices and press them against the absorbing surface. It dominates in the small intestine after a meal.',
            'Between meals a sweeping wave, the migrating motor complex, travels from the stomach to the end of the ileum roughly every 90 minutes and clears leftover debris and bacteria.',
            'The stomach empties liquids faster than solids, and fat in the duodenum slows emptying. The colon moves slowly, with a few strong mass movements a day, often after meals. See [[phys.gi-motility|gastrointestinal motility]].',
          ],
        },
        {
          title: 'The gut has its own nervous system',
          body: [
            'The [[anat.enteric-nervous-system|enteric nervous system]] is two nerve networks inside the gut wall: one between the muscle sheets, mainly controlling movement, and one in the submucosa, mainly controlling secretion and local blood flow.',
            'It can run reflexes such as peristalsis on its own, but the [[anat.autonomic-nervous-system|autonomic nervous system]] adjusts it. Parasympathetic input, mostly through the vagus nerve, increases movement and secretion; sympathetic input decreases them and tightens sphincters.',
            'This is why pain, shock and major illness slow the gut, and why handling the bowel at surgery, opioids and low potassium can stop it for a time ([[cond.paralytic-ileus|paralytic ileus]]).',
          ],
        },
        {
          title: 'When movement fails',
          body: [
            'A physical blockage ([[cond.bowel-obstruction|bowel obstruction]]) and a functional standstill (ileus) both cause [[find.abdominal-distension|distension]] and [[find.nausea-and-vomiting|vomiting]], but they are managed differently.',
            'Too slow in the colon gives [[find.constipation|constipation]]; too fast, or with extra secretion, gives [[find.diarrhea|diarrhea]].',
            'Misconception: "food falls down the esophagus by gravity." Peristalsis moves it; a person can swallow lying flat or upside down.',
          ],
        },
      ],
      checks: [
        check(`${FOUNDATIONS}.swallowing-motility-ens`, 1, 'Motility', 'recall', 1,
          'What protects the airway during the pharyngeal phase of a swallow?',
          [
            'The lower esophageal sphincter closes',
            'The voice box rises and closes while breathing briefly pauses',
            'The tongue blocks the esophagus',
            'The diaphragm contracts to push air out',
          ],
          1,
          'During the reflex pharyngeal phase the larynx lifts, the vocal folds close and breathing pauses, so the bolus is steered into the esophagus. The lower esophageal sphincter is at the stomach end and guards against reflux, not aspiration during a swallow.',
          ['phys.swallowing', 'find.dysphagia', 'cond.aspiration'], [OPENSTAX]),
        check(`${FOUNDATIONS}.swallowing-motility-ens`, 2, 'Motility', 'interpretation', 2,
          'A frightened patient in pain after major trauma has a quiet, slow gut. Which mechanism best explains this?',
          [
            'Increased vagal (parasympathetic) activity',
            'Loss of the enteric nervous system',
            'A rise in the hormone gastrin',
            'Increased sympathetic activity, which reduces gut movement and secretion',
          ],
          3,
          'Sympathetic activity inhibits gut motility and secretion and diverts blood flow away from the gut; parasympathetic (vagal) activity does the opposite.',
          ['anat.enteric-nervous-system', 'phys.gi-motility', 'anat.autonomic-nervous-system'], [OPENSTAX]),
        check(`${FOUNDATIONS}.swallowing-motility-ens`, 3, 'Motility', 'recall', 2,
          'Which movement pattern mainly mixes the contents of the small intestine after a meal?',
          [
            'Segmentation',
            'The migrating motor complex',
            'Mass movement',
            'Reverse peristalsis',
          ],
          0,
          'Segmentation chops and mixes the contents with enzymes and brings them into contact with the lining. The migrating motor complex is the tempting wrong answer, but it is the fasting pattern that sweeps the gut clean between meals.',
          ['phys.gi-motility', 'anat.small-intestine'], [OPENSTAX]),
      ],
      summary: [
        'A swallow has a voluntary oral phase and reflex pharyngeal and esophageal phases; closing the airway is part of the reflex.',
        'Peristalsis propels, segmentation mixes, and the migrating motor complex cleans the gut between meals.',
        'The enteric nervous system runs the gut locally; vagal input speeds it up and sympathetic input slows it down.',
      ],
    },

    // 3 ─ acid, enzymes, digestion
    {
      id: `${FOUNDATIONS}.acid-enzymes-digestion`,
      title: 'Acid, enzymes and digestion',
      objectives: [
        'Name what the main cell types of the stomach lining secrete.',
        'Explain how the stomach protects itself from its own acid and what removes that protection.',
        'Outline where carbohydrate, protein and fat are broken down and by which enzymes.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two kinds of digestion',
          body: [
            'Mechanical digestion breaks food into smaller pieces without changing it chemically: chewing, the churning of the [[anat.stomach|stomach]], and the mixing movements of the intestine.',
            'Chemical digestion uses enzymes to cut large molecules into units small enough to absorb: starch into sugars, protein into amino acids and short peptides, fat into fatty acids and monoglycerides.',
            'It begins in the mouth, where saliva moistens food and salivary amylase starts on starch ([[anat.oral-cavity|mouth, teeth and salivary glands]]).',
          ],
        },
        {
          title: 'What the stomach secretes',
          body: [
            'Parietal cells secrete hydrochloric acid and intrinsic factor, a protein needed later to absorb vitamin B12 ([[phys.b12-and-folate-metabolism|B12 and folate metabolism]]).',
            'Chief cells secrete pepsinogen, an inactive enzyme that acid converts to pepsin, which begins protein digestion.',
            'Surface cells secrete mucus and bicarbonate. G cells in the lower stomach release the hormone gastrin, which increases acid output.',
            'Acid secretion is switched on by the vagus nerve, gastrin and histamine, and it is the target of [[drug.proton-pump-inhibitors|proton pump inhibitors]] and [[drug.h2-receptor-antagonists|H2-receptor antagonists]]. See [[phys.gastric-secretion|gastric acid and secretion]].',
          ],
        },
        {
          title: 'Why the stomach does not digest itself',
          body: [
            'A layer of mucus holding bicarbonate keeps the cell surface near neutral while the stomach contents are strongly acidic. Tight joins between cells, good blood flow and fast cell renewal add to the barrier.',
            'Prostaglandins made in the lining maintain mucus, bicarbonate and blood flow. [[drug.nsaids|Non-steroidal anti-inflammatory drugs]] reduce prostaglandins, which is one way they cause ulcers.',
            'The bacterium Helicobacter pylori lives in the mucus layer and inflames the lining. It and non-steroidal anti-inflammatory drugs are the two main causes of [[cond.peptic-ulcer-disease|peptic ulcer disease]].',
            'The esophagus lacks this barrier, so acid escaping upward causes heartburn ([[cond.gerd|gastroesophageal reflux disease]]).',
          ],
        },
        {
          title: 'Finishing the job in the small intestine',
          body: [
            'The stomach releases its contents a little at a time into the duodenum, where they meet pancreatic juice and bile.',
            'Bicarbonate from the [[anat.pancreas|pancreas]] neutralizes the acid; pancreatic enzymes only work near neutral pH ([[phys.pancreatic-exocrine-function|pancreatic enzymes and bicarbonate]]).',
            'Pancreatic amylase, proteases such as trypsin, and lipase do most chemical digestion. Bile salts break fat into fine droplets so lipase can reach it.',
            'Enzymes fixed to the surface of the intestinal lining (the brush border) make the final cuts, for example lactase splitting milk sugar. See [[phys.digestion-and-absorption|digestion and absorption of nutrients]].',
          ],
        },
      ],
      checks: [
        check(`${FOUNDATIONS}.acid-enzymes-digestion`, 1, 'Secretion and digestion', 'recall', 1,
          'Which stomach cell secretes both hydrochloric acid and intrinsic factor?',
          ['Chief cell', 'G cell', 'Parietal cell', 'Surface mucous cell'],
          2,
          'Parietal cells make acid and intrinsic factor. Chief cells make pepsinogen, G cells make gastrin and surface cells make protective mucus and bicarbonate.',
          ['anat.stomach', 'phys.gastric-secretion'], [OPENSTAX]),
        check(`${FOUNDATIONS}.acid-enzymes-digestion`, 2, 'Secretion and digestion', 'interpretation', 2,
          'Why can regular use of a non-steroidal anti-inflammatory drug lead to a stomach ulcer?',
          [
            'It increases the number of parietal cells',
            'It reduces prostaglandins, which maintain the mucus, bicarbonate and blood flow that protect the lining',
            'It blocks the pylorus so acid cannot leave the stomach',
            'It converts pepsinogen directly into pepsin',
          ],
          1,
          'Prostaglandins sustain the mucus and bicarbonate barrier and mucosal blood flow. Reducing them leaves the lining exposed to acid and pepsin.',
          ['drug.nsaids', 'cond.peptic-ulcer-disease', 'phys.gastric-secretion'], [OPENSTAX]),
        check(`${FOUNDATIONS}.acid-enzymes-digestion`, 3, 'Secretion and digestion', 'interpretation', 2,
          'Acidic stomach contents enter the duodenum. What allows the pancreatic enzymes to work there?',
          [
            'Pepsin continues to work and activates them',
            'The duodenal lining absorbs the acid',
            'Bile salts neutralize the acid',
            'Bicarbonate-rich pancreatic juice neutralizes the acid',
          ],
          3,
          'Pancreatic duct cells secrete bicarbonate, which raises the pH to the near-neutral range pancreatic enzymes need. Bile salts emulsify fat; they are not the main buffer.',
          ['phys.pancreatic-exocrine-function', 'anat.pancreas', 'phys.digestion-and-absorption'], [OPENSTAX]),
      ],
      summary: [
        'Parietal cells make acid and intrinsic factor, chief cells make pepsinogen, and surface cells make the mucus and bicarbonate barrier.',
        'Prostaglandins maintain that barrier; Helicobacter pylori and non-steroidal anti-inflammatory drugs damage it.',
        'Most chemical digestion happens in the small intestine, using pancreatic enzymes, bile salts and brush-border enzymes at near-neutral pH.',
      ],
    },

    // 4 ─ absorption
    {
      id: `${FOUNDATIONS}.absorbing-nutrients-water`,
      title: 'Absorbing nutrients, water and electrolytes',
      objectives: [
        'Explain how folds, villi and microvilli give the small intestine its large absorbing surface.',
        'State where iron, vitamin B12 and bile salts are absorbed.',
        'Describe how the gut handles several liters of fluid a day and why oral rehydration solution works.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A very large surface',
          body: [
            'The lining of the [[anat.small-intestine|small intestine]] is folded three times over: circular folds, finger-like villi on the folds, and microvilli (the brush border) on each cell. Together they multiply the absorbing area many times.',
            'Each villus contains a net of capillaries and a central lymph vessel (a lacteal).',
            'Diseases that flatten the villi, such as [[cond.celiac-disease|celiac disease]], or surgery that removes a long length of bowel reduce this surface and cause malabsorption.',
          ],
        },
        {
          title: 'Sugars, amino acids and fats take different routes',
          body: [
            'Glucose and amino acids enter the lining cells together with sodium, using carrier proteins, then pass into the capillaries and travel in the [[anat.portal-venous-system|portal vein]] to the liver.',
            'Fat products gather with bile salts into tiny clusters (micelles) that ferry them to the cell surface. Inside the cell they are rebuilt into fat, packaged as chylomicrons and released into the lacteals, reaching the blood through the lymph.',
            'When fat is not absorbed, stools become pale, bulky, greasy and hard to flush (steatorrhea). The fat-soluble vitamins A, D, E and K are lost with it.',
          ],
        },
        {
          title: 'Some things are absorbed in one place only',
          body: [
            'Iron is taken up mainly in the duodenum and upper jejunum ([[phys.iron-metabolism|iron metabolism]]).',
            'Vitamin B12 bound to intrinsic factor, and bile salts, are absorbed in the last part of the ileum.',
            'So disease or removal of the terminal ileum, as can happen in Crohn disease ([[cond.inflammatory-bowel-disease|inflammatory bowel disease]]), can cause B12 deficiency ([[cond.megaloblastic-anemia|megaloblastic anemia]]) and diarrhea from bile salts reaching the colon.',
          ],
        },
        {
          title: 'Water follows salt',
          body: [
            'About 9 liters of fluid enter the gut each day: roughly 2 liters drunk and the rest secreted as saliva, gastric juice, bile, pancreatic juice and intestinal fluid. The small intestine reabsorbs most of it, the [[anat.large-intestine|colon]] most of the remainder, and only about 100 to 200 mL leaves in stool.',
            'Water is not pumped. The gut moves sodium and other solutes, and water follows by osmosis ([[phys.intestinal-fluid-transport|intestinal fluid and electrolyte transport]]).',
            'Because so much fluid passes through, [[find.diarrhea|diarrhea]] and vomiting can quickly deplete water, sodium, potassium and bicarbonate ([[cond.hypokalemia|low potassium]] is common).',
            'The carrier that absorbs sodium together with glucose usually keeps working during infectious diarrhea. [[drug.oral-rehydration-solution|Oral rehydration solution]] uses it: the right mix of glucose and sodium pulls water back into the body.',
          ],
        },
      ],
      checks: [
        check(`${FOUNDATIONS}.absorbing-nutrients-water`, 1, 'Absorption', 'recall', 1,
          'Where is vitamin B12, bound to intrinsic factor, absorbed?',
          ['Stomach', 'Terminal ileum', 'Duodenum', 'Colon'],
          1,
          'Intrinsic factor is made in the stomach, but the B12-intrinsic factor complex is absorbed in the terminal ileum. Iron is the nutrient absorbed mainly in the duodenum.',
          ['anat.small-intestine', 'phys.digestion-and-absorption', 'phys.b12-and-folate-metabolism'], [OPENSTAX]),
        check(`${FOUNDATIONS}.absorbing-nutrients-water`, 2, 'Absorption', 'interpretation', 2,
          'Why does oral rehydration solution contain both glucose and sodium?',
          [
            'Sodium and glucose are absorbed together by a shared carrier, and water follows them',
            'Glucose is there only to improve the taste',
            'Sodium blocks the toxin that causes the diarrhea',
            'Glucose slows gut movement so the fluid stays longer',
          ],
          0,
          'Sodium-glucose cotransport in the small intestine usually continues during infectious diarrhea; water follows the absorbed solutes by osmosis. The solution replaces losses; it does not stop the diarrhea.',
          ['drug.oral-rehydration-solution', 'phys.intestinal-fluid-transport', 'find.diarrhea'], [OPENSTAX]),
        check(`${FOUNDATIONS}.absorbing-nutrients-water`, 3, 'Absorption', 'interpretation', 2,
          'A patient has pale, bulky, greasy stools that float. Which process has most likely failed?',
          [
            'Absorption of water in the colon',
            'Absorption of glucose in the jejunum',
            'Digestion or absorption of fat',
            'Absorption of iron in the duodenum',
          ],
          2,
          'Steatorrhea means fat is reaching the stool. Causes include too little pancreatic lipase, too little bile reaching the gut, or a damaged absorbing surface.',
          ['phys.digestion-and-absorption', 'phys.pancreatic-exocrine-function', 'phys.bile-and-enterohepatic-circulation'], [OPENSTAX]),
      ],
      summary: [
        'Folds, villi and microvilli give the small intestine a very large surface; flattening or removing it causes malabsorption.',
        'Sugars and amino acids go to the liver in portal blood; fat travels in lymph. Iron is absorbed in the duodenum, B12 and bile salts in the terminal ileum.',
        'About 9 liters of fluid enter the gut daily and nearly all is reabsorbed; water follows sodium, which is why oral rehydration solution works.',
      ],
    },

    // 5 ─ liver, portal circulation, bile
    {
      id: `${FOUNDATIONS}.liver-portal-bile`,
      title: 'The liver, portal circulation and bile',
      objectives: [
        'Describe the two blood supplies of the liver and how blood flows through a lobule.',
        'List the main jobs of the liver and the test or sign that reflects each.',
        'Trace bile and bilirubin from the liver cell to the gut.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two blood supplies',
          body: [
            'The [[anat.liver|liver]] sits under the right ribs and receives blood from two sources. About three quarters comes from the [[anat.portal-venous-system|portal vein]]: nutrient-rich but low in oxygen, drained from the gut, pancreas and spleen. The rest is oxygen-rich blood from the hepatic artery.',
            'The two streams mix in wide, leaky capillaries (sinusoids) that run between plates of liver cells (hepatocytes), then drain through the hepatic veins into the inferior vena cava ([[phys.portal-blood-flow|hepatic and portal blood flow]]).',
            'Scarring of the liver raises resistance to this flow. Pressure in the portal vein rises ([[cond.portal-hypertension|portal hypertension]]), and blood finds bypass routes such as swollen veins in the esophagus ([[cond.variceal-bleeding|varices]]).',
          ],
        },
        {
          title: 'What the liver does',
          body: [
            'Fuel handling: it stores glucose as glycogen after meals and releases glucose, or makes new glucose, during fasting ([[phys.liver-metabolism|liver metabolic and synthetic functions]]).',
            'Manufacture: it makes albumin, the main blood protein, and most clotting factors. A low [[lab.albumin|albumin]] and a prolonged [[lab.pt-inr|prothrombin time]] can therefore signal a failing liver.',
            'Clearance: it converts ammonia from protein breakdown into urea, and alters drugs and hormones so they can be excreted. A medicine swallowed may be largely removed on its first pass through the liver ([[phys.hepatic-drug-metabolism|first-pass effect]]).',
            'Excretion: it makes bile.',
          ],
        },
        {
          title: 'Bile',
          body: [
            'Bile contains bile salts, cholesterol, phospholipids, bilirubin, water and electrolytes. It flows from liver cells through the bile ducts to the duodenum ([[anat.biliary-tree|gallbladder and biliary tree]]).',
            'Between meals the gallbladder stores and concentrates it. Fat in the duodenum releases the hormone cholecystokinin, which makes the gallbladder contract.',
            'Bile salts break fat into small droplets. Most are reabsorbed in the terminal ileum and returned to the liver in portal blood to be used again: the [[phys.bile-and-enterohepatic-circulation|enterohepatic circulation]].',
            'If cholesterol or pigment comes out of solution, stones form ([[cond.gallstones|gallstones]]).',
          ],
        },
        {
          title: 'Bilirubin and jaundice',
          body: [
            'Bilirubin is a yellow waste product from the breakdown of old red blood cells. It reaches the liver bound to albumin (unconjugated, not water-soluble).',
            'Liver cells attach it to glucuronic acid (conjugation), which makes it water-soluble, and secrete it into bile. Gut bacteria convert it to the pigments that color stool brown ([[phys.bilirubin-metabolism|bilirubin metabolism]]).',
            'A raised [[lab.bilirubin|bilirubin]] turns the eyes and skin yellow ([[find.jaundice|jaundice]]). The cause may lie before the liver (too much red cell breakdown), in it, or after it (blocked ducts).',
            'When bile cannot reach the gut, conjugated bilirubin spills into urine: the urine darkens and the stools turn pale.',
          ],
        },
      ],
      activity: {
        id: 'tool.liver-panel-interpreter',
        prompt:
          'Open the liver panel interpreter. Raise only the bilirubin and switch between conjugated and unconjugated. Then lower albumin and raise the INR. Note which liver job each change reflects.',
      },
      checks: [
        check(`${FOUNDATIONS}.liver-portal-bile`, 1, 'Liver and bile', 'recall', 1,
          'Which vessel delivers most of the blood that enters the liver?',
          ['Hepatic artery', 'Hepatic vein', 'Inferior vena cava', 'Portal vein'],
          3,
          'Roughly three quarters of liver blood flow arrives through the portal vein from the gut and spleen; the hepatic artery supplies the rest. The hepatic veins carry blood out of the liver.',
          ['anat.liver', 'anat.portal-venous-system', 'phys.portal-blood-flow'], [OPENSTAX]),
        check(`${FOUNDATIONS}.liver-portal-bile`, 2, 'Liver and bile', 'interpretation', 2,
          'Which pair of results best reflects how well the liver is manufacturing proteins?',
          [
            'Albumin and prothrombin time (INR)',
            'AST and ALT',
            'Alkaline phosphatase and GGT',
            'Lipase and glucose',
          ],
          0,
          'Albumin and most clotting factors are made by the liver, so a low albumin and a prolonged prothrombin time point to reduced synthetic function (other causes exist for each). AST and ALT signal liver cell injury, not function.',
          ['phys.liver-metabolism', 'lab.albumin', 'lab.pt-inr', 'panel.liver'], [OPENSTAX]),
        check(`${FOUNDATIONS}.liver-portal-bile`, 3, 'Liver and bile', 'interpretation', 2,
          'A stone blocks the common bile duct. Which combination is expected?',
          [
            'Pale urine and dark stools',
            'Dark urine and pale stools',
            'Normal urine and black tarry stools',
            'Red urine and normal stools',
          ],
          1,
          'Conjugated bilirubin that cannot reach the gut backs up into blood and is filtered into urine, darkening it, while stools lose their pigment and turn pale.',
          ['phys.bilirubin-metabolism', 'find.jaundice', 'anat.biliary-tree'], [OPENSTAX]),
      ],
      summary: [
        'The liver receives portal venous blood from the gut and arterial blood from the hepatic artery; scarring raises portal pressure.',
        'It handles fuel, makes albumin and clotting factors, clears ammonia and drugs, and makes bile.',
        'Bile salts aid fat digestion and are recycled; bilirubin is conjugated in the liver and excreted in bile, and a rise causes jaundice.',
      ],
    },

    // 6 ─ pancreas and gut hormones
    {
      id: `${FOUNDATIONS}.pancreas-gut-hormones`,
      title: 'The pancreas and gut hormones',
      objectives: [
        'Distinguish the exocrine and endocrine parts of the pancreas.',
        'Explain how pancreatic enzymes are kept inactive until they reach the gut, and what happens when that fails.',
        'Match gastrin, secretin, cholecystokinin and the incretins to their triggers and effects.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'One gland, two jobs',
          body: [
            'The [[anat.pancreas|pancreas]] lies across the back of the upper abdomen, behind the stomach, with its head in the curve of the duodenum. Because it is behind the peritoneum, its pain is often felt through to the back.',
            'Most of it is exocrine tissue: clusters of cells that secrete digestive juice into ducts. The main duct usually joins the common bile duct and opens into the duodenum, which is why a gallstone lodged there can inflame the pancreas.',
            'Scattered among them are the islets, endocrine cells that release [[drug.insulin|insulin]] and glucagon straight into the blood to control glucose ([[phys.insulin-action|insulin action]]).',
          ],
        },
        {
          title: 'Enzymes with a safety catch',
          body: [
            'Pancreatic juice contains enzymes for all three fuels: amylase for starch, lipase for fat, and proteases for protein ([[phys.pancreatic-exocrine-function|pancreatic enzymes and bicarbonate]]).',
            'The proteases are released as inactive precursors. An enzyme on the duodenal lining converts trypsinogen to trypsin, and trypsin then activates the others, so they switch on only inside the gut.',
            'If the enzymes become active inside the gland, the pancreas begins to digest itself and inflammation follows: [[cond.acute-pancreatitis|acute pancreatitis]]. A raised blood [[lab.lipase|lipase]] is the usual laboratory clue.',
            'Duct cells add bicarbonate-rich fluid that neutralizes stomach acid.',
          ],
        },
        {
          title: 'Hormones that coordinate a meal',
          body: [
            'Gastrin: released from the stomach when food, especially protein, arrives; it increases acid secretion.',
            'Secretin: released from the duodenum when acid arrives; it makes the pancreatic ducts secrete bicarbonate.',
            'Cholecystokinin: released from the duodenum when fat and protein arrive; it makes the gallbladder contract, stimulates pancreatic enzyme secretion and slows stomach emptying.',
            'Incretins (GLP-1 and GIP): released from the intestine when nutrients arrive; they boost insulin release after eating, and GLP-1 also slows stomach emptying and reduces appetite. See [[phys.gut-hormones|gut hormones]].',
          ],
        },
        {
          title: 'Why it matters',
          body: [
            'Long-term loss of exocrine tissue leaves too few enzymes: fat is not digested, causing greasy stools and weight loss.',
            'Loss of islet tissue causes diabetes, so pancreatic disease can disturb both digestion and blood glucose.',
            'Medicines that copy GLP-1 are used in [[cond.type-2-diabetes|type 2 diabetes]] and [[cond.obesity|obesity]]; nausea and slowed stomach emptying are predictable effects of how they work.',
          ],
        },
      ],
      checks: [
        check(`${FOUNDATIONS}.pancreas-gut-hormones`, 1, 'Pancreas and hormones', 'recall', 1,
          'Which hormone makes the gallbladder contract after a fatty meal?',
          ['Gastrin', 'Secretin', 'Cholecystokinin', 'Insulin'],
          2,
          'Fat and protein in the duodenum release cholecystokinin, which contracts the gallbladder and stimulates pancreatic enzyme secretion. Secretin mainly drives bicarbonate secretion in response to acid.',
          ['phys.gut-hormones', 'anat.biliary-tree', 'phys.bile-and-enterohepatic-circulation'], [OPENSTAX]),
        check(`${FOUNDATIONS}.pancreas-gut-hormones`, 2, 'Pancreas and hormones', 'interpretation', 2,
          'Why does the pancreas release its protein-digesting enzymes in an inactive form?',
          [
            'Inactive enzymes are absorbed faster',
            'They need bile to become soluble',
            'They are activated by stomach acid before reaching the duodenum',
            'So that they are activated only in the gut and do not digest the gland itself',
          ],
          3,
          'Trypsinogen is activated on the duodenal lining and trypsin then activates the other proteases. Activation inside the gland is a key step in acute pancreatitis.',
          ['phys.pancreatic-exocrine-function', 'anat.pancreas', 'cond.acute-pancreatitis'], [OPENSTAX]),
        check(`${FOUNDATIONS}.pancreas-gut-hormones`, 3, 'Pancreas and hormones', 'recall', 2,
          'Acid entering the duodenum triggers release of which hormone, and with what main effect?',
          [
            'Secretin, which makes the pancreatic ducts secrete bicarbonate',
            'Gastrin, which increases acid secretion',
            'Glucagon, which raises blood glucose',
            'Cholecystokinin, which relaxes the gallbladder',
          ],
          0,
          'Secretin is the response to acid in the duodenum: bicarbonate-rich pancreatic fluid neutralizes it. Cholecystokinin contracts, not relaxes, the gallbladder.',
          ['phys.gut-hormones', 'phys.pancreatic-exocrine-function'], [OPENSTAX]),
      ],
      summary: [
        'The exocrine pancreas makes enzymes and bicarbonate for the duodenum; the islets make insulin and glucagon for the blood.',
        'Proteases are activated only in the gut; activation inside the gland underlies acute pancreatitis.',
        'Gastrin raises acid, secretin brings bicarbonate, cholecystokinin brings bile and enzymes, and incretins boost insulin after meals.',
      ],
    },
  ],
};

// ─── Course 2: Assessing the abdomen ───────────────────────────────────────
const ASSESSMENT_COURSE: ModuleCourse = {
  id: ASSESSMENT,
  system: 'digestive',
  title: 'Assessing the abdomen',
  summary:
    'How to take a history of abdominal symptoms, examine the abdomen, recognize peritonitis, read what vomit, stool and liver tests are telling you, and choose the right imaging. The emphasis is on spotting the patient who is sick.',
  audience:
    'Students and clinicians of every role who assess patients. Assumes the foundations course or equivalent anatomy and physiology.',
  level: 'core',
  prerequisites: [FOUNDATIONS],
  sources: [OPENSTAX, UGIB, LGIB, ATLANTA, WSES_APPENDICITIS, TG18_CHOLECYSTITIS],
  review: 'draft',
  lessons: [
    // 1 ─ history
    {
      id: `${ASSESSMENT}.abdominal-history`,
      title: 'Taking an abdominal history',
      objectives: [
        'Take a structured history of abdominal pain and its associated symptoms.',
        'Distinguish visceral, parietal and referred pain and say what each suggests.',
        'Recognize history features that call for urgent escalation, and causes of abdominal pain outside the abdomen.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Three kinds of pain',
          body: [
            'Visceral pain comes from the organ itself, when it is stretched, inflamed or short of blood. It is dull, hard to point to and felt in the midline: upper for stomach, duodenum, liver, biliary tree and pancreas; around the navel for small intestine, appendix and right colon; lower for left colon and rectum.',
            'Parietal pain starts when the lining of the abdominal wall is irritated. It is sharp, well localized and worse with movement or coughing ([[find.peritonism|peritonism]]).',
            'Referred pain is felt away from its source because the nerves share a spinal level: shoulder-tip pain from irritation under the diaphragm, back pain from the pancreas or aorta.',
            'The classic story of [[cond.appendicitis|appendicitis]] shows the sequence: vague pain around the navel (visceral) that moves to the right lower abdomen and sharpens (parietal). See [[find.abdominal-pain|abdominal pain]].',
          ],
        },
        {
          title: 'Questions that sort the causes',
          body: [
            'Site, and whether it has moved. Onset: sudden (seconds) suggests perforation, a blocked or burst vessel or a twisted organ; gradual suggests inflammation.',
            'Character: colicky pain that comes in waves suggests a blocked tube (bowel, bile duct, ureter); constant pain suggests inflammation or ischemia.',
            'Radiation, what makes it better or worse (food, movement, position, opening the bowels), severity, and time course.',
            'Associated symptoms: [[find.nausea-and-vomiting|vomiting]] and what it looks like, last bowel movement and passing of gas, [[find.diarrhea|diarrhea]], blood ([[find.hematemesis|vomited]], [[find.melena|black stool]], [[find.hematochezia|red blood from the rectum]]), [[find.jaundice|jaundice]], dark urine, fever, weight loss, urinary and gynecological symptoms.',
          ],
        },
        {
          title: 'Background that changes the list',
          body: [
            'Previous abdominal surgery (adhesions are a leading cause of small [[cond.bowel-obstruction|bowel obstruction]]), known ulcers, gallstones, liver disease or [[cond.inflammatory-bowel-disease|inflammatory bowel disease]].',
            'Medicines: [[drug.nsaids|non-steroidal anti-inflammatory drugs]], anticoagulants, steroids, opioids, recent antibiotics. Alcohol intake, asked without judgment.',
            'Anyone who could be pregnant needs a pregnancy test ([[lab.hcg|hCG]]): [[cond.ectopic-pregnancy|ectopic pregnancy]] must not be missed.',
            'Older adults, people on steroids or immunosuppressants and people with diabetes can have serious disease with mild symptoms.',
          ],
        },
        {
          title: 'Red flags and pain that is not abdominal',
          body: [
            'Escalate urgently for: sudden severe pain, pain out of proportion to the examination (think [[cond.mesenteric-ischemia|mesenteric ischemia]]), fainting, signs of shock, a rigid abdomen, vomiting blood or passing black stool, or fever with jaundice.',
            'Upper abdominal pain can come from the heart, classically an [[inferior-stemi|inferior myocardial infarction]], or from the base of the lung.',
            'Vomiting and abdominal pain can be the presentation of [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]]. Check a glucose.',
            'Misconception: "severe pain means severe disease and mild pain means minor disease." Severity is a poor guide on its own, especially in older or immunosuppressed patients.',
          ],
        },
      ],
      activity: {
        id: 'tool.abdominal-pain-map',
        prompt:
          'Open the abdominal pain map. Tap the epigastric, right upper, right lower and left lower regions in turn and read the organs and causes listed. For each, note one referred-pain site and one cause outside the abdomen.',
      },
      checks: [
        check(`${ASSESSMENT}.abdominal-history`, 1, 'History and examination', 'interpretation', 1,
          'A patient describes pain that began as a dull ache around the navel and, over 12 hours, moved to the right lower abdomen and became sharp. What explains the change?',
          [
            'The pain has become referred to the shoulder',
            'The inflamed organ now irritates the lining of the abdominal wall, so visceral pain has become parietal pain',
            'The bowel has become obstructed',
            'The first pain was imagined and the second is real',
          ],
          1,
          'Early visceral pain from a midgut organ is felt around the navel. When inflammation reaches the parietal peritoneum the pain localizes over the organ and sharpens, the classic sequence in appendicitis.',
          ['find.abdominal-pain', 'cond.appendicitis', 'find.peritonism'], [OPENSTAX, WSES_APPENDICITIS]),
        check(`${ASSESSMENT}.abdominal-history`, 2, 'History and examination', 'safety', 2,
          'A 26-year-old woman has lower abdominal pain and feels faint. Which test should not be omitted?',
          [
            'Lipase',
            'Stool culture',
            'Liver panel',
            'Pregnancy test',
          ],
          3,
          'Ectopic pregnancy can cause life-threatening bleeding and must be considered in anyone who could be pregnant with abdominal pain, whatever the stated contraception or cycle history.',
          ['cond.ectopic-pregnancy', 'lab.hcg', 'find.abdominal-pain'], [OPENSTAX]),
        check(`${ASSESSMENT}.abdominal-history`, 3, 'History and examination', 'safety', 2,
          'A 68-year-old with diabetes has upper abdominal discomfort, nausea and sweating. The abdomen is soft and not tender. What should be done early?',
          [
            'Record a 12-lead ECG, because a heart attack can present as upper abdominal pain',
            'Reassure and discharge, since the abdomen is soft',
            'Arrange a colonoscopy',
            'Give a laxative and review the next day',
          ],
          0,
          'An inferior myocardial infarction can present with epigastric discomfort, nausea and sweating, and people with diabetes often have atypical symptoms. A soft abdomen does not exclude a serious cause.',
          ['inferior-stemi', 'find.abdominal-pain', 'tool.abdominal-pain-map'], [OPENSTAX]),
      ],
      summary: [
        'Visceral pain is dull and midline, parietal pain is sharp and localized, referred pain is felt away from the source.',
        'Ask about site, onset, character, radiation, modifying factors, associated symptoms, surgery, medicines, alcohol and possible pregnancy.',
        'Sudden severe pain, pain out of proportion, shock, rigidity and bleeding need urgent escalation; always consider causes outside the abdomen.',
      ],
    },

    // 2 ─ examination
    {
      id: `${ASSESSMENT}.inspection-auscultation-percussion-palpation`,
      title: 'Inspection, auscultation, percussion and palpation',
      objectives: [
        'Carry out the four parts of the abdominal examination in a sensible order.',
        'Interpret common findings: distension, tympany, shifting dullness, tenderness and masses.',
        'State the limits of the examination, including what bowel sounds can and cannot tell you.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Before you touch',
          body: [
            'Start with the whole patient: color, sweating, distress, and the vital signs. A patient lying very still suggests peritonitis; one who cannot keep still suggests colic.',
            'Explain what you will do, gain consent, offer a chaperone, and position the patient flat with arms by the sides and the abdomen exposed while keeping dignity. See [[proc.abdominal-examination|abdominal examination]].',
            'Inspect for scars (previous surgery), [[find.abdominal-distension|distension]], visible bulges at the groin and old scars (hernias, see [[anat.abdominal-wall|abdominal wall and inguinal canal]]), bruising, stomas and [[find.jaundice|jaundice]].',
          ],
        },
        {
          title: 'Listen, then tap',
          body: [
            'Many curricula teach listening before palpation so that handling does not alter the sounds; follow local teaching.',
            'Bowel sounds have limited reliability. High-pitched, tinkling sounds with distension can support obstruction, and a silent abdomen can accompany ileus or peritonitis, but neither finding confirms or excludes anything on its own.',
            'Percussion: a drum-like note (tympany) means gas; a dull note means fluid or a solid organ or mass. Dullness in the flanks that moves when the patient rolls (shifting dullness) suggests free fluid ([[find.ascites|ascites]]).',
            'Pain on gentle percussion is a kind way to detect peritoneal irritation.',
          ],
        },
        {
          title: 'Palpation',
          body: [
            'Ask where it hurts and begin furthest from that point. Watch the face, not your hand.',
            'Palpate lightly in every region first for tenderness and guarding, then more deeply for masses and organ edges, including the liver edge below the right ribs ([[find.hepatomegaly|hepatomegaly]]) and a pulsatile, expansile mass in the midline.',
            'Check the hernia sites at the groin: a tender lump that will not reduce in a vomiting patient suggests a trapped hernia causing obstruction.',
            'A [[proc.digital-rectal-examination|digital rectal examination]] is added when it will change management, for example to look for blood or [[find.melena|melena]].',
          ],
        },
        {
          title: 'Putting it in context',
          body: [
            'Record findings by region or quadrant so the next examiner can compare. Repeating the examination over time is one of its most useful features.',
            'Giving pain relief does not hide the diagnosis and should not be withheld while waiting for an examination.',
            'A reassuring examination does not rule out serious disease when the history or vital signs are worrying, particularly in older, pregnant or immunosuppressed patients.',
          ],
        },
      ],
      activity: {
        id: 'proc.abdominal-examination',
        prompt:
          'Read the abdominal examination page, then talk through the examination aloud from introduction to documentation. Check that you named what you were looking for at each step.',
      },
      checks: [
        check(`${ASSESSMENT}.inspection-auscultation-percussion-palpation`, 1, 'History and examination', 'decision', 1,
          'A patient points to the right lower abdomen as the painful area. Where should palpation begin?',
          [
            'Directly over the painful area, to confirm it quickly',
            'Deeply in the midline',
            'In the area furthest from the pain, lightly, moving toward it last',
            'Palpation should be omitted',
          ],
          2,
          'Starting away from the pain keeps the patient relaxed, so guarding elsewhere is not provoked and the tender area can be assessed last and gently.',
          ['proc.abdominal-examination', 'find.abdominal-pain'], [OPENSTAX]),
        check(`${ASSESSMENT}.inspection-auscultation-percussion-palpation`, 2, 'History and examination', 'interpretation', 2,
          'The abdomen is distended. Percussion is dull in both flanks, and the dull area moves when the patient rolls onto one side. What does this suggest?',
          [
            'Free fluid in the abdomen (ascites)',
            'Gas-filled loops of bowel',
            'A full bladder',
            'An enlarged spleen',
          ],
          0,
          'Free fluid settles to the lowest part of the abdomen, so the dull note shifts with position. Gas gives a drum-like note rather than dullness.',
          ['find.ascites', 'find.abdominal-distension', 'proc.abdominal-examination'], [OPENSTAX]),
        check(`${ASSESSMENT}.inspection-auscultation-percussion-palpation`, 3, 'History and examination', 'interpretation', 2,
          'Which statement about bowel sounds is most accurate?',
          [
            'Normal bowel sounds exclude bowel obstruction',
            'Absent bowel sounds always mean perforation',
            'Bowel sounds are the most reliable sign in the abdominal examination',
            'They add a little supporting information but cannot confirm or exclude serious disease by themselves',
          ],
          3,
          'Bowel sounds vary between examiners and over time. They are interpreted with the history, the rest of the examination and the vital signs, never alone.',
          ['proc.abdominal-examination', 'cond.bowel-obstruction', 'cond.paralytic-ileus'], [OPENSTAX]),
      ],
      summary: [
        'Look at the patient and the vital signs first; then inspect, listen, percuss and palpate, starting away from the pain.',
        'Tympany means gas, dullness means fluid or solid; shifting dullness suggests ascites; always check hernia sites.',
        'The examination is repeated and read alongside the history; a soft abdomen does not exclude serious disease.',
      ],
    },

    // 3 ─ peritonitis
    {
      id: `${ASSESSMENT}.recognising-peritonitis`,
      title: 'Recognising peritonitis',
      objectives: [
        'Explain why inflammation of the peritoneum produces guarding, rigidity and pain on movement.',
        'Elicit the signs of peritonism gently and distinguish localized from generalized peritonitis.',
        'State the first actions and who must be called when peritonitis is suspected.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'What is happening',
          body: [
            'The [[anat.peritoneum|peritoneum]] lining the abdominal wall has the same kind of nerve supply as the skin over it, so irritation there is felt sharply and precisely.',
            'Irritants are bacteria and gut contents (a burst appendix or ulcer, see [[cond.gi-perforation|perforation and peritonitis]]), blood, bile, or pancreatic enzymes.',
            'An inflamed peritoneum leaks fluid into the abdomen, the gut slows or stops, and bacteria and toxins reach the blood. Patients can become dry, shocked and septic within hours ([[cond.sepsis|sepsis]]).',
          ],
        },
        {
          title: 'The signs',
          body: [
            'The patient lies still, often with knees drawn up, and breathes shallowly. Coughing, moving or a bump in the road hurts.',
            'Guarding: the abdominal muscles tighten when you press. Voluntary guarding eases with distraction; involuntary guarding does not.',
            'Rigidity: the muscles stay board-hard without being touched. This suggests generalized peritonitis.',
            'Rebound tenderness: pain when pressure is released. Percussion tenderness or asking the patient to cough gives the same information with less distress. See [[find.peritonism|guarding, rigidity and rebound tenderness]].',
          ],
        },
        {
          title: 'Localized or generalized',
          body: [
            'Localized signs point to the inflamed organ beneath: right lower abdomen in [[cond.appendicitis|appendicitis]], left lower in [[cond.diverticulitis|diverticulitis]], right upper in [[cond.acute-cholecystitis|acute cholecystitis]].',
            'Generalized signs with sudden onset suggest a perforation spilling contents through the whole cavity.',
            'Signs can be faint in older adults, in people taking steroids or other immunosuppressants, in late pregnancy and after strong sedation. In people with cirrhosis and ascites, infected fluid ([[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]]) often causes little tenderness.',
          ],
        },
        {
          title: 'What to do first',
          body: [
            'Treat it as a surgical emergency: call senior and surgical help early, and assess airway, breathing and circulation.',
            'Typical early care, by local protocol: nothing by mouth, intravenous access and [[proc.intravenous-fluid-therapy|fluids]], pain relief, blood tests including [[lab.lactate|lactate]], and early antibiotics when infection is likely.',
            'Imaging, usually [[proc.abdominal-ct|CT]], is arranged when it will not delay an operation that is clearly needed; definitive treatment is often surgical ([[proc.laparotomy|laparoscopy or laparotomy]]).',
            'Prehospital: recognize, give analgesia within scope, do not give food or drink, and transport without delay.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.recognising-peritonitis`, 1, 'Peritonitis', 'interpretation', 1,
          'Which picture is most typical of generalized peritonitis?',
          [
            'A restless patient rolling around with pain that comes in waves',
            'A patient lying still with a rigid abdomen who winces when the bed is bumped',
            'A comfortable patient with painless distension',
            'A patient whose pain eases completely after vomiting',
          ],
          1,
          'Movement shifts the inflamed peritoneum, so patients keep still and the abdominal muscles hold rigid. Restless, wave-like pain is the pattern of colic.',
          ['find.peritonism', 'cond.gi-perforation', 'anat.peritoneum'], [OPENSTAX]),
        check(`${ASSESSMENT}.recognising-peritonitis`, 2, 'Peritonitis', 'decision', 2,
          'You suspect peritonitis and want to test for it with the least distress. Which approach is suitable?',
          [
            'Press deeply and release suddenly several times in each quadrant',
            'Ask the patient to sit up quickly without using their arms',
            'Ask the patient to cough, or percuss lightly, and watch for localized pain',
            'Give a drink and see whether the pain worsens',
          ],
          2,
          'Cough and light percussion move the peritoneum enough to reproduce the pain and are kinder than repeated rebound testing. A patient with suspected peritonitis should not be given food or drink.',
          ['find.peritonism', 'proc.abdominal-examination'], [OPENSTAX]),
        check(`${ASSESSMENT}.recognising-peritonitis`, 3, 'Peritonitis', 'safety', 3,
          'An 82-year-old taking long-term steroids has a fast pulse, low blood pressure and mild generalized abdominal tenderness without rigidity. What is the safest interpretation?',
          [
            'Peritonitis is excluded because the abdomen is not rigid',
            'The findings point to a urinary cause only',
            'Observation at home is appropriate',
            'Serious abdominal disease remains possible because age and steroids can blunt the signs; escalate now',
          ],
          3,
          'Older adults and people on steroids may not mount guarding or fever. Abnormal vital signs with any abdominal tenderness in such a patient need urgent senior review.',
          ['find.peritonism', 'cond.gi-perforation', 'cond.sepsis'], [OPENSTAX]),
      ],
      summary: [
        'Irritation of the parietal peritoneum gives sharp, localized pain, worse on movement, with guarding and sometimes rigidity.',
        'Localized signs point to the organ beneath; generalized rigidity suggests perforation. Signs can be muted in older or immunosuppressed patients.',
        'Suspected peritonitis is an emergency: early senior and surgical help, nothing by mouth, fluids, analgesia and antibiotics by local protocol.',
      ],
    },

    // 4 ─ vomit and stool
    {
      id: `${ASSESSMENT}.vomit-and-stool`,
      title: 'Vomit and stool: what the appearance tells you',
      objectives: [
        'Interpret the appearance of vomit: food, bile, feculent material, fresh blood and coffee-ground material.',
        'Distinguish melena from hematochezia and say where each usually comes from.',
        'Explain why early vital signs and hemoglobin can mislead in bleeding.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Reading vomit',
          body: [
            'Undigested food long after eating suggests the stomach is not emptying. Green or yellow vomit contains bile, so the stomach outlet is open.',
            'Brown, foul-smelling (feculent) vomit comes from stagnant, bacteria-laden small bowel contents and suggests [[cond.bowel-obstruction|bowel obstruction]].',
            'Bright red blood ([[find.hematemesis|hematemesis]]) means active or recent bleeding above the first part of the small intestine. Dark specks like coffee grounds are blood altered by acid: the bleeding is slower or has paused.',
            'Vomiting itself is a coordinated reflex ([[phys.vomiting-reflex|nausea and the vomiting reflex]]) and has many causes outside the gut; see [[find.nausea-and-vomiting|nausea and vomiting]].',
          ],
        },
        {
          title: 'Reading blood in stool',
          body: [
            '[[find.melena|Melena]] is black, tarry, sticky stool with a distinctive smell: blood digested on its way through the gut. It usually means [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]], though it can arise from the small intestine or right colon.',
            '[[find.hematochezia|Hematochezia]] is red or maroon blood from the rectum and usually means [[cond.lower-gi-bleeding|lower gastrointestinal bleeding]].',
            'The exception matters: a very brisk upper bleed can pass through fast enough to stay red. Red rectal bleeding with shock is treated as a possible upper source.',
            'Iron tablets and bismuth turn stool black but not tarry; beetroot can redden it. Ask before concluding.',
          ],
        },
        {
          title: 'Other colors and textures',
          body: [
            'Pale, clay-colored stools with dark urine mean bile is not reaching the gut ([[find.jaundice|jaundice]] from blockage).',
            'Pale, greasy, floating stools mean fat is not being absorbed.',
            'Watery diarrhea points to the small intestine or to toxins; small, frequent stools with blood and mucus, urgency and cramps point to an inflamed colon ([[find.diarrhea|diarrhea]]).',
            'Where stool testing is needed, see [[lab.stool-testing|stool testing]].',
          ],
        },
        {
          title: 'How much blood, and how fast',
          body: [
            'Patient estimates of volume are unreliable. Judge by trends in pulse, blood pressure, breathing rate, skin and mental state ([[cond.hemorrhagic-shock|hemorrhagic shock]]).',
            'The first [[lab.hemoglobin|hemoglobin]] can be normal after a large acute bleed, because whole blood has been lost and dilution takes hours.',
            'Beta-blockers can prevent a fast pulse, and fit young adults compensate until late. A normal pulse does not prove a small bleed.',
            'A blood [[lab.bun|urea nitrogen]] raised out of proportion to creatinine can accompany an upper bleed, as digested blood is absorbed as protein. It is a clue, not a test.',
          ],
        },
      ],
      activity: {
        id: 'tool.gi-bleed-triage',
        prompt:
          'Open the GI bleed triage trainer and work through one patient. Before reading the debrief, state the likely source from the description of the vomit or stool, and which vital sign trend worried you most.',
      },
      checks: [
        check(`${ASSESSMENT}.vomit-and-stool`, 1, 'Bleeding', 'interpretation', 1,
          'A patient passes black, tarry, foul-smelling stool. Where is the bleeding most likely to be?',
          [
            'The upper gastrointestinal tract, such as the stomach or duodenum',
            'The anal canal',
            'The sigmoid colon',
            'The bladder',
          ],
          0,
          'Melena is blood that has been digested during transit, so the usual source is the esophagus, stomach or duodenum. Bleeding from the anal canal or sigmoid colon is typically red.',
          ['find.melena', 'cond.upper-gi-bleeding'], [UGIB]),
        check(`${ASSESSMENT}.vomit-and-stool`, 2, 'Bleeding', 'safety', 2,
          'A patient with large-volume red rectal bleeding is pale, sweaty and has a low blood pressure. Which statement is correct?',
          [
            'Red blood proves the source is the rectum, so the bleed is minor',
            'The source must be the left colon and endoscopy of the stomach is never needed',
            'A brisk upper gastrointestinal bleed can present this way and must be considered',
            'Bleeding with normal hemoglobin on the first test can be ignored',
          ],
          2,
          'Rapid transit of blood from a brisk upper source can produce red rectal bleeding, and hemodynamic instability is the clue. Guidelines for lower bleeding advise considering an upper source in unstable patients.',
          ['find.hematochezia', 'cond.lower-gi-bleeding', 'cond.upper-gi-bleeding', 'cond.hemorrhagic-shock'], [LGIB]),
        check(`${ASSESSMENT}.vomit-and-stool`, 3, 'Bleeding', 'interpretation', 2,
          'Thirty minutes after vomiting a large amount of fresh blood, a patient has a hemoglobin in the usual range. Why is this not reassuring?',
          [
            'The laboratory result is probably wrong',
            'Whole blood is lost, so the concentration falls only later, as fluid shifts in or is given',
            'Vomited blood does not come from the circulation',
            'Hemoglobin rises during bleeding',
          ],
          1,
          'Hemoglobin is a concentration. Immediately after acute loss the remaining blood has the same concentration; the fall appears over hours with dilution. Vital sign trends guide early assessment.',
          ['lab.hemoglobin', 'find.hematemesis', 'cond.hemorrhagic-shock', 'tool.gi-bleed-triage'], [UGIB]),
      ],
      summary: [
        'Bilious vomit shows an open stomach outlet, feculent vomit suggests obstruction, and red or coffee-ground vomit means upper bleeding.',
        'Melena usually means an upper source and red rectal blood a lower one, but a brisk upper bleed can be red.',
        'Judge blood loss by trends in vital signs and mental state; the first hemoglobin and a normal pulse can both mislead.',
      ],
    },

    // 5 ─ liver tests and lipase
    {
      id: `${ASSESSMENT}.liver-tests-and-lipase`,
      title: 'Reading liver tests and lipase',
      objectives: [
        'Sort a liver panel into a hepatocellular, cholestatic or mixed pattern.',
        'Separate tests of liver injury from tests of liver function.',
        'State what a raised lipase does and does not tell you.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Injury tests are not function tests',
          body: [
            'The group of tests often called "liver function tests" ([[panel.liver|liver panel]]) mostly measures leakage from damaged cells, not function.',
            'True function shows in what the liver makes and clears: [[lab.albumin|albumin]] (falls over weeks), the [[lab.pt-inr|prothrombin time or INR]] (changes within days, because clotting factors are short-lived), [[lab.bilirubin|bilirubin]] and, in the sickest patients, glucose.',
            'Reference intervals differ between laboratories, and results are read as multiples of that laboratory\'s upper limit, alongside the history. No pattern is a diagnosis by itself.',
          ],
        },
        {
          title: 'Hepatocellular pattern',
          body: [
            '[[lab.ast|AST]] and [[lab.alt|ALT]] are enzymes inside liver cells. A rise out of proportion to alkaline phosphatase points to liver cell injury.',
            'Very high values, often in the thousands, suggest acute viral hepatitis, toxic injury such as acetaminophen overdose, or loss of blood supply to the liver.',
            'In [[cond.alcohol-related-liver-disease|alcohol-related hepatitis]] the rise is usually modest, with AST higher than ALT, often about twice as high.',
            'AST also comes from muscle and red cells, so a raised AST alone is not specific to the liver.',
          ],
        },
        {
          title: 'Cholestatic pattern',
          body: [
            '[[lab.alp|Alkaline phosphatase]] rises out of proportion to AST and ALT when bile flow is reduced, whether by a blocked duct (stone, tumor) or by disease of the small ducts inside the liver.',
            'Alkaline phosphatase also comes from bone and placenta. A raised [[lab.ggt|GGT]] alongside it supports a liver or biliary origin.',
            'Raised bilirubin with this pattern is mostly conjugated: expect dark urine and pale stools. [[proc.abdominal-ultrasound|Ultrasound]] to look for widened ducts is the usual next step.',
            'An isolated rise in unconjugated bilirubin with otherwise normal tests suggests increased red cell breakdown or a harmless inherited variation in conjugation, not duct blockage ([[phys.bilirubin-metabolism|bilirubin metabolism]]).',
          ],
        },
        {
          title: 'Lipase',
          body: [
            '[[lab.lipase|Lipase]] leaks from an inflamed pancreas. [[cond.acute-pancreatitis|Acute pancreatitis]] is diagnosed when two of three are present: typical upper abdominal pain, lipase (or amylase) at least three times the upper reference limit, and characteristic imaging.',
            'The height of the lipase does not indicate severity, and repeating it daily does not track recovery. Severity is judged by organ function.',
            'Smaller rises occur in other conditions, including kidney impairment and other abdominal emergencies.',
            'With suspected pancreatitis, look at the liver panel too: a cholestatic or raised-ALT picture suggests a gallstone as the cause.',
          ],
        },
      ],
      activity: {
        id: 'tool.liver-panel-interpreter',
        prompt:
          'Open the liver panel interpreter and load each synthetic case in turn. Before reading the explanation, name the pattern and say which values decided it. Then try the quiz mode.',
      },
      checks: [
        check(`${ASSESSMENT}.liver-tests-and-lipase`, 1, 'Liver tests', 'interpretation', 2,
          'A panel shows alkaline phosphatase and GGT several times the upper limit, raised conjugated bilirubin, and only slightly raised AST and ALT. Which pattern is this?',
          ['Hepatocellular', 'Isolated hyperbilirubinemia', 'Normal variation', 'Cholestatic'],
          3,
          'A predominant rise in alkaline phosphatase, confirmed as hepatobiliary by GGT, with conjugated bilirubin indicates reduced bile flow. Imaging of the bile ducts usually follows.',
          ['lab.alp', 'lab.ggt', 'lab.bilirubin', 'tool.liver-panel-interpreter'], [OPENSTAX]),
        check(`${ASSESSMENT}.liver-tests-and-lipase`, 2, 'Liver tests', 'interpretation', 2,
          'Which result best shows that the liver\'s manufacturing function is failing in an acute illness?',
          [
            'A prolonged prothrombin time (raised INR) not explained by anticoagulants or vitamin K deficiency',
            'An ALT ten times the upper limit',
            'A raised GGT',
            'A raised alkaline phosphatase',
          ],
          0,
          'Clotting factors have short half-lives, so the prothrombin time reflects synthetic function within days. Enzyme levels show injury and can be very high with preserved function, or fall as a failing liver runs out of cells.',
          ['lab.pt-inr', 'phys.liver-metabolism', 'cond.acute-liver-failure'], [OPENSTAX]),
        check(`${ASSESSMENT}.liver-tests-and-lipase`, 3, 'Pancreas', 'interpretation', 2,
          'A patient with typical epigastric pain has a lipase five times the upper limit. On day two the lipase is higher but the patient feels better and the vital signs and urine output are normal. What is the best reading?',
          [
            'The pancreatitis is becoming severe',
            'The diagnosis is supported, but the lipase level does not measure severity; clinical course and organ function do',
            'The first result was a laboratory error',
            'A rising lipase means surgery is needed',
          ],
          1,
          'Lipase at least three times the upper limit with typical pain meets the diagnostic criteria. Severity under the revised Atlanta classification depends on organ failure and complications, not on the enzyme level.',
          ['lab.lipase', 'cond.acute-pancreatitis'], [ATLANTA]),
      ],
      summary: [
        'AST and ALT show liver cell injury; alkaline phosphatase with GGT shows reduced bile flow; albumin and INR show function.',
        'Read results as patterns against the local laboratory\'s limits and with the history, never as a diagnosis on their own.',
        'Lipase at least three times the upper limit supports acute pancreatitis but says nothing about severity.',
      ],
    },

    // 6 ─ imaging and endoscopy
    {
      id: `${ASSESSMENT}.choosing-imaging-or-endoscopy`,
      title: 'Choosing ultrasound, CT or endoscopy',
      objectives: [
        'Match common abdominal questions to the test that answers them best.',
        'Describe the strengths and limits of ultrasound, CT and endoscopy.',
        'Explain why resuscitation comes before a scan in an unstable patient.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Start with the question',
          body: [
            'A test is chosen to answer a specific question raised by the history and examination. "Scan the abdomen" is not a question; "is there a stone or a thick-walled gallbladder?" is.',
            'An unstable patient is resuscitated first. Moving a shocked patient to a scanner without support, or delaying an operation that is clearly needed, causes harm.',
            'Practice varies with local availability and expertise; the outline here is typical, not a rule.',
          ],
        },
        {
          title: 'Ultrasound',
          body: [
            '[[proc.abdominal-ultrasound|Ultrasound]] uses no radiation, can be done at the bedside and is the usual first test for the right upper abdomen: gallstones, [[cond.acute-cholecystitis|cholecystitis]] and widened bile ducts.',
            'It shows free fluid well. In trauma, the [[proc.fast-exam|FAST examination]] looks for blood around the liver, spleen, pelvis and heart.',
            'It is preferred first in pregnancy and in children. For possible pelvic causes, see [[proc.pelvic-ultrasound|pelvic ultrasound]].',
            'Limits: it depends on the operator, and gas and body size block the view. The pancreas and bowel are often poorly seen.',
          ],
        },
        {
          title: 'CT',
          body: [
            '[[proc.abdominal-ct|CT of the abdomen and pelvis]] is the most broadly useful test for an undifferentiated acute abdomen in adults.',
            'It is good for [[cond.appendicitis|appendicitis]] in adults, [[cond.diverticulitis|diverticulitis]], [[cond.bowel-obstruction|bowel obstruction]] and its cause, free gas from [[cond.gi-perforation|perforation]], and, with arterial-phase contrast, [[cond.mesenteric-ischemia|mesenteric ischemia]] and active bleeding.',
            'Costs: ionizing radiation, and intravenous contrast carries risks of allergy-type reactions and needs thought in kidney impairment. These are weighed, not treated as absolute bars, when the question is urgent.',
            'An upright chest X-ray can show free gas under the diaphragm quickly, but a normal film does not exclude perforation.',
          ],
        },
        {
          title: 'Endoscopy',
          body: [
            'Endoscopy looks at the lining directly and can take samples and treat.',
            '[[proc.upper-endoscopy|Upper endoscopy]] is the key test for [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]] after resuscitation, and allows [[proc.endoscopic-hemostasis|endoscopic hemostasis]]. It also investigates [[find.dysphagia|dysphagia]] and alarm symptoms.',
            '[[proc.colonoscopy|Colonoscopy]] investigates lower bleeding, change in bowel habit and suspected [[cond.inflammatory-bowel-disease|inflammatory bowel disease]], and is used for cancer screening.',
            '[[proc.ercp|ERCP]] reaches the bile and pancreatic ducts through the duodenum. Because it carries a risk of pancreatitis, it is now used mainly to treat, for example to remove a duct stone, not to diagnose.',
          ],
        },
      ],
      checks: [
        check(`${ASSESSMENT}.choosing-imaging-or-endoscopy`, 1, 'Imaging', 'decision', 1,
          'A stable adult has right upper abdominal pain after fatty meals, and gallstones are suspected. Which test is usually first?',
          ['CT of the abdomen with contrast', 'Abdominal ultrasound', 'ERCP', 'Colonoscopy'],
          1,
          'Ultrasound detects gallstones and signs of gallbladder inflammation well, at the bedside and without radiation. ERCP is a treatment procedure with its own risks, not a first test.',
          ['proc.abdominal-ultrasound', 'cond.gallstones', 'cond.acute-cholecystitis'], [TG18_CHOLECYSTITIS]),
        check(`${ASSESSMENT}.choosing-imaging-or-endoscopy`, 2, 'Imaging', 'safety', 2,
          'A patient with vomiting of blood has a fast pulse and falling blood pressure. What comes before endoscopy?',
          [
            'A colonoscopy to exclude a lower source',
            'Nothing; endoscopy is the first step whatever the vital signs',
            'A barium swallow',
            'Resuscitation: airway assessment, intravenous access, blood as needed and senior help',
          ],
          3,
          'Endoscopy is the definitive test and treatment for upper bleeding, but it is performed after hemodynamic resuscitation has begun; the guideline advises endoscopy within 24 hours of presentation for admitted patients.',
          ['cond.upper-gi-bleeding', 'proc.upper-endoscopy', 'cond.hemorrhagic-shock'], [UGIB]),
        check(`${ASSESSMENT}.choosing-imaging-or-endoscopy`, 3, 'Imaging', 'decision', 2,
          'A 55-year-old with previous abdominal surgery has vomiting, distension and has passed no gas for a day. Vital signs are stable. Which test best shows whether the bowel is blocked, where and why?',
          [
            'CT of the abdomen and pelvis',
            'Upper endoscopy',
            'FAST examination',
            'Ultrasound of the gallbladder',
          ],
          0,
          'CT shows the level and often the cause of obstruction and signs that the bowel wall is losing its blood supply. FAST is designed to find free fluid in trauma.',
          ['proc.abdominal-ct', 'cond.bowel-obstruction'], [OPENSTAX]),
      ],
      summary: [
        'Choose the test that answers a specific question, and resuscitate before moving an unstable patient.',
        'Ultrasound first for the gallbladder, bile ducts, free fluid, pregnancy and children; CT for most other acute abdominal questions in adults.',
        'Endoscopy sees and treats the lining: upper endoscopy for upper bleeding, colonoscopy for the colon, ERCP mainly as treatment.',
      ],
    },
  ],
};

// ─── Course 3: Common digestive conditions ─────────────────────────────────
const COMMON_COURSE: ModuleCourse = {
  id: COMMON,
  system: 'digestive',
  title: 'Common digestive conditions',
  summary:
    'The digestive conditions seen most often in clinics, wards and emergency departments: how each arises, how it presents, the approach to treatment and the warning signs that change the plan.',
  audience:
    'Students and clinicians of every role. Assumes the foundations course; the assessment course is recommended first.',
  level: 'core',
  prerequisites: [FOUNDATIONS, ASSESSMENT],
  sources: [OPENSTAX, GERD, UGIB, CDIFF, TG18_CHOLECYSTITIS, TG18_CHOLANGITIS, MASLD],
  review: 'draft',
  lessons: [
    // 1 ─ reflux and ulcers
    {
      id: `${COMMON}.reflux-and-peptic-ulcer`,
      title: 'Reflux and peptic ulcer disease',
      objectives: [
        'Explain how reflux disease and peptic ulcers arise from a failed barrier or a damaged lining.',
        'Recognize alarm features that call for endoscopy instead of a trial of treatment.',
        'Name the complications of peptic ulcers and how each presents.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Reflux: acid in the wrong place',
          body: [
            'The lower esophageal sphincter and the diaphragm normally keep stomach contents out of the [[anat.esophagus|esophagus]]. In [[cond.gerd|gastroesophageal reflux disease]] this barrier relaxes too often or is weak, and reflux causes troublesome symptoms or damage.',
            'Typical symptoms are heartburn (burning behind the breastbone, worse after meals and lying down) and regurgitation of sour fluid.',
            'Excess weight, pregnancy, a hiatus hernia, large late meals and smoking make it more likely.',
            'Long-standing reflux can inflame and narrow the esophagus and, in some people, change its lining (Barrett esophagus), which carries a raised risk of cancer.',
          ],
        },
        {
          title: 'Treating reflux, and when not to assume it',
          body: [
            'Typical symptoms without alarm features are usually managed with weight loss where relevant, avoiding late meals, raising the head of the bed and a trial of a [[drug.proton-pump-inhibitors|proton pump inhibitor]]. [[drug.h2-receptor-antagonists|H2-receptor antagonists]] are a weaker alternative.',
            'Alarm features need [[proc.upper-endoscopy|endoscopy]] instead of a trial: [[find.dysphagia|difficulty swallowing]], unintended weight loss, bleeding or [[cond.iron-deficiency-anemia|iron deficiency anemia]], and persistent vomiting.',
            'Chest pain is assumed to be cardiac until a cardiac cause has been reasonably excluded. Relief with an antacid does not rule out a heart attack.',
          ],
        },
        {
          title: 'Peptic ulcers',
          body: [
            'A [[cond.peptic-ulcer-disease|peptic ulcer]] is a break in the lining of the stomach or duodenum deep enough to pass through the mucosa.',
            'The two main causes are infection with Helicobacter pylori and [[drug.nsaids|non-steroidal anti-inflammatory drugs]], including low-dose aspirin. Both weaken the defenses described in the foundations course ([[phys.gastric-secretion|gastric acid and secretion]]).',
            'Typical symptom: gnawing or burning upper abdominal pain related to meals. Many ulcers, especially in older adults taking anti-inflammatory drugs, are silent until they bleed.',
            'Treatment is acid suppression to allow healing, testing for Helicobacter pylori and eradicating it when found, and stopping the offending drug where possible. Stomach ulcers are usually re-examined or biopsied because a cancer can look like an ulcer.',
          ],
        },
        {
          title: 'Complications of ulcers',
          body: [
            'Bleeding: the ulcer erodes into a vessel, causing [[find.hematemesis|hematemesis]] or [[find.melena|melena]]. Ulcers are a leading cause of [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]].',
            'Perforation: the ulcer breaks through the wall, with sudden severe pain and a rigid abdomen ([[cond.gi-perforation|perforation and peritonitis]]).',
            'Obstruction of the stomach outlet from swelling or scarring: fullness and vomiting of old food.',
            'Any of these is an emergency and needs urgent hospital assessment.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.reflux-and-peptic-ulcer`, 1, 'Acid disease', 'recall', 1,
          'What are the two main causes of peptic ulcers?',
          [
            'Spicy food and stress',
            'Gallstones and alcohol',
            'Helicobacter pylori infection and non-steroidal anti-inflammatory drugs',
            'Viral infection and lactose intolerance',
          ],
          2,
          'Helicobacter pylori and non-steroidal anti-inflammatory drugs (including aspirin) account for most peptic ulcers. Spicy food and everyday stress can worsen symptoms but are not established causes.',
          ['cond.peptic-ulcer-disease', 'drug.nsaids', 'phys.gastric-secretion'], [UGIB]),
        check(`${COMMON}.reflux-and-peptic-ulcer`, 2, 'Acid disease', 'decision', 2,
          'A 58-year-old has had heartburn for years. Over two months food has begun to stick on swallowing and 5 kg have been lost. What is the appropriate next step?',
          [
            'Prompt upper endoscopy',
            'A longer course of antacids',
            'Reassurance that this is typical reflux',
            'A stool test for infection',
          ],
          0,
          'Dysphagia and weight loss are alarm features that require endoscopy to look for a stricture or cancer; a medication trial is for typical symptoms without alarm features.',
          ['cond.gerd', 'find.dysphagia', 'proc.upper-endoscopy'], [GERD]),
        check(`${COMMON}.reflux-and-peptic-ulcer`, 3, 'Acid disease', 'safety', 2,
          'A person with known ulcer disease develops sudden, severe upper abdominal pain and lies motionless with a hard abdomen. What does this most suggest?',
          [
            'A flare of reflux',
            'Bleeding from the ulcer',
            'Stomach outlet obstruction',
            'Perforation of the ulcer with peritonitis',
          ],
          3,
          'Sudden onset with rigidity and pain on movement indicates perforation and generalized peritonitis, a surgical emergency. Bleeding presents with vomited blood or black stool and signs of blood loss.',
          ['cond.gi-perforation', 'cond.peptic-ulcer-disease', 'find.peritonism'], [OPENSTAX]),
      ],
      summary: [
        'Reflux disease is failure of the barrier at the lower esophagus; typical symptoms get lifestyle measures and a trial of acid suppression.',
        'Dysphagia, weight loss, bleeding, anemia and persistent vomiting need endoscopy; chest pain is cardiac until shown otherwise.',
        'Peptic ulcers come mainly from Helicobacter pylori and anti-inflammatory drugs and can bleed, perforate or obstruct.',
      ],
    },

    // 2 ─ gastroenteritis and C. difficile
    {
      id: `${COMMON}.gastroenteritis-and-c-difficile`,
      title: 'Gastroenteritis and Clostridioides difficile infection',
      objectives: [
        'Assess dehydration and choose between oral and intravenous fluid replacement.',
        'Recognize features of diarrhea that need testing or admission.',
        'Explain why Clostridioides difficile follows antibiotics and why it needs soap-and-water hand washing and isolation.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Gastroenteritis',
          body: [
            '[[cond.gastroenteritis|Gastroenteritis]] is infection of the stomach and intestine causing [[find.diarrhea|diarrhea]], often with vomiting and cramps. Most cases are viral (norovirus is a common cause in adults) and settle within days.',
            'The illness does harm mainly through loss of water and salts ([[phys.intestinal-fluid-transport|intestinal fluid and electrolyte transport]]).',
            'Signs of fluid loss: thirst, dry mouth, little dark urine, dizziness on standing, a fast pulse and, late, low blood pressure and confusion. Young children, older adults and people on diuretics are at most risk.',
          ],
        },
        {
          title: 'Replacing fluid',
          body: [
            'If the patient can drink, [[drug.oral-rehydration-solution|oral rehydration solution]] in small frequent amounts is first choice. An [[drug.antiemetics|antiemetic]] may help it stay down.',
            '[[proc.intravenous-fluid-therapy|Intravenous fluid]] is for shock, severe dehydration, reduced consciousness or persistent vomiting.',
            'Check electrolytes and kidney function in those who are unwell: [[cond.hypokalemia|low potassium]] and [[cond.acute-kidney-injury|acute kidney injury]] are the common complications.',
            'Most cases need no antibiotics. Drugs that slow the gut are generally avoided when there is fever or blood in the stool.',
          ],
        },
        {
          title: 'When it is not simple',
          body: [
            'Seek further assessment and [[lab.stool-testing|stool testing]] for: blood in the stool, high fever, severe abdominal pain, signs of dehydration that do not correct, symptoms beyond about a week, a weakened immune system, recent travel or recent antibiotics or hospital stay.',
            'Bloody diarrhea is not typical viral gastroenteritis. Think of invasive bacterial infection, [[cond.inflammatory-bowel-disease|inflammatory bowel disease]] or reduced blood flow to the colon.',
            'Prevention is [[proc.hand-hygiene|hand hygiene]], safe food handling and staying away from work, especially food handling and health care, until symptoms have settled as local policy requires.',
          ],
        },
        {
          title: 'Clostridioides difficile',
          body: [
            'Antibiotics disturb the normal bacteria of the colon. Clostridioides difficile, a spore-forming bacterium, can then multiply and release toxins that inflame the colon ([[cond.c-difficile-infection|Clostridioides difficile infection]]).',
            'Suspect it with new, frequent, unformed stools during or after antibiotics or a hospital stay. Only unformed stool is tested.',
            'Its spores survive alcohol hand rub. Care requires gloves and gown, a single room where possible, hand washing with soap and water, and cleaning with a product that kills spores ([[proc.isolation-precautions|isolation precautions]]).',
            'Treatment is to stop the triggering antibiotic where possible, replace fluid and give a specific oral antibiotic (fidaxomicin or oral vancomycin, per local protocol). Severe cases can progress to a dilated, toxic colon and need urgent surgical review.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.gastroenteritis-and-c-difficile`, 1, 'Infectious diarrhea', 'decision', 1,
          'An otherwise well adult has had watery diarrhea and vomiting for a day, is thirsty with a normal pulse and blood pressure, and can sip fluids. What is the best first treatment?',
          [
            'Intravenous antibiotics',
            'Oral rehydration solution in small frequent amounts',
            'Nothing by mouth until the diarrhea stops',
            'An urgent colonoscopy',
          ],
          1,
          'Mild dehydration in a patient who can drink is treated with oral rehydration solution, which uses sodium-glucose cotransport. Most acute gastroenteritis is viral and self-limiting, so antibiotics are not routine.',
          ['cond.gastroenteritis', 'drug.oral-rehydration-solution', 'phys.intestinal-fluid-transport'], [OPENSTAX]),
        check(`${COMMON}.gastroenteritis-and-c-difficile`, 2, 'Infectious diarrhea', 'safety', 1,
          'After caring for a patient with Clostridioides difficile infection, how should hands be cleaned?',
          [
            'Alcohol hand rub only',
            'No cleaning is needed if gloves were worn',
            'Rinse with water alone',
            'Wash with soap and water',
          ],
          3,
          'Alcohol does not kill the spores; washing with soap and water removes them physically. Gloves reduce but do not remove contamination, so hands are washed after glove removal.',
          ['cond.c-difficile-infection', 'proc.hand-hygiene', 'proc.isolation-precautions'], [CDIFF]),
        check(`${COMMON}.gastroenteritis-and-c-difficile`, 3, 'Infectious diarrhea', 'interpretation', 2,
          'A ward patient on day six of a broad-spectrum antibiotic develops frequent loose stools and lower abdominal cramps. Which response is most appropriate?',
          [
            'Suspect Clostridioides difficile: start contact precautions, send an unformed stool sample and ask for the antibiotic to be reviewed',
            'Give a drug to slow the gut and continue as before',
            'Wait a week to see whether it settles before telling anyone',
            'Test a formed stool once the diarrhea has stopped',
          ],
          0,
          'New diarrhea during antibiotic treatment in hospital should prompt testing of unformed stool, early isolation and review of the triggering antibiotic. Testing formed stool is not advised because carriage without disease is common.',
          ['cond.c-difficile-infection', 'lab.stool-testing', 'proc.isolation-precautions', 'drug.antibiotic-classes'], [CDIFF]),
      ],
      summary: [
        'Gastroenteritis is usually viral and self-limiting; the danger is fluid and electrolyte loss, treated by mouth when possible.',
        'Blood, high fever, severe pain, persistent dehydration, long duration or recent antibiotics change the assessment.',
        'Clostridioides difficile follows antibiotics; spores need soap-and-water hand washing, contact precautions and a specific oral antibiotic.',
      ],
    },

    // 3 ─ gallstones
    {
      id: `${COMMON}.gallstones-and-complications`,
      title: 'Gallstones and their complications',
      objectives: [
        'Explain how the position of a gallstone determines the illness it causes.',
        'Distinguish biliary colic, acute cholecystitis, a stone in the common bile duct, cholangitis and gallstone pancreatitis.',
        'Recognize the combination of fever, jaundice and right upper abdominal pain as an emergency.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Stones and where they lodge',
          body: [
            '[[cond.gallstones|Gallstones]] form when cholesterol or pigment comes out of solution in bile. They are common, and most never cause symptoms; stones found by chance usually need no treatment.',
            'Trouble starts when a stone blocks a duct. Which duct it blocks decides the illness ([[anat.biliary-tree|gallbladder and biliary tree]]).',
            'Risk rises with age, female sex, pregnancy, obesity and rapid weight loss.',
          ],
        },
        {
          title: 'In the gallbladder outlet',
          body: [
            'Biliary colic: a stone briefly blocks the outlet when the gallbladder contracts, often after a fatty meal. Steady pain in the right upper or upper central abdomen builds, lasts from about half an hour to a few hours, then eases. Despite the name, it does not come in waves. There is no fever.',
            '[[cond.acute-cholecystitis|Acute cholecystitis]]: the stone stays stuck and the gallbladder becomes inflamed. Pain persists beyond several hours, with fever and local tenderness; breathing in is cut short by pain when the examiner presses under the right ribs (Murphy sign).',
            '[[proc.abdominal-ultrasound|Ultrasound]] is the first test. Treatment of cholecystitis is fluids, pain relief, antibiotics by local protocol and removal of the gallbladder ([[proc.cholecystectomy|cholecystectomy]]), usually early in the same admission for patients fit for surgery.',
          ],
        },
        {
          title: 'In the common bile duct',
          body: [
            'A stone in the common bile duct blocks bile from the whole liver: [[find.jaundice|jaundice]], dark urine, pale stools and a cholestatic pattern on the [[panel.liver|liver panel]].',
            'If the stagnant bile becomes infected, the result is [[cond.acute-cholangitis|acute cholangitis]]. The classic combination is fever, jaundice and right upper abdominal pain; confusion and low blood pressure signal severe disease.',
            'Cholangitis is [[cond.sepsis|sepsis]] with a blocked drain. Antibiotics and fluids buy time, but the duct must be drained, usually by [[proc.ercp|ERCP]]; how urgently depends on severity.',
          ],
        },
        {
          title: 'At the shared opening',
          body: [
            'A stone passing through or lodging where the bile duct and pancreatic duct meet can trigger [[cond.acute-pancreatitis|acute pancreatitis]]. Gallstones and alcohol are its two leading causes.',
            'Clues to a gallstone cause are stones on ultrasound and abnormal liver tests alongside a raised [[lab.lipase|lipase]].',
            'After gallstone pancreatitis the gallbladder is usually removed to prevent another attack; timing depends on severity.',
            'Misconception: "gallstone pain always follows fatty food and is always on the right." Pain is often central and can occur at night without an obvious trigger.',
          ],
        },
      ],
      activity: {
        id: 'tool.abdominal-pain-map',
        prompt:
          'Open the abdominal pain map and tap the right upper region. Find the gallbladder conditions listed and the site where gallbladder pain can be referred. Compare with the epigastric region and the causes listed there.',
      },
      checks: [
        check(`${COMMON}.gallstones-and-complications`, 1, 'Biliary disease', 'interpretation', 2,
          'Which feature best separates acute cholecystitis from biliary colic?',
          [
            'Pain in the right upper abdomen',
            'Onset after a meal',
            'Persistent pain with fever and local tenderness under the right ribs',
            'Presence of gallstones on ultrasound',
          ],
          2,
          'Both cause right upper or epigastric pain and both show stones on ultrasound. Colic settles within hours without fever; ongoing pain with signs of local and systemic inflammation indicates cholecystitis.',
          ['cond.gallstones', 'cond.acute-cholecystitis', 'proc.abdominal-ultrasound'], [TG18_CHOLECYSTITIS]),
        check(`${COMMON}.gallstones-and-complications`, 2, 'Biliary disease', 'safety', 2,
          'A 74-year-old has fever with shaking chills, yellow eyes, right upper abdominal pain and new confusion. What is the key point of management after resuscitation and antibiotics?',
          [
            'Wait for the jaundice to settle',
            'Urgent drainage of the blocked bile duct',
            'A low-fat diet',
            'Planned gallbladder removal in several months as the only step',
          ],
          1,
          'This is acute cholangitis with signs of organ dysfunction. Infection behind an obstruction needs source control: biliary drainage, usually endoscopic, with urgency set by severity.',
          ['cond.acute-cholangitis', 'proc.ercp', 'cond.sepsis'], [TG18_CHOLANGITIS]),
        check(`${COMMON}.gallstones-and-complications`, 3, 'Biliary disease', 'decision', 1,
          'Gallstones are found by chance on a scan in a person with no symptoms. What is usually advised?',
          [
            'Explain what biliary pain feels like and when to seek help; no treatment is usually needed',
            'Urgent ERCP',
            'Long-term antibiotics',
            'Immediate removal of the gallbladder in every case',
          ],
          0,
          'Most people with gallstones never develop symptoms, so the risks of an operation usually outweigh the benefit until symptoms or complications occur. Some specific situations are exceptions decided by specialists.',
          ['cond.gallstones', 'proc.cholecystectomy'], [OPENSTAX]),
      ],
      summary: [
        'Most gallstones are silent; illness depends on where a stone lodges.',
        'Gallbladder outlet: colic (settles, no fever) or cholecystitis (persists, fever). Common bile duct: jaundice and, if infected, cholangitis. Shared opening: pancreatitis.',
        'Fever, jaundice and right upper abdominal pain mean cholangitis: resuscitate, give antibiotics and arrange drainage.',
      ],
    },

    // 4 ─ liver disease
    {
      id: `${COMMON}.viral-alcohol-steatotic-liver-disease`,
      title: 'Viral, alcohol-related and steatotic liver disease',
      objectives: [
        'Compare how hepatitis A, B, C, D and E spread and which can become chronic.',
        'Describe the stages of alcohol-related and metabolic steatotic liver disease.',
        'Explain why scarring (fibrosis), not the enzyme level, determines long-term outcome.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'One organ, a common path',
          body: [
            'Very different insults injure the [[anat.liver|liver]] in a similar way: liver cells are inflamed or killed, and repeated injury over years lays down scar tissue (fibrosis).',
            'Advanced scarring with distorted structure is [[cond.cirrhosis|cirrhosis]], which leads to [[cond.portal-hypertension|portal hypertension]], liver failure and a raised risk of liver cancer.',
            'Early disease is usually silent. Liver enzymes may be normal or only mildly raised, so the amount of fibrosis matters more than the [[lab.alt|ALT]] value.',
          ],
        },
        {
          title: 'Viral hepatitis',
          body: [
            'Hepatitis A and E spread by the fecal-oral route (contaminated food and water). They cause acute illness and, in people with normal immunity, do not usually become chronic.',
            'Hepatitis B, C and D spread through blood and body fluids: shared needles, sex, and from mother to baby. Hepatitis D only infects people who have hepatitis B.',
            'Hepatitis B and C can become chronic and cause cirrhosis and liver cancer over decades. Hepatitis C can now be cured in most people with a course of tablets; hepatitis B can be suppressed with long-term treatment.',
            'Vaccines prevent hepatitis A and B. Health care workers also rely on standard precautions and safe sharps handling. See [[cond.viral-hepatitis|viral hepatitis]].',
          ],
        },
        {
          title: 'Alcohol-related liver disease',
          body: [
            '[[cond.alcohol-related-liver-disease|Alcohol-related liver disease]] runs from fat in the liver (reversible with abstinence), through alcohol-related hepatitis, to cirrhosis. The stages overlap.',
            'Alcohol-related hepatitis presents with [[find.jaundice|jaundice]], a tender enlarged liver ([[find.hepatomegaly|hepatomegaly]]) and often fever after heavy drinking; severe cases carry a high short-term risk of death.',
            'Stopping alcohol is the treatment that most changes outcome at every stage. Ask about alcohol plainly and without blame, and remember that stopping suddenly can cause dangerous withdrawal.',
          ],
        },
        {
          title: 'Metabolic dysfunction-associated steatotic liver disease',
          body: [
            'This is fat in the liver together with at least one cardiometabolic risk factor, such as [[cond.obesity|obesity]], [[cond.type-2-diabetes|type 2 diabetes]], high blood pressure or abnormal blood fats, and without harmful alcohol intake. It was formerly called non-alcoholic fatty liver disease.',
            'It is now among the most common liver conditions. A minority develop inflammation and progressive fibrosis.',
            'Management centers on weight loss, physical activity and control of diabetes and cardiovascular risk; heart disease is a leading cause of death in this group. See [[cond.steatotic-liver-disease|steatotic liver disease]].',
            'People can have both metabolic risk and significant alcohol intake; the causes add together.',
          ],
        },
      ],
      activity: {
        id: 'tool.liver-panel-interpreter',
        prompt:
          'In the liver panel interpreter, build a hepatocellular pattern with AST about twice the ALT, then one with ALT in the thousands. Read which causes the tool lists for each and compare them with this lesson.',
      },
      checks: [
        check(`${COMMON}.viral-alcohol-steatotic-liver-disease`, 1, 'Liver disease', 'recall', 1,
          'Which hepatitis viruses are spread mainly by contaminated food and water?',
          ['B and C', 'B and D', 'C and E', 'A and E'],
          3,
          'Hepatitis A and E are fecal-oral infections. Hepatitis B, C and D are spread through blood and body fluids.',
          ['cond.viral-hepatitis'], [OPENSTAX]),
        check(`${COMMON}.viral-alcohol-steatotic-liver-disease`, 2, 'Liver disease', 'interpretation', 2,
          'A person with type 2 diabetes and obesity who drinks little alcohol has fat in the liver on ultrasound and normal liver enzymes. Which statement is correct?',
          [
            'Normal enzymes prove the liver is healthy',
            'This fits metabolic dysfunction-associated steatotic liver disease, and significant fibrosis is still possible',
            'Fat in the liver is always caused by alcohol',
            'No lifestyle advice is relevant',
          ],
          1,
          'Steatosis with a cardiometabolic risk factor defines the condition under the 2023 nomenclature. Enzymes can be normal even with fibrosis, so risk is assessed in other ways.',
          ['cond.steatotic-liver-disease', 'cond.type-2-diabetes', 'cond.obesity', 'lab.alt'], [MASLD]),
        check(`${COMMON}.viral-alcohol-steatotic-liver-disease`, 3, 'Liver disease', 'interpretation', 2,
          'What is the single most effective intervention at any stage of alcohol-related liver disease?',
          [
            'Stopping alcohol, with support and safe management of withdrawal',
            'A high-protein diet alone',
            'Regular liver enzyme tests',
            'Vaccination against hepatitis A',
          ],
          0,
          'Abstinence allows fatty change to reverse and slows or halts progression even in cirrhosis. Withdrawal after heavy use can be dangerous and needs medical supervision.',
          ['cond.alcohol-related-liver-disease', 'cond.cirrhosis'], [OPENSTAX]),
      ],
      summary: [
        'Hepatitis A and E spread by food and water and are acute; B, C and D spread by blood and body fluids, and B and C can become chronic.',
        'Alcohol-related and metabolic steatotic liver disease both begin with fat and can progress through inflammation to cirrhosis.',
        'Fibrosis determines outcome; enzymes can be normal in significant disease. Treating the cause is the core of management.',
      ],
    },

    // 5 ─ IBD and celiac
    {
      id: `${COMMON}.ibd-and-celiac-disease`,
      title: 'Inflammatory bowel disease and celiac disease',
      objectives: [
        'Contrast Crohn disease and ulcerative colitis by site, depth and complications.',
        'Recognize a severe flare of colitis that needs hospital care.',
        'Explain what celiac disease is, how it presents and why testing must happen before gluten is stopped.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two forms of inflammatory bowel disease',
          body: [
            '[[cond.inflammatory-bowel-disease|Inflammatory bowel disease]] is long-term, relapsing inflammation of the gut driven by an abnormal immune response in genetically susceptible people. It is not caused by diet or stress, and it is different from irritable bowel syndrome.',
            'Ulcerative colitis starts at the rectum and extends upward without gaps. Only the inner lining is inflamed. The main symptom is bloody diarrhea with urgency.',
            'Crohn disease can affect any part from mouth to anus, most often the end of the ileum, in patches with normal bowel between. Inflammation goes through the whole wall, so it can cause narrowings (strictures), abnormal tracks to other organs or skin (fistulas) and abscesses.',
            'Crohn disease often presents with abdominal pain, diarrhea, weight loss and tiredness; disease around the anus is a clue.',
          ],
        },
        {
          title: 'Assessing a flare',
          body: [
            'Ask about stool frequency, blood, night-time stools, pain, fever and weight. Check pulse, temperature and the abdomen.',
            'Tests include a blood count ([[find.anemia|anemia]]), [[lab.crp|C-reactive protein]], [[lab.albumin|albumin]], electrolytes and [[lab.stool-testing|stool tests]] to exclude infection, including [[cond.c-difficile-infection|Clostridioides difficile]]. [[proc.colonoscopy|Colonoscopy]] with biopsies makes the diagnosis.',
            'Many bloody stools a day with fever, a fast pulse, anemia or raised inflammatory markers indicate severe colitis: admit for intravenous treatment and joint medical and surgical care.',
            'A severely inflamed colon can dilate and perforate (toxic megacolon). Increasing distension and pain in a patient with colitis is an emergency.',
          ],
        },
        {
          title: 'Living with it',
          body: [
            'Treatment aims to settle flares and then keep the bowel healed, using anti-inflammatory and immune-modifying medicines chosen by specialists. Some patients need surgery, sometimes with a stoma ([[proc.ostomy-care|ostomy care]]).',
            'It can affect joints, skin, eyes and the bile ducts, and raises the risk of blood clots during flares.',
            'Long-standing colitis increases the risk of [[cond.colorectal-cancer|colorectal cancer]], so surveillance colonoscopy is offered.',
            'Patients on immune-suppressing medicines can become seriously ill from infection with few signs.',
          ],
        },
        {
          title: 'Celiac disease',
          body: [
            '[[cond.celiac-disease|Celiac disease]] is an immune reaction to gluten, a protein in wheat, barley and rye, in genetically susceptible people. It flattens the villi of the small intestine and reduces absorption.',
            'It may cause diarrhea, bloating and weight loss, but many adults present with [[cond.iron-deficiency-anemia|iron deficiency anemia]], tiredness, thin bones ([[cond.osteoporosis|osteoporosis]]) or an itchy blistering rash.',
            'Testing is with blood antibody tests, usually confirmed by biopsies of the duodenum. Both become falsely normal on a gluten-free diet, so the patient must still be eating gluten when tested.',
            'Treatment is a strict, lifelong gluten-free diet with dietitian support. It is not a food allergy and not the same as non-celiac gluten sensitivity.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.ibd-and-celiac-disease`, 1, 'Bowel disease', 'recall', 2,
          'Which description fits Crohn disease and not ulcerative colitis?',
          [
            'Continuous inflammation starting at the rectum',
            'Inflammation limited to the inner lining',
            'Patchy inflammation through the full thickness of the wall, which can form fistulas',
            'Disease confined to the colon',
          ],
          2,
          'Crohn disease is patchy and transmural and can occur anywhere from mouth to anus, which explains strictures and fistulas. The other three options describe ulcerative colitis.',
          ['cond.inflammatory-bowel-disease'], [OPENSTAX]),
        check(`${COMMON}.ibd-and-celiac-disease`, 2, 'Bowel disease', 'safety', 2,
          'A patient with ulcerative colitis reports ten bloody stools a day, a temperature of 38.4 °C and a pulse of 112 beats per minute. What is appropriate?',
          [
            'Increase fiber and review in a month',
            'Give a drug to slow the gut and send home',
            'Routine outpatient colonoscopy in six weeks',
            'Hospital admission for assessment and intravenous treatment',
          ],
          3,
          'Frequent bloody stools with fever and a fast pulse indicate a severe flare, with risks of dehydration, toxic dilation and perforation. Drugs that slow the gut can make dilation more likely.',
          ['cond.inflammatory-bowel-disease', 'find.diarrhea', 'find.hematochezia'], [OPENSTAX]),
        check(`${COMMON}.ibd-and-celiac-disease`, 3, 'Bowel disease', 'decision', 2,
          'A person with tiredness and iron deficiency wonders about celiac disease and plans to stop eating gluten today. What is the best advice?',
          [
            'Keep eating gluten until the blood tests, and any biopsy, have been done',
            'Stop gluten for a month and test afterward',
            'Testing is unnecessary if symptoms improve off gluten',
            'Celiac disease cannot cause iron deficiency',
          ],
          0,
          'Antibody levels and the biopsy changes recover on a gluten-free diet, so testing after stopping gluten can miss the diagnosis. Iron deficiency is a common presentation because iron is absorbed in the duodenum, where damage is greatest.',
          ['cond.celiac-disease', 'cond.iron-deficiency-anemia', 'phys.digestion-and-absorption'], [OPENSTAX]),
      ],
      summary: [
        'Ulcerative colitis is continuous, from the rectum up, and affects the lining; Crohn disease is patchy, full-thickness and can be anywhere.',
        'Frequent bloody stools with fever or a fast pulse mean a severe flare that needs admission.',
        'Celiac disease is immune damage from gluten; test before the diet starts, and treat with a lifelong gluten-free diet.',
      ],
    },

    // 6 ─ colorectal cancer
    {
      id: `${COMMON}.colorectal-cancer-and-screening`,
      title: 'Colorectal cancer and screening',
      objectives: [
        'Explain how most colorectal cancers develop from polyps and why that makes screening effective.',
        'Recognize symptoms and findings that need investigation for bowel cancer.',
        'Compare stool-based tests and colonoscopy as screening methods.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'From polyp to cancer',
          body: [
            'Most [[cond.colorectal-cancer|colorectal cancers]] start as a polyp, a small growth of the lining of the [[anat.large-intestine|colon]] or rectum. Over years, some polyps (adenomas) gather genetic changes and become cancer.',
            'This slow sequence is the opportunity: finding and removing polyps prevents cancer, and finding cancer early makes cure far more likely.',
            'Risk rises with age, a family history of bowel cancer or polyps, inherited syndromes, long-standing [[cond.inflammatory-bowel-disease|inflammatory bowel disease]], smoking, heavy alcohol use, obesity and diets high in processed meat.',
          ],
        },
        {
          title: 'How it presents',
          body: [
            'Early cancer usually causes no symptoms.',
            'Cancers of the right colon tend to bleed slowly and unseen. The first sign may be [[cond.iron-deficiency-anemia|iron deficiency anemia]], with tiredness and breathlessness.',
            'Cancers of the left colon and rectum more often cause visible blood ([[find.hematochezia|hematochezia]]), a lasting change in bowel habit, narrower stools, a feeling of incomplete emptying or, late, [[cond.bowel-obstruction|bowel obstruction]].',
            'Unexplained iron deficiency anemia in a man, or in a woman after menopause, is investigated for a bleeding source in the gut. Do not put rectal bleeding in an older adult down to hemorrhoids without examination.',
          ],
        },
        {
          title: 'Screening tests',
          body: [
            'Screening means testing people without symptoms. People with symptoms need diagnostic tests, not screening.',
            'Stool tests look for hidden blood (the fecal immunochemical test) or blood plus tumor DNA. They are done at home and repeated at set intervals; a positive result must be followed by colonoscopy.',
            '[[proc.colonoscopy|Colonoscopy]] views the whole colon and removes polyps at the same visit. It needs bowel preparation and usually sedation, and has a small risk of bleeding or perforation.',
            'Many US bodies now advise that average-risk adults begin screening at age 45; people at higher risk start earlier and are tested more often. Programs and ages differ between countries.',
          ],
        },
        {
          title: 'After a diagnosis',
          body: [
            'Diagnosis is by colonoscopy with biopsy; [[proc.abdominal-ct|CT]] and other imaging show how far the cancer has spread (stage). The liver is the most common site of distant spread because venous blood from the colon drains to it first.',
            'Treatment depends on stage and site: surgery for most, with chemotherapy or radiotherapy for some. Some operations need a temporary or permanent stoma ([[proc.ostomy-care|ostomy care]]).',
            'The blood marker CEA ([[lab.tumor-markers|tumor markers]]) is used to follow treated patients. It is not a screening or diagnostic test, because it can be normal in cancer and raised without it.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.colorectal-cancer-and-screening`, 1, 'Colorectal cancer', 'interpretation', 2,
          'A 67-year-old man has tiredness and iron deficiency anemia. He has seen no blood in his stool. What should follow?',
          [
            'Iron tablets alone and a repeat blood count in a year',
            'Investigation of the gut for a source of blood loss, including the colon',
            'A CEA blood test in place of endoscopy',
            'Reassurance, because no blood was visible',
          ],
          1,
          'Slow, hidden bleeding from a right-sided colon cancer is a classic cause of iron deficiency anemia in older adults. Treating the iron without looking for the source can delay a cancer diagnosis.',
          ['cond.colorectal-cancer', 'cond.iron-deficiency-anemia', 'proc.colonoscopy'], [OPENSTAX]),
        check(`${COMMON}.colorectal-cancer-and-screening`, 2, 'Colorectal cancer', 'decision', 1,
          'A screening stool test for hidden blood comes back positive in a person with no symptoms. What is the next step?',
          [
            'Repeat the stool test and act only if it is positive twice',
            'Wait for symptoms to appear',
            'Order a CEA blood test',
            'Colonoscopy',
          ],
          3,
          'A positive stool-based screening test is completed by colonoscopy to find and remove polyps or diagnose cancer. Repeating the stool test risks false reassurance because polyps and cancers bleed intermittently.',
          ['cond.colorectal-cancer', 'proc.colonoscopy', 'lab.stool-testing'], [OPENSTAX]),
        check(`${COMMON}.colorectal-cancer-and-screening`, 3, 'Colorectal cancer', 'recall', 2,
          'Why does screening for colorectal cancer prevent cancer as well as detect it?',
          [
            'Most cancers arise slowly from polyps that can be removed before they turn malignant',
            'Bowel preparation kills cancer cells',
            'Stool tests treat early cancer',
            'Screening changes the bacteria of the colon',
          ],
          0,
          'The adenoma-to-carcinoma sequence takes years, so removing adenomas at colonoscopy interrupts it. This is the basis of screening people without symptoms.',
          ['cond.colorectal-cancer', 'proc.colonoscopy', 'anat.large-intestine'], [OPENSTAX]),
      ],
      summary: [
        'Most colorectal cancers grow slowly from polyps; removing polyps prevents cancer.',
        'Right-sided cancers often present with iron deficiency anemia; left-sided and rectal cancers with bleeding, change in bowel habit or obstruction.',
        'Screening uses stool tests or colonoscopy in people without symptoms; a positive stool test needs colonoscopy.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [FOUNDATIONS_COURSE, ASSESSMENT_COURSE, COMMON_COURSE];

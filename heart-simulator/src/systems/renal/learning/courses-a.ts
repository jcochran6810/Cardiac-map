import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Renal courses A: "Foundations: the kidney and urinary tract" (foundation), "Assessing kidney function and
 * fluid status" (core) and "Common kidney and urinary conditions" (core).
 * The lessons teach from the canonical pages of the module and link to them for the detail.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const KDIGO_AKI = 'src.kdigo-aki-2012';
const KDIGO_CKD = 'src.kdigo-ckd-2024';
const CKD_EPI = 'src.ckd-epi-2021';
const KDIGO_GLOM = 'src.kdigo-glomerular-2021';
const KDIGO_DM = 'src.kdigo-diabetes-ckd-2022';
const KDIGO_BP = 'src.kdigo-bp-ckd-2021';
const HYPERK = 'src.hyperkalemia-kdigo-2020';
const HYPONA = 'src.hyponatremia-2014';
const ADA = 'src.ada-standards';
const UTI_IDSA = 'src.uti-idsa-2010';
const CAUTI = 'src.cauti-idsa-2009';
const STONES_MED = 'src.stones-medical-aua-2014';
const STONES_SURG = 'src.stones-surgical-aua-2016';

const FOUND = 'renal.course.foundations';
const ASSESS = 'renal.course.assessment';
const COMMON = 'renal.course.common-conditions';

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

// ─── Course 1: Foundations: the kidney and urinary tract ────────────────────
const FOUNDATIONS: ModuleCourse = {
  id: FOUND,
  system: 'renal',
  title: 'Foundations: the kidney and urinary tract',
  summary:
    'Follow blood into the kidney and urine out of the body. Learn how a million small filtering units in each kidney clean the plasma, keep water and salts steady, and how the bladder stores and releases urine.',
  audience:
    'Everyone, including general learners with no clinical background. No prior anatomy is assumed; technical terms are explained as they appear.',
  level: 'foundation',
  prerequisites: [],
  sources: [OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ gross anatomy
    {
      id: `${FOUND}.kidneys-ureters-bladder-urethra`,
      title: 'Kidneys, ureters, bladder and urethra',
      objectives: [
        'Name the parts of the urinary tract in the order urine passes through them.',
        'Describe where the kidneys lie and what the cortex, medulla and pelvis are.',
        'Explain why the kidneys receive so much blood and how that makes them vulnerable.',
        'Point to the three places where a ureter is narrowest and a stone tends to lodge.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two filters and a drain',
          body: [
            'The urinary system has two jobs that are easy to confuse. The [[anat.kidneys|kidneys]] make urine, and in doing so control the volume and chemistry of the blood. Everything below them only carries and stores it.',
            'Urine leaves each kidney through the [[anat.renal-pelvis-and-calyces|renal pelvis]], runs down a [[anat.ureters|ureter]] to the [[anat.bladder|bladder]], waits there, and leaves through the [[anat.urethra|urethra]].',
            'Clinicians split problems the same way: a failing filter (kidney disease) or a blocked or infected drain (the urinary tract). The questions asked and the tests chosen differ for each.',
          ],
        },
        {
          title: 'Where the kidneys sit',
          body: [
            'Each kidney is about the size of a fist and lies at the back of the abdomen, behind the lining of the abdominal cavity (retroperitoneal), on either side of the spine and partly under the lower ribs. The right is slightly lower because the liver sits above it.',
            'This position explains two bedside facts. Kidney pain is felt in the flank and back, not the front of the belly ([[find.flank-pain|flank pain]]). And a gentle thump over the angle between the last rib and the spine hurts when the kidney is inflamed ([[find.costovertebral-angle-tenderness|costovertebral angle tenderness]]).',
            'Cut a kidney open and you see an outer [[anat.renal-cortex-and-medulla|cortex]] and an inner medulla arranged in pyramids. The tips of the pyramids drip finished urine into cup-shaped calyces, which join to form the pelvis.',
          ],
        },
        {
          title: 'A very large blood supply',
          body: [
            'Together the kidneys weigh well under 1% of the body but receive roughly a fifth of the blood the heart pumps at rest. The [[anat.renal-blood-supply|renal arteries]] come straight off the aorta.',
            'That flow is not there to feed the kidney. It is there to be filtered. Flow this high also means that anything that lowers blood pressure or blood volume is quickly felt by the kidney, and that drugs and toxins in the blood reach it in large amounts.',
            'The medulla is the exception: it gets little of the flow yet does heavy transport work, so it lives close to the edge of its oxygen supply. This is one reason low blood flow can injure kidney tubules ([[cond.acute-tubular-necrosis|acute tubular necrosis]]).',
          ],
        },
        {
          title: 'The drain: ureters, bladder, urethra',
          body: [
            'The ureters are thin muscular tubes about 25 cm long. They do not rely on gravity: waves of contraction (peristalsis) push urine down. A stone stretching the ureter causes the severe waves of pain called renal colic ([[cond.kidney-stones|kidney stones]]).',
            'A ureter is narrowest in three places: where it leaves the renal pelvis, where it crosses the pelvic brim over the iliac vessels, and where it tunnels through the bladder wall. Stones tend to stop there. The slanting tunnel through the bladder wall also acts as a valve that stops urine flowing back up.',
            'The bladder is a bag of smooth muscle (the detrusor) that stretches as it fills. The urethra is short in women (about 4 cm) and long in men (about 20 cm), where it passes through the [[anat.prostate|prostate]]. The short female urethra is one reason bladder infection is more common in women; an enlarged prostate is a common cause of a blocked outflow in older men.',
            'Misconception: "the bladder makes urine." It only stores it. If the bladder is empty and no urine is arriving, the problem is at or above the kidneys; if the bladder is full and nothing comes out, the problem is below ([[cond.urinary-retention|urinary retention]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.body-atlas',
        prompt:
          'Open the urinary system in the body atlas. Find both kidneys from behind and note which ribs cover them. Then trace one ureter down to the bladder and name the three narrow points as you pass them.',
      },
      checks: [
        check(`${FOUND}.kidneys-ureters-bladder-urethra`, 1, 'Urinary tract anatomy', 'recall', 1,
          'In which order does urine pass through these structures after it leaves the kidney tissue?',
          [
            'Ureter, renal pelvis, urethra, bladder',
            'Renal pelvis, urethra, bladder, ureter',
            'Renal pelvis, ureter, bladder, urethra',
            'Bladder, ureter, renal pelvis, urethra',
          ],
          2,
          'Urine drips from the pyramids into the calyces and renal pelvis, runs down the ureter, is stored in the bladder and leaves through the urethra. Ureter and urethra are easy to swap: the ureter is the tube above the bladder, the urethra the one below.',
          ['anat.renal-pelvis-and-calyces', 'anat.ureters', 'anat.bladder', 'anat.urethra'], [OPENSTAX]),
        check(`${FOUND}.kidneys-ureters-bladder-urethra`, 2, 'Urinary tract anatomy', 'interpretation', 1,
          'A patient with a fever winces when the examiner gently thumps the back just below the last rib beside the spine. Which organ lies under that spot?',
          [
            'The kidney',
            'The bladder',
            'The appendix',
            'The gallbladder',
          ],
          0,
          'The kidneys lie at the back of the abdomen, partly under the lower ribs, so an inflamed kidney is tender at the costovertebral angle. The bladder is tempting because infection often starts there, but it lies low in the pelvis behind the pubic bone.',
          ['anat.kidneys', 'find.costovertebral-angle-tenderness', 'cond.pyelonephritis'], [OPENSTAX]),
        check(`${FOUND}.kidneys-ureters-bladder-urethra`, 3, 'Urinary tract anatomy', 'interpretation', 2,
          'Why are the kidneys affected early when blood pressure falls for a long time?',
          [
            'They store blood and release it when pressure falls',
            'They receive less blood than any other organ, so have no reserve',
            'Their veins collapse before the veins of other organs',
            'They depend on a very high blood flow for filtration, and the medulla works close to the limit of its oxygen supply',
          ],
          3,
          'About a fifth of resting cardiac output goes to the kidneys so that it can be filtered, and the hard-working medulla receives only a small share of it. The kidney is not short of blood in health, which is the tempting wrong idea; it is the dependence on high flow that makes it vulnerable.',
          ['anat.renal-blood-supply', 'anat.renal-cortex-and-medulla', 'cond.acute-tubular-necrosis'], [OPENSTAX]),
      ],
      summary: [
        'Kidneys make urine; the pelvis, ureters, bladder and urethra only carry and store it.',
        'The kidneys lie at the back under the lower ribs and receive about a fifth of resting cardiac output.',
        'Ureters narrow at the pelvis outlet, the pelvic brim and the bladder wall, where stones lodge.',
      ],
    },

    // 2 ─ nephron
    {
      id: `${FOUND}.nephron-segment-by-segment`,
      title: 'The nephron, segment by segment',
      objectives: [
        'Name the segments of the nephron in order and give the main job of each.',
        'Explain the general plan: filter a lot, take back almost all of it, fine-tune the rest.',
        'Match each main diuretic class to the segment where it acts.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'One unit, repeated a million times',
          body: [
            'Each kidney contains roughly a million [[anat.nephron|nephrons]]. A nephron is a filter joined to a long tube. Understand one and you understand the kidney.',
            'The plan is surprising at first: the filter lets through a huge volume of fluid, far more than could ever be lost as urine, and the tube then takes almost all of it back. Filtering first and choosing afterwards means the kidney does not need a separate pump for every waste product.',
            'Nephrons are not replaced once lost. The remaining ones work harder, which hides early damage and is one reason [[cond.chronic-kidney-disease|chronic kidney disease]] is often silent.',
          ],
        },
        {
          title: 'The filter and the bulk reabsorber',
          body: [
            'The [[anat.glomerulus|glomerulus]] is a ball of leaky capillaries inside a cup (Bowman capsule). Blood pressure pushes water and small dissolved substances through; blood cells and large proteins stay behind.',
            'The [[anat.proximal-tubule|proximal tubule]] takes back about two thirds of the filtered salt and water and, in health, essentially all of the filtered glucose and amino acids and most of the bicarbonate. It also secretes many drugs and acids into the urine.',
            'Because it does so much transport, the proximal tubule uses a great deal of oxygen and is the segment most often injured by low blood flow and by toxins.',
          ],
        },
        {
          title: 'The loop and the distal tubule',
          body: [
            'The [[anat.loop-of-henle|loop of Henle]] dips into the medulla and returns. Its thick ascending limb pumps out salt but does not let water follow. That makes the medulla salty, which later allows urine to be concentrated, and leaves the fluid in the tube dilute.',
            'The [[anat.distal-tubule|distal convoluted tubule]] reabsorbs a further small share of salt and is the main site where calcium reabsorption is adjusted.',
            'Where the tube passes its own glomerulus sits the [[anat.juxtaglomerular-apparatus|juxtaglomerular apparatus]], a sensor that samples the salt going by, adjusts the filter and releases renin ([[phys.raas|renin–angiotensin–aldosterone system]]).',
          ],
        },
        {
          title: 'The collecting duct: final decisions',
          body: [
            'By the time fluid reaches the [[anat.collecting-duct|collecting duct]], only a few percent of the filtered salt and water remain. Here hormones decide the final urine.',
            'Aldosterone makes the duct reabsorb sodium and secrete potassium. Antidiuretic hormone (ADH, also called vasopressin) opens water channels so water leaves the duct into the salty medulla ([[phys.water-balance|water balance]]). The duct also secretes acid ([[phys.renal-acid-base|renal acid excretion]]).',
            'Diuretics are named by where they act: loop diuretics such as [[furosemide]] block salt pumping in the thick ascending limb, [[drug.thiazide-diuretics|thiazides]] act in the distal convoluted tubule, and potassium-sparing drugs such as [[spironolactone]] act in the collecting duct. The further upstream the block and the larger the share of salt handled there, the stronger the effect.',
            'Misconception: "urine is whatever the filter lets through." Urine is what is left after the tubule has taken back about 99% of the filtrate and added some substances of its own.',
          ],
        },
      ],
      activity: {
        id: 'tool.nephron-transport-lab',
        prompt:
          'Open the nephron transport lab. Tap each segment from the glomerulus to the collecting duct and read what it moves. Then apply each diuretic class in turn and note which segment lights up and what happens to the amount of salt reaching the collecting duct.',
      },
      checks: [
        check(`${FOUND}.nephron-segment-by-segment`, 1, 'Nephron', 'recall', 1,
          'Which segment of the nephron reabsorbs the largest share of the filtered salt and water?',
          [
            'The collecting duct',
            'The proximal tubule',
            'The distal convoluted tubule',
            'The thin descending limb of the loop of Henle',
          ],
          1,
          'The proximal tubule takes back about two thirds of the filtered salt and water. The collecting duct is tempting because it makes the final decision, but it handles only the last few percent.',
          ['anat.proximal-tubule', 'phys.tubular-reabsorption-and-secretion'], [OPENSTAX]),
        check(`${FOUND}.nephron-segment-by-segment`, 2, 'Nephron', 'recall', 2,
          'A loop diuretic acts mainly on which part of the nephron?',
          [
            'The glomerulus, by reducing filtration',
            'The proximal tubule, by blocking glucose reabsorption',
            'The collecting duct, by blocking the action of aldosterone',
            'The thick ascending limb of the loop of Henle, by blocking salt reabsorption',
          ],
          3,
          'Loop diuretics block the salt transporter of the thick ascending limb, which handles a large share of filtered salt, so they are powerful. Blocking aldosterone in the collecting duct describes potassium-sparing diuretics, which are much weaker.',
          ['anat.loop-of-henle', 'furosemide', 'tool.nephron-transport-lab'], [OPENSTAX]),
        check(`${FOUND}.nephron-segment-by-segment`, 3, 'Nephron', 'interpretation', 2,
          'Glucose appears in the urine of a person whose blood glucose is very high. What does this tell you about the nephron?',
          [
            'The proximal tubule transporters that reabsorb glucose have been saturated by the filtered load',
            'The glomerulus has started to block glucose from being filtered',
            'The collecting duct is secreting glucose under the influence of ADH',
            'The bladder wall is leaking glucose into the urine',
          ],
          0,
          'Glucose is freely filtered and normally all reabsorbed in the proximal tubule by carriers with a maximum rate; above that load the excess stays in the urine and drags water with it. Glucose is not secreted by any segment.',
          ['anat.proximal-tubule', 'phys.tubular-reabsorption-and-secretion', 'find.polyuria'], [OPENSTAX]),
      ],
      summary: [
        'A nephron is a filter (glomerulus) plus a tube: proximal tubule, loop of Henle, distal tubule, collecting duct.',
        'Most reabsorption is upstream and automatic; hormones fine-tune sodium, potassium, water and acid in the collecting duct.',
        'Diuretic classes map to segments: loop (thick ascending limb), thiazide (distal tubule), potassium-sparing (collecting duct).',
      ],
    },

    // 3 ─ filtration
    {
      id: `${FOUND}.filtration-glomerulus-and-gfr`,
      title: 'Filtration: the glomerulus and GFR',
      objectives: [
        'Describe the three layers of the filtration barrier and what each holds back.',
        'Explain what the glomerular filtration rate (GFR) is and what drives it.',
        'Explain how the two arterioles of the glomerulus set filtration pressure, and how common drugs act on them.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'How much is filtered',
          body: [
            'The glomerular filtration rate (GFR) is the volume of fluid filtered by all the glomeruli each minute. In a healthy young adult it is roughly 100–125 mL/min, about 180 L a day ([[phys.glomerular-filtration|glomerular filtration]]).',
            'Plasma volume is only about 3 L, so the whole plasma is filtered many times a day. This is what lets the kidney clear wastes quickly and respond fast to changes in salt and water.',
            'GFR is the single best overall measure of kidney function. It cannot be measured directly at the bedside, so it is estimated from blood tests ([[lab.egfr|eGFR]]), the subject of a later lesson.',
          ],
        },
        {
          title: 'The barrier',
          body: [
            'Fluid crosses three layers in the [[anat.glomerulus|glomerulus]]: the capillary lining with its pores, a basement membrane, and specialised cells called podocytes whose interlocking feet leave narrow slits.',
            'Together they sort by size and by electrical charge. Water, salts, glucose, urea and [[lab.creatinine|creatinine]] pass freely. Red cells never pass. Albumin, the main blood protein, is mostly held back.',
            'So blood or large amounts of protein in the urine point to a damaged barrier: [[find.hematuria|hematuria]] with misshapen red cells in [[cond.glomerulonephritis|glomerulonephritis]], heavy [[find.proteinuria|proteinuria]] in [[cond.nephrotic-syndrome|nephrotic syndrome]].',
          ],
        },
        {
          title: 'Pressure in, pressure out',
          body: [
            'Filtration is driven by blood pressure inside the glomerular capillaries. It is opposed by the pressure of fluid already in the capsule and by the pull of the proteins left behind in the blood.',
            'A glomerulus is unusual: it has an arteriole going in (afferent) and another coming out (efferent). Think of a garden hose with a tap before a leaky section and a thumb on the far end. Opening the tap, or pressing harder with the thumb, raises pressure in the leaky section.',
            'The kidney uses both. When blood pressure varies across the normal range, the afferent arteriole tightens or relaxes to keep flow and GFR nearly constant ([[phys.renal-autoregulation|autoregulation]]). When flow to the kidney falls, angiotensin II tightens the efferent arteriole to hold pressure up, and prostaglandins keep the afferent arteriole open.',
          ],
        },
        {
          title: 'Why this matters with medicines',
          body: [
            'Non-steroidal anti-inflammatory drugs ([[drug.nsaids|NSAIDs]]) block prostaglandins, so the afferent arteriole narrows. ACE inhibitors and angiotensin receptor blockers remove the angiotensin II squeeze on the efferent arteriole.',
            'In a well-filled healthy person neither matters much. In someone who is dehydrated, has [[hfref|heart failure]] or [[cond.renal-artery-stenosis|renal artery stenosis]], the kidney is relying on exactly these two adjustments, and removing them can drop the GFR sharply ([[cond.prerenal-azotemia|prerenal acute kidney injury]]).',
            'The same efferent relaxation that is a risk in dehydration is a benefit over years: lower pressure inside the glomerulus slows damage in [[cond.diabetic-kidney-disease|diabetic kidney disease]] and other proteinuric disease.',
            'Misconception: "a normal blood pressure guarantees normal filtration." Autoregulation has limits, and below them, or when the arterioles cannot adjust, GFR falls even at a pressure that looks acceptable.',
          ],
        },
      ],
      checks: [
        check(`${FOUND}.filtration-glomerulus-and-gfr`, 1, 'Glomerular filtration', 'recall', 1,
          'Which of these is normally held back by the glomerular filtration barrier?',
          [
            'Glucose',
            'Urea',
            'Sodium',
            'Albumin',
          ],
          3,
          'The barrier sorts by size and charge: small solutes such as glucose, urea and sodium pass freely, while albumin is mostly retained. Glucose is tempting because it is absent from normal urine, but that is because the proximal tubule reabsorbs it after filtration.',
          ['anat.glomerulus', 'find.proteinuria'], [OPENSTAX]),
        check(`${FOUND}.filtration-glomerulus-and-gfr`, 2, 'Glomerular filtration', 'interpretation', 2,
          'Narrowing of the efferent (outgoing) arteriole alone, with nothing else changing, has which immediate effect?',
          [
            'Pressure in the glomerular capillaries falls and GFR falls',
            'Pressure in the glomerular capillaries rises, which supports GFR',
            'No effect, because only the afferent arteriole influences filtration',
            'Red cells are forced through the barrier into the urine',
          ],
          1,
          'Resistance beyond the capillaries backs pressure up into them, like a thumb on the end of a hose, so filtration pressure rises. This is how angiotensin II protects GFR when kidney blood flow falls.',
          ['phys.glomerular-filtration', 'phys.renal-autoregulation', 'phys.raas'], [OPENSTAX]),
        check(`${FOUND}.filtration-glomerulus-and-gfr`, 3, 'Glomerular filtration', 'safety', 2,
          'An older adult with vomiting and diarrhea for three days takes an ACE inhibitor and has been using an NSAID for back pain. Why is this combination a particular risk to the kidneys now?',
          [
            'Both drugs are directly poisonous to the collecting duct',
            'Together they raise blood pressure inside the glomerulus and tear the barrier',
            'With low circulating volume the kidney depends on prostaglandins to keep the afferent arteriole open and on angiotensin II to tighten the efferent arteriole; the drugs remove both',
            'They cause stones to form in the ureters',
          ],
          2,
          'In volume depletion GFR is held up by afferent dilation (prostaglandins) and efferent constriction (angiotensin II); an NSAID blocks the first and an ACE inhibitor the second, so GFR can fall sharply. The injury is hemodynamic rather than a direct toxic effect on the tubule.',
          ['cond.prerenal-azotemia', 'drug.nsaids', 'phys.renal-autoregulation', 'find.hypovolemia'], [OPENSTAX, KDIGO_AKI]),
      ],
      summary: [
        'GFR is the volume filtered per minute, roughly 100–125 mL/min in a healthy young adult; it is the best overall measure of kidney function.',
        'The barrier passes water and small solutes and holds back cells and most albumin; blood or heavy protein in urine suggests a damaged barrier.',
        'Afferent and efferent arterioles set filtration pressure; NSAIDs and ACE inhibitors interfere with the adjustments the kidney uses when flow is low.',
      ],
    },

    // 4 ─ reabsorption, secretion, clearance
    {
      id: `${FOUND}.reabsorption-secretion-and-clearance`,
      title: 'Reabsorption, secretion and clearance',
      objectives: [
        'Distinguish filtration, reabsorption, secretion and excretion.',
        'Explain how sodium transport drives the reabsorption of water and other solutes.',
        'Explain what clearance means and why creatinine is used to estimate GFR.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Four words',
          body: [
            'Filtration moves fluid from blood into the tubule at the glomerulus. Reabsorption moves a substance from the tubule back to the blood. Secretion moves it from blood into the tubule. Excretion is what finally leaves in the urine.',
            'They are linked by simple bookkeeping: amount excreted = amount filtered − amount reabsorbed + amount secreted ([[phys.tubular-reabsorption-and-secretion|tubular reabsorption and secretion]]).',
            'Every substance has its own balance sheet. Glucose: filtered, fully reabsorbed, none excreted. Sodium: filtered, about 99% reabsorbed. Potassium: filtered, mostly reabsorbed, then secreted to match intake. Creatinine: filtered, not reabsorbed, a little secreted.',
          ],
        },
        {
          title: 'Sodium does the work',
          body: [
            'Tubule cells pump sodium out of their far side into the blood using energy. This keeps sodium inside the cell low, so sodium flows in from the tubule fluid through carriers on the near side.',
            'Other things ride along. Glucose, amino acids and phosphate enter with sodium on shared carriers. Hydrogen ions are pushed out in exchange for sodium, which is how bicarbonate is recovered. Water follows the solutes by osmosis.',
            'Carriers have a maximum rate. When the filtered load of glucose exceeds it, glucose spills into the urine and pulls water with it, one cause of [[find.polyuria|polyuria]].',
            'Because so much else depends on it, the body regulates sodium reabsorption closely, and the amount of sodium in the body sets the volume of fluid outside cells ([[phys.sodium-balance|sodium and extracellular volume]]).',
          ],
        },
        {
          title: 'Secretion: an extra way out',
          body: [
            'Some substances are too tightly bound to blood proteins to be filtered well. The proximal tubule carries them into the urine directly. Many medicines leave the body this way.',
            'In the collecting duct, potassium and hydrogen ions are secreted under the control of aldosterone and of the body\'s acid load. When the kidneys fail, both accumulate ([[phys.potassium-balance|potassium balance]], [[find.metabolic-acidosis|metabolic acidosis]]).',
            'Drugs can compete for the same secretory carriers. A drug that blocks creatinine secretion raises blood creatinine slightly without any change in true GFR, a trap worth knowing when reading results.',
          ],
        },
        {
          title: 'Clearance',
          body: [
            'Clearance is the volume of plasma completely cleaned of a substance per minute. It is a way of expressing how well the kidney removes that substance ([[phys.renal-clearance|renal clearance]]).',
            'If a substance is freely filtered and then neither reabsorbed nor secreted, its clearance equals the GFR. No natural substance is perfect, but creatinine, a steady waste product of muscle, comes close enough to be useful.',
            'This gives the key relationship: when GFR halves, creatinine in the blood roughly doubles once a new steady state is reached. The relationship is a curve, not a line, so early loss of GFR moves creatinine very little.',
            'Misconception: "a creatinine in the normal range means normal kidneys." A small, older person with little muscle can have lost half their GFR and still have a creatinine inside the laboratory range ([[lab.creatinine|creatinine]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.nephron-transport-lab',
        prompt:
          'In the nephron transport lab, follow sodium from the glomerulus to the collecting duct and note the share reabsorbed in each segment. Then switch aldosterone on and off and watch what happens to sodium and potassium at the end of the tubule.',
      },
      checks: [
        check(`${FOUND}.reabsorption-secretion-and-clearance`, 1, 'Tubular transport', 'recall', 1,
          'Which statement correctly relates the amount of a substance excreted in the urine to how the nephron handles it?',
          [
            'Excreted = filtered − reabsorbed + secreted',
            'Excreted = filtered + reabsorbed − secreted',
            'Excreted = reabsorbed + secreted',
            'Excreted = filtered only; the tubule does not change it',
          ],
          0,
          'What leaves in the urine is what was filtered, less what the tubule took back, plus what it added. The tubule changes the filtrate greatly: about 99% of filtered water and sodium is reabsorbed.',
          ['phys.tubular-reabsorption-and-secretion'], [OPENSTAX]),
        check(`${FOUND}.reabsorption-secretion-and-clearance`, 2, 'Clearance', 'interpretation', 2,
          'A patient\'s GFR falls to half of its previous value and stays there. Once things have settled, what happens to the blood creatinine if muscle mass is unchanged?',
          [
            'It falls to about half',
            'It stays the same, because the tubules secrete more',
            'It roughly doubles',
            'It rises about tenfold',
          ],
          2,
          'Creatinine production is steady, so the blood level rises until the smaller GFR again removes as much as is made: half the GFR, about twice the level. It takes time to reach that new level, so creatinine lags behind a sudden fall in GFR.',
          ['phys.renal-clearance', 'lab.creatinine', 'lab.egfr'], [OPENSTAX, TIETZ]),
        check(`${FOUND}.reabsorption-secretion-and-clearance`, 3, 'Clearance', 'interpretation', 2,
          'Two adults have the same blood creatinine, at the upper end of the laboratory range. One is a muscular 25-year-old; the other is a frail 85-year-old. What is the most reasonable conclusion?',
          [
            'Their GFRs must be equal, because creatinine measures GFR directly',
            'The 25-year-old probably has the lower GFR',
            'Neither can have reduced kidney function, because both results are in range',
            'The 85-year-old probably has the lower GFR, because less muscle makes less creatinine',
          ],
          3,
          'Blood creatinine reflects both production (muscle) and removal (GFR). The frail older person makes little creatinine, so reaching the same level implies much weaker removal. This is why GFR is estimated with equations that include age and sex rather than read from creatinine alone.',
          ['lab.creatinine', 'lab.egfr', 'phys.renal-clearance'], [TIETZ, CKD_EPI]),
      ],
      summary: [
        'Excretion = filtration − reabsorption + secretion, with a different balance for each substance.',
        'Sodium pumping powers the reabsorption of water, glucose, amino acids and bicarbonate.',
        'Clearance expresses removal as a plasma volume per minute; creatinine clearance approximates GFR, and blood creatinine depends on muscle as well as on GFR.',
      ],
    },

    // 5 ─ concentrating and diluting
    {
      id: `${FOUND}.concentrating-and-diluting-urine`,
      title: 'Concentrating and diluting urine',
      objectives: [
        'Explain how the loop of Henle makes the medulla salty and why that is needed to concentrate urine.',
        'Describe how ADH changes the collecting duct and the urine.',
        'Predict the urine in dehydration, after a large drink of water and when ADH is absent or ineffective.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The problem to solve',
          body: [
            'Water intake varies from hour to hour, but the concentration of the blood must not. The kidney solves this by separating the handling of water from the handling of salt.',
            'Concentration of dissolved particles is called osmolality. Plasma is held close to 285–295 mOsm/kg. Urine can range from about 50 mOsm/kg (very dilute) to about 1,200 mOsm/kg (very concentrated) ([[phys.osmolality-and-tonicity|osmolality and tonicity]], [[lab.urine-osmolality|urine osmolality]]).',
            'So the same day\'s waste can leave in a large volume of pale urine or a small volume of dark urine, depending on how much water the body can spare.',
          ],
        },
        {
          title: 'Building a salty medulla',
          body: [
            'The thick ascending limb of the [[anat.loop-of-henle|loop of Henle]] pumps salt into the surrounding tissue but is waterproof. The descending limb next to it lets water out. With fluid flowing in opposite directions in the two limbs, a small pumping effect at each level is multiplied along the length of the loop.',
            'The result is a gradient: the tissue is about as concentrated as plasma at the edge of the cortex and several times more concentrated at the tip of the medulla. Urea recycled from the collecting duct adds to it. This is the countercurrent mechanism ([[phys.urine-concentration|urine concentration]]).',
            'The loop does not concentrate the urine itself. Fluid leaving the loop is dilute. The loop builds the salty surroundings that the collecting duct will use.',
          ],
        },
        {
          title: 'ADH opens the door',
          body: [
            'The [[anat.collecting-duct|collecting duct]] runs down through that salty medulla. Whether water leaves the duct depends on antidiuretic hormone (ADH).',
            'When the blood becomes slightly too concentrated, or blood volume falls a good deal, the brain releases ADH and triggers thirst. ADH inserts water channels into the duct wall; water moves out into the medulla and returns to the blood. Urine becomes scant and concentrated ([[phys.water-balance|water balance, ADH and thirst]]).',
            'After a large drink of water, ADH is switched off, the duct stays waterproof, and the dilute fluid from the loop passes straight out as plentiful pale urine.',
          ],
        },
        {
          title: 'When the system fails',
          body: [
            'No ADH, or a duct that cannot respond: large volumes of dilute urine whatever the body needs, with thirst and a risk of [[cond.hypernatremia|hypernatremia]] if water is not replaced ([[cond.diabetes-insipidus|diabetes insipidus]]).',
            'ADH that stays on when it should be off: water is retained and the blood sodium is diluted ([[cond.hyponatremia|hyponatremia]]).',
            'A washed-out or damaged medulla: loop diuretics, chronic kidney disease and recovering tubules after obstruction or injury all reduce concentrating ability. Urine drifts toward the same concentration as plasma, so these patients cannot conserve water well when they are ill.',
            'Misconception: "dark urine means the kidneys are failing." Usually it means they are working: concentrated urine is the healthy response to too little water. Failing kidneys lose the ability to concentrate.',
          ],
        },
      ],
      activity: {
        id: 'tool.nephron-transport-lab',
        prompt:
          'In the nephron transport lab, set ADH to high and then to absent and compare the urine volume and concentration reported at the end of the collecting duct. Then add a loop diuretic and note what happens to the medullary gradient.',
      },
      checks: [
        check(`${FOUND}.concentrating-and-diluting-urine`, 1, 'Urine concentration', 'recall', 1,
          'What is the direct action of ADH on the kidney?',
          [
            'It increases filtration at the glomerulus',
            'It makes the thick ascending limb pump more potassium',
            'It makes the collecting duct permeable to water, so water is reabsorbed',
            'It relaxes the bladder so more urine can be stored',
          ],
          2,
          'ADH inserts water channels into the collecting duct so water can move into the salty medulla and back to the blood. It does not change filtration to do this, which is the tempting assumption.',
          ['phys.water-balance', 'anat.collecting-duct', 'phys.urine-concentration'], [OPENSTAX]),
        check(`${FOUND}.concentrating-and-diluting-urine`, 2, 'Urine concentration', 'interpretation', 2,
          'A healthy hiker has had almost nothing to drink on a hot day. Which urine do you expect?',
          [
            'Large volume, low osmolality',
            'Small volume, high osmolality',
            'Large volume, high osmolality',
            'Small volume, osmolality the same as plasma',
          ],
          1,
          'Rising plasma osmolality releases ADH; water is reabsorbed in the collecting duct and the urine becomes scant and concentrated. Urine fixed at plasma concentration despite dehydration would suggest the kidney has lost its concentrating ability.',
          ['phys.urine-concentration', 'lab.urine-osmolality', 'find.hypovolemia'], [OPENSTAX]),
        check(`${FOUND}.concentrating-and-diluting-urine`, 3, 'Urine concentration', 'interpretation', 2,
          'What does the loop of Henle contribute to making concentrated urine?',
          [
            'It builds a high salt concentration in the medulla that draws water out of the collecting duct when ADH is present',
            'It concentrates the fluid inside it, which then passes unchanged into the bladder',
            'It releases ADH into the blood',
            'It filters extra urea out of the blood',
          ],
          0,
          'The loop makes the surroundings salty; the fluid it delivers onward is actually dilute. Concentration happens later, in the collecting duct, and only if ADH is acting. ADH itself is released from the pituitary gland, not the kidney.',
          ['anat.loop-of-henle', 'phys.urine-concentration'], [OPENSTAX]),
      ],
      summary: [
        'The loop of Henle makes the medulla salty and the tubular fluid dilute; the collecting duct then decides how much water to take back.',
        'ADH makes the collecting duct water-permeable: present, urine is concentrated; absent, urine is dilute.',
        'Loss of concentrating ability, not dark urine, is the sign of a failing tubule.',
      ],
    },

    // 6 ─ micturition
    {
      id: `${FOUND}.storing-and-passing-urine`,
      title: 'Storing and passing urine',
      objectives: [
        'Describe how the bladder stores urine at low pressure and stays closed.',
        'Explain the roles of the sympathetic, parasympathetic and somatic nerves in filling and emptying.',
        'Relate common problems (retention, incontinence, neurogenic bladder) to the part of the control system that has failed.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A storage organ with a switch',
          body: [
            'The [[anat.bladder|bladder]] spends nearly all its time storing. As it fills, its muscle wall (the detrusor) relaxes so pressure stays low. Low pressure matters: sustained high pressure is passed back up the ureters and damages the kidneys.',
            'Most adults first notice the bladder at a few hundred millilitres and are comfortable holding roughly 400–600 mL, though this varies widely.',
            'Two sphincters keep the outlet shut: an internal one of smooth muscle at the bladder neck and an external one of skeletal muscle that is under voluntary control ([[anat.urethra|urethra]]).',
          ],
        },
        {
          title: 'Three sets of nerves',
          body: [
            'Storing is driven by sympathetic nerves from the lower thoracic and upper lumbar spinal cord: they relax the detrusor and tighten the bladder neck.',
            'Emptying is driven by parasympathetic nerves from the sacral cord (S2–S4): they contract the detrusor.',
            'The external sphincter is held closed by a somatic nerve, the pudendal nerve, also from S2–S4. This is the part you can tighten on purpose.',
            'A centre in the brainstem coordinates the switch so that the detrusor contracts and the sphincters relax together; the front of the brain decides when it is socially acceptable to let that happen ([[phys.micturition|micturition]]).',
          ],
        },
        {
          title: 'When storage fails',
          body: [
            '[[find.urinary-incontinence|Urinary incontinence]] is leakage. Stress incontinence is leakage with a cough or lift because the outlet is weak. Urge incontinence is a sudden strong need to void from a detrusor that contracts when it should be relaxed, often with [[find.urinary-frequency-and-urgency|frequency and urgency]].',
            'Overflow incontinence is different and easily missed: the bladder is overfull because it cannot empty, and it dribbles. The treatment is to relieve the retention, not to tighten the outlet.',
          ],
        },
        {
          title: 'When emptying fails',
          body: [
            'Retention has two broad causes. The outlet may be blocked, most often by [[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]] in older men. Or the detrusor may not contract, because of drugs with anticholinergic effects, opioids, or damaged nerves ([[cond.urinary-retention|acute urinary retention]]).',
            'Damage to the brain or spinal cord gives a [[cond.neurogenic-bladder|neurogenic bladder]]. Injury above the sacral cord tends to leave an overactive bladder that fights a closed sphincter, with dangerous pressures. Injury to the sacral cord or its nerve roots leaves a floppy bladder that does not contract.',
            'New retention with numbness around the saddle area or new leg weakness is a red flag for compression of the nerve roots at the base of the spine ([[cond.cauda-equina-syndrome|cauda equina syndrome]]) and needs emergency assessment.',
            'A [[proc.bladder-scan|bladder scan]] measures the volume in the bladder without a tube and separates "not making urine" from "not passing urine" in seconds.',
          ],
        },
      ],
      checks: [
        check(`${FOUND}.storing-and-passing-urine`, 1, 'Micturition', 'recall', 1,
          'Which nerves make the bladder muscle (detrusor) contract to empty the bladder?',
          [
            'Sympathetic nerves from the lower thoracic and upper lumbar cord',
            'The pudendal nerve',
            'The vagus nerve',
            'Parasympathetic nerves from the sacral cord (S2–S4)',
          ],
          3,
          'Sacral parasympathetic nerves contract the detrusor. Sympathetic nerves do the opposite, relaxing the wall and closing the neck for storage, and the pudendal nerve controls the voluntary external sphincter.',
          ['phys.micturition', 'anat.bladder'], [OPENSTAX]),
        check(`${FOUND}.storing-and-passing-urine`, 2, 'Micturition', 'interpretation', 2,
          'An older man reports constant dribbling of urine. His lower abdomen is distended and dull to percussion. What is the most likely explanation?',
          [
            'Stress incontinence from a weak outlet',
            'Overflow from a bladder that cannot empty',
            'An overactive detrusor with a small bladder',
            'The kidneys are making too little urine',
          ],
          1,
          'A distended bladder with dribbling is overflow incontinence from chronic retention, commonly due to prostate enlargement. Treating it as an overactive bladder with drugs that relax the detrusor would make the retention worse.',
          ['find.urinary-incontinence', 'cond.urinary-retention', 'proc.bladder-scan', 'cond.benign-prostatic-hyperplasia'], [OPENSTAX]),
        check(`${FOUND}.storing-and-passing-urine`, 3, 'Micturition', 'safety', 2,
          'A patient with severe new low back pain cannot pass urine and says the skin around the genitals and buttocks feels numb. What does this combination suggest?',
          [
            'A simple bladder infection',
            'A kidney stone in the ureter',
            'Compression of the sacral nerve roots, which is a surgical emergency',
            'Normal ageing of the bladder',
          ],
          2,
          'The sacral roots carry bladder emptying, sphincter control and saddle sensation, so losing all three together points to cauda equina compression and needs emergency assessment. A ureteric stone causes pain but not retention with saddle numbness.',
          ['cond.cauda-equina-syndrome', 'cond.neurogenic-bladder', 'phys.micturition'], [OPENSTAX]),
      ],
      summary: [
        'The bladder stores at low pressure under sympathetic control and empties under sacral parasympathetic control, with a voluntary external sphincter.',
        'Leakage can come from a weak outlet, an overactive detrusor or an overfull bladder; the last needs emptying, not tightening.',
        'Retention with saddle numbness or leg weakness is an emergency.',
      ],
    },
  ],
};

// ─── Course 2: Assessing kidney function and fluid status ───────────────────
const ASSESSMENT: ModuleCourse = {
  id: ASSESS,
  system: 'renal',
  title: 'Assessing kidney function and fluid status',
  summary:
    'How to find out whether the kidneys and urinary tract are working and whether the body holds too little or too much fluid: the history, the bedside examination, the fluid chart, and the blood and urine tests that every clinician reads.',
  audience:
    'Students, EMTs, paramedics, nurses and physicians. Assumes the Foundations course or equivalent knowledge of the nephron.',
  level: 'core',
  prerequisites: [FOUND],
  sources: [OPENSTAX, TIETZ, KDIGO_AKI, KDIGO_CKD, CKD_EPI],
  review: 'draft',
  lessons: [
    // 1 ─ history and examination
    {
      id: `${ASSESS}.history-and-examination`,
      title: 'History and examination for kidney and urinary problems',
      objectives: [
        'Ask about urinary symptoms, urine appearance and urine volume in a structured way.',
        'Recognize the symptoms and signs that point to the kidney, the lower urinary tract or failing kidney function.',
        'List the parts of the history (medicines, illnesses, family) that most often explain a kidney problem.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Kidney disease is often silent',
          body: [
            'A blocked or infected urinary tract usually announces itself with pain or urinary symptoms. A failing filter usually does not. Many people with [[cond.chronic-kidney-disease|chronic kidney disease]] feel well until function is severely reduced, and it is found on a blood or urine test.',
            'So the history has two aims: describe any symptoms accurately, and look for the risks that should prompt testing even without symptoms: diabetes, high blood pressure, known heart or vascular disease, a family history of kidney disease, and medicines that affect the kidney.',
          ],
        },
        {
          title: 'Symptoms from the urinary tract',
          body: [
            'Lower tract (bladder and urethra): burning or pain on passing urine ([[find.dysuria|dysuria]]), going often and with little warning ([[find.urinary-frequency-and-urgency|frequency and urgency]]), leaking ([[find.urinary-incontinence|incontinence]]), a weak or hesitant stream, or being unable to go.',
            'Upper tract (kidney and ureter): [[find.flank-pain|flank pain]]. Steady pain with fever suggests infection of the kidney ([[cond.pyelonephritis|pyelonephritis]]). Severe pain in waves that moves toward the groin suggests a stone ([[cond.kidney-stones|kidney stones]]).',
            'Urine appearance: red or brown ([[find.hematuria|hematuria]], though foods, medicines and muscle pigment can also colour urine), persistently foamy (possible [[find.proteinuria|proteinuria]]), cloudy or foul-smelling (possible infection).',
            'Urine amount: much less than usual ([[find.oliguria|oliguria]]) or much more, including at night ([[find.polyuria|polyuria]]). Ask what goes in as well as what comes out.',
          ],
        },
        {
          title: 'Symptoms and signs of failing function',
          body: [
            'When the kidneys fail, salt and water, potassium, acid and nitrogen wastes are retained. The syndrome caused by retained wastes is [[find.uremia|uremia]]: tiredness, poor appetite, nausea, itching, poor concentration and, when severe, confusion, a pericardial rub and bleeding.',
            'Retained salt and water appear as swelling of the legs or around the eyes ([[find.edema|edema]]), rising weight, breathlessness and high blood pressure ([[find.fluid-overload|volume overload]]).',
            'Examine with that in mind: blood pressure, weight, volume status (next lesson), the lower abdomen for a palpable bladder, the flanks for tenderness ([[find.costovertebral-angle-tenderness|costovertebral angle tenderness]]) and, in a person on dialysis, the access site ([[proc.dialysis-access|dialysis access]]).',
          ],
        },
        {
          title: 'The questions that explain the cause',
          body: [
            'Medicines, including those bought without prescription: [[drug.nsaids|NSAIDs]], ACE inhibitors such as [[lisinopril]] and related drugs, diuretics, some antibiotics, recent contrast for a scan. Ask what was started or changed in the last weeks.',
            'Recent illness: vomiting, diarrhea, poor intake, bleeding or infection (all reduce flow to the kidney); a sore throat or skin infection some weeks earlier; rash or joint pain suggesting a wider inflammatory disease.',
            'Background: diabetes and its duration, high blood pressure, previous stones or infections, prostate symptoms, family members with kidney disease or on dialysis ([[cond.polycystic-kidney-disease|polycystic kidney disease]]).',
            'Previous results are part of the history. One creatinine tells you where the patient is; an earlier one tells you whether the problem is new, which changes everything that follows.',
          ],
        },
      ],
      checks: [
        check(`${ASSESS}.history-and-examination`, 1, 'Renal history and examination', 'interpretation', 1,
          'Which presentation points most strongly to the kidney itself rather than the bladder?',
          [
            'Burning on passing urine with frequency and no fever',
            'Fever with steady flank pain and tenderness at the costovertebral angle',
            'Leaking urine when coughing',
            'A weak, hesitant urinary stream',
          ],
          1,
          'Fever with flank pain and costovertebral angle tenderness suggests infection of the kidney. Burning and frequency without fever or flank pain fit the bladder; a weak stream and stress leakage are outlet problems.',
          ['find.flank-pain', 'find.costovertebral-angle-tenderness', 'cond.pyelonephritis', 'find.dysuria'], [OPENSTAX, UTI_IDSA]),
        check(`${ASSESS}.history-and-examination`, 2, 'Renal history and examination', 'recall', 1,
          'Why is chronic kidney disease so often found by a test rather than by symptoms?',
          [
            'It causes severe flank pain that patients mistake for back strain',
            'It always begins with visible blood in the urine',
            'Symptoms of uremia appear early, but are ignored',
            'Remaining nephrons compensate, so symptoms usually appear only when function is severely reduced',
          ],
          3,
          'Surviving nephrons work harder and keep the body in balance until late, so most early chronic kidney disease is symptom-free and is detected by eGFR and urine albumin testing in people at risk.',
          ['cond.chronic-kidney-disease', 'find.uremia', 'lab.egfr', 'lab.uacr'], [KDIGO_CKD]),
        check(`${ASSESS}.history-and-examination`, 3, 'Renal history and examination', 'decision', 2,
          'A patient is found to have a raised creatinine. Which single piece of information most changes how urgent the problem is?',
          [
            'A previous creatinine result for comparison',
            'The colour of the urine today',
            'Whether the patient drinks coffee',
            'The patient\'s height',
          ],
          0,
          'A previous result shows whether the rise is new (acute kidney injury, which needs a cause found quickly) or long-standing. Without it, acute and chronic disease can look identical on one blood test.',
          ['lab.creatinine', 'cond.acute-kidney-injury', 'cond.chronic-kidney-disease'], [KDIGO_AKI, KDIGO_CKD]),
      ],
      summary: [
        'Urinary tract problems cause symptoms; a failing filter is often silent, so ask about risks as well as symptoms.',
        'Separate lower tract symptoms, upper tract pain, changes in urine appearance or volume, and the signs of retained fluid and wastes.',
        'Medicines, recent illness and previous results explain most kidney problems.',
      ],
    },

    // 2 ─ volume status
    {
      id: `${ASSESS}.judging-volume-status`,
      title: 'Judging volume status at the bedside',
      objectives: [
        'Distinguish loss of salt and water from the circulation (hypovolemia) from loss of water alone (dehydration).',
        'Use history, vital signs, examination and simple tests together to judge whether a patient is depleted, normal or overloaded.',
        'Explain why no single sign is reliable and why edema does not rule out a poorly filled circulation.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Which compartment?',
          body: [
            'About 60% of a lean adult\'s weight is water. Roughly two thirds of it is inside cells and one third outside; of the outside part, about a quarter is plasma and the rest lies between the cells ([[phys.body-fluid-compartments|body fluid compartments]]).',
            'Sodium stays mostly outside cells and holds water there. Lose salt and water together (bleeding, vomiting, diarrhea, diuretics) and the fluid outside cells shrinks: this is [[find.hypovolemia|hypovolemia]], and it threatens the circulation.',
            'Lose water with little salt (not drinking, fever, [[cond.diabetes-insipidus|diabetes insipidus]]) and all compartments shrink in proportion, mostly the cells. The blood sodium rises ([[cond.hypernatremia|hypernatremia]]) and thirst is prominent, but blood pressure is preserved until late. Strictly, this is dehydration. In practice the two often coexist.',
          ],
        },
        {
          title: 'Signs of too little',
          body: [
            'History is the strongest clue: losses, poor intake, diuretics, and falling weight. A change in body weight over days is almost entirely water and is the most objective bedside measure there is.',
            'Circulation: a fast pulse, a fall in blood pressure or marked dizziness on standing, cool hands and feet, a slow [[proc.capillary-refill-test|capillary refill]], flat neck veins and low urine output.',
            'Dry mouth, reduced skin turgor and sunken eyes are widely taught but weak, especially in older adults, in whom skin loses elasticity and mouth breathing dries the mouth.',
          ],
        },
        {
          title: 'Signs of too much',
          body: [
            'Rising weight, swelling of the legs or the lower back in someone lying in bed ([[find.edema|edema]]), raised neck veins, breathlessness lying flat and fine [[find.crackles|crackles]] at the lung bases ([[find.fluid-overload|volume overload]], [[cond.pulmonary-edema|pulmonary edema]]).',
            'Edema tells you there is extra fluid between the cells. It does not tell you the arteries are well filled. In [[hfref|heart failure]], [[cond.cirrhosis|cirrhosis]] and [[cond.nephrotic-syndrome|nephrotic syndrome]], the kidneys sense poor filling and keep retaining salt even though the body as a whole is overloaded.',
            'So ask two separate questions: is there too much or too little fluid in the body overall, and is the circulation delivering enough blood to the organs?',
          ],
        },
        {
          title: 'Putting it together',
          body: [
            'No single finding settles the question. Agreement between history, weight trend, vital signs, examination, [[proc.fluid-balance-monitoring|fluid balance]] and tests is what makes the judgement reliable ([[proc.volume-status-assessment|volume status assessment]]).',
            'Tests that help: a [[lab.bun|urea]] raised out of proportion to creatinine, a concentrated urine with very low sodium ([[lab.urine-electrolytes|urine electrolytes]]) and a raised hematocrit suggest depletion; a raised [[lab.bnp|BNP]] supports overload from the heart. Each has exceptions, for example diuretics raise urine sodium even in depletion.',
            'Bedside ultrasound of the great veins, heart and lungs is increasingly used by trained clinicians; it adds information but has the same rule: interpret it with everything else.',
            'When doubt remains and the patient is unwell, clinicians often give a small, measured amount of fluid and reassess, rather than commit to a large volume on a guess ([[proc.intravenous-fluid-therapy|intravenous fluid therapy]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.fluid-sodium-lab',
        prompt:
          'Open the fluid and sodium lab. Apply an isotonic loss and then, after resetting, a pure water loss of the same volume. Compare which compartment shrinks most, what happens to the sodium, and which loss threatens the circulation sooner.',
      },
      checks: [
        check(`${ASSESS}.judging-volume-status`, 1, 'Volume status', 'interpretation', 2,
          'Two patients have each lost 3 L of fluid. One lost it as diarrhea (salt and water together); the other by not drinking during a fever (mostly water). Which statement is most accurate?',
          [
            'Both will have the same fall in blood pressure',
            'The water-only loss threatens blood pressure sooner, because water leaves the plasma first',
            'The salt-and-water loss comes mainly from the fluid outside cells, so it threatens the circulation sooner',
            'Neither affects the circulation until 10 L are lost',
          ],
          2,
          'Salt-containing losses come from the extracellular compartment, which includes the plasma. Pure water loss is shared across all body water, mostly from cells, so the plasma loses only a small share and the main effect is a rising sodium.',
          ['phys.body-fluid-compartments', 'find.hypovolemia', 'cond.hypernatremia', 'tool.fluid-sodium-lab'], [OPENSTAX]),
        check(`${ASSESS}.judging-volume-status`, 2, 'Volume status', 'recall', 1,
          'Which bedside measure gives the most objective estimate of a change in total body fluid over a few days?',
          [
            'Body weight measured the same way each day',
            'Skin turgor on the back of the hand',
            'Dryness of the tongue',
            'Colour of the urine',
          ],
          0,
          'Day-to-day weight change is almost entirely water: one litre weighs one kilogram. Skin turgor and a dry mouth are unreliable, particularly in older adults.',
          ['proc.volume-status-assessment', 'proc.fluid-balance-monitoring'], [OPENSTAX]),
        check(`${ASSESS}.judging-volume-status`, 3, 'Volume status', 'interpretation', 2,
          'A patient with cirrhosis has marked leg swelling and fluid in the abdomen, a low blood pressure and a rising creatinine. What does the swelling tell you about the filling of the arteries?',
          [
            'The arteries must be overfilled, so the kidneys cannot be short of blood flow',
            'Edema always means the patient needs more diuretic',
            'The swelling shows the kidneys have stopped responding to hormones',
            'Nothing reliable: total body fluid is high, yet the effective circulation can be poorly filled and the kidneys underperfused',
          ],
          3,
          'Edema reflects fluid between the cells, not the state of the arterial circulation. In cirrhosis, heart failure and nephrotic syndrome the kidneys may be underperfused despite overall overload, and aggressive diuresis can worsen kidney function.',
          ['find.edema', 'find.ascites', 'cond.cirrhosis', 'cond.hepatorenal-syndrome', 'cond.prerenal-azotemia'], [OPENSTAX, KDIGO_AKI]),
      ],
      summary: [
        'Salt and water loss shrinks the extracellular fluid and threatens the circulation; water loss alone mainly raises the sodium.',
        'Weight trend and history are the strongest clues; single examination signs are weak, especially in older adults.',
        'Edema shows excess total fluid, not a well-filled circulation.',
      ],
    },

    // 3 ─ urine output and fluid balance
    {
      id: `${ASSESS}.urine-output-and-fluid-balance`,
      title: 'Urine output and fluid balance charts',
      objectives: [
        'Define oliguria, anuria and polyuria and say what each suggests.',
        'Keep and read a fluid balance chart, including the losses it cannot measure.',
        'Respond to a low urine output by checking the catheter and bladder before assuming the kidney has failed.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Why urine output is a vital sign',
          body: [
            'Urine output is a running report on blood flow to the kidneys and on the urinary drain. It is cheap, continuous and often the first thing to change when a patient deteriorates.',
            'It is also built into the definition of [[cond.acute-kidney-injury|acute kidney injury]]: the KDIGO criteria include a urine output below 0.5 mL per kg of body weight per hour for six hours, alongside rises in creatinine.',
            'In an adult, [[find.oliguria|oliguria]] is commonly described as less than about 400–500 mL a day, and anuria as less than about 100 mL a day (definitions vary a little). [[find.polyuria|Polyuria]] is usually taken as more than about 3 L a day.',
          ],
        },
        {
          title: 'The chart',
          body: [
            'A fluid balance chart lists everything in (drinks, tube feeds, intravenous fluids, fluid given with medicines) and everything out (urine, vomit, drain and tube losses, loose stool) and totals them, usually every 24 hours ([[proc.fluid-balance-monitoring|fluid balance charting]]).',
            'It misses insensible losses: water lost through the skin and breath, very roughly half a litre to a litre a day in an adult and more with fever, fast breathing or burns. A chart that looks balanced may therefore hide a deficit.',
            'Charts are only as good as their entries. Unrecorded drinks, incontinence and estimated volumes are common. Daily weight is the cross-check: if the chart says 2 L positive and the weight has not changed, one of them is wrong.',
          ],
        },
        {
          title: 'Low output: three places to look',
          body: [
            'Before the kidney: not enough flow reaching it (volume loss, low blood pressure, heart failure, [[cond.sepsis|sepsis]]). The kidney is intact and conserving salt and water ([[cond.prerenal-azotemia|prerenal acute kidney injury]]).',
            'In the kidney: damaged tubules, glomeruli or interstitium ([[cond.acute-tubular-necrosis|acute tubular necrosis]] and others).',
            'After the kidney: urine is made but cannot leave ([[cond.obstructive-uropathy|obstruction]], [[cond.urinary-retention|retention]], a blocked catheter). Complete anuria that appears suddenly should make you think of this first.',
            'Practical order at the bedside: is the catheter kinked or blocked; is the bladder full on a [[proc.bladder-scan|bladder scan]]; how does the circulation look; what has gone in and out; which medicines could be responsible. Then escalate with those facts.',
          ],
        },
        {
          title: 'High output and a caution',
          body: [
            'Large volumes mean either a solute is dragging water out (glucose in uncontrolled diabetes, urea after relief of obstruction, diuretics) or water is not being reabsorbed (no ADH effect, or simply a very high intake). Measuring [[lab.urine-osmolality|urine osmolality]] separates the two.',
            'After a long-standing obstruction is relieved, a brisk diuresis can follow; output and electrolytes are watched closely for that reason.',
            'A normal urine output does not prove the kidneys are well. Many forms of acute kidney injury keep a normal volume while failing to clear wastes, so the chart is read together with the blood tests.',
          ],
        },
      ],
      checks: [
        check(`${ASSESS}.urine-output-and-fluid-balance`, 1, 'Urine output', 'decision', 1,
          'A catheterized patient who was passing 60 mL an hour has passed nothing for two hours. Blood pressure and pulse are unchanged. What should be checked first?',
          [
            'Send blood for a kidney biopsy request',
            'Give a diuretic to restart urine flow',
            'Whether the catheter is kinked or blocked and whether the bladder is full',
            'Nothing; wait until the 24-hour total is available',
          ],
          2,
          'A sudden stop in a catheterized patient is a blocked or kinked catheter until shown otherwise, and it is quick to check and to fix. Giving a diuretic without knowing the cause can harm a depleted patient and does nothing for a blockage.',
          ['find.oliguria', 'proc.bladder-scan', 'proc.urinary-catheterization', 'cond.obstructive-uropathy'], [KDIGO_AKI]),
        check(`${ASSESS}.urine-output-and-fluid-balance`, 2, 'Fluid balance', 'interpretation', 2,
          'A febrile patient\'s chart shows intake 2,000 mL and measured output 2,000 mL over 24 hours. What is the most likely true balance?',
          [
            'Positive by about 1 L',
            'Negative, because losses through skin and breath are not on the chart and rise with fever',
            'Exactly zero',
            'It cannot be negative if urine output is normal',
          ],
          1,
          'Insensible losses are not measured and increase with fever and fast breathing, so a chart that reads level usually means a net loss. Daily weight is the cross-check.',
          ['proc.fluid-balance-monitoring', 'find.hypovolemia'], [OPENSTAX]),
        check(`${ASSESS}.urine-output-and-fluid-balance`, 3, 'Urine output', 'recall', 2,
          'Which urine output threshold is part of the KDIGO definition of acute kidney injury?',
          [
            'Less than 0.5 mL/kg/h for 6 hours',
            'Less than 5 mL/kg/h for 1 hour',
            'Less than 2 L in 24 hours',
            'Any output below the fluid intake',
          ],
          0,
          'KDIGO defines acute kidney injury by a rise in creatinine or a urine output below 0.5 mL/kg/h for six hours. For a 70 kg adult that is under 35 mL an hour.',
          ['cond.acute-kidney-injury', 'find.oliguria'], [KDIGO_AKI]),
      ],
      summary: [
        'Urine output reflects kidney blood flow and drainage and is part of the definition of acute kidney injury.',
        'Fluid charts omit insensible losses and depend on accurate entries; daily weight is the cross-check.',
        'For a low output, check the catheter and bladder, then the circulation, then the kidney itself.',
      ],
    },

    // 4 ─ creatinine, urea, eGFR
    {
      id: `${ASSESS}.creatinine-urea-and-egfr`,
      title: 'Creatinine, urea and eGFR in context',
      objectives: [
        'Explain what creatinine, urea and eGFR each measure and what else moves them.',
        'Explain why eGFR is valid only when kidney function is stable.',
        'Use the change from baseline, not a single value, to recognize acute kidney injury.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Creatinine',
          body: [
            '[[lab.creatinine|Creatinine]] is made at a steady rate by muscle and removed almost entirely by glomerular filtration. Its blood level therefore rises as GFR falls ([[phys.renal-clearance|renal clearance]]).',
            'Two cautions from the Foundations course apply every time. The level depends on muscle mass, so the same number means different things in different bodies. And the relationship with GFR is curved: a large early loss of GFR produces a small rise, while a small further loss in advanced disease produces a large one.',
            'A few things change creatinine without changing GFR: a large meal of cooked meat, creatine supplements, and some medicines that block its secretion by the tubule.',
          ],
        },
        {
          title: 'Urea',
          body: [
            'Urea is the main nitrogen waste from protein. It is filtered, but unlike creatinine a good part is reabsorbed, and more is reabsorbed when urine flow is slow ([[lab.bun|urea / BUN]]).',
            'So when the kidney is underperfused and holding on to salt and water, urea rises more than creatinine. A raised urea-to-creatinine ratio is a clue to [[cond.prerenal-azotemia|prerenal]] states.',
            'It is only a clue. Urea also rises with bleeding into the gut, high protein intake, corticosteroids and tissue breakdown, and is low in liver failure and malnutrition.',
          ],
        },
        {
          title: 'eGFR',
          body: [
            'Laboratories convert creatinine into an estimated GFR using an equation that includes age and sex. The CKD-EPI 2021 equation, which does not use race, is widely reported ([[lab.egfr|eGFR]]).',
            'eGFR is expressed per 1.73 m² of body surface so that people of different sizes can be compared. It is an estimate: the true GFR of an individual can differ noticeably from it, especially at the extremes of muscle mass (amputation, muscle wasting, bodybuilding), in pregnancy and in severe liver disease.',
            'When creatinine is likely to mislead, cystatin C, another filtered marker that does not depend on muscle, can be measured, alone or combined with creatinine.',
            'eGFR is used to stage [[cond.chronic-kidney-disease|chronic kidney disease]] and to think about medicines that the kidney removes. Dosing decisions follow the product information and local policy, some of which specify a different estimate of kidney function.',
          ],
        },
        {
          title: 'Steady state, and the baseline',
          body: [
            'The equations assume creatinine has settled. After a sudden fall in GFR it takes a day or more for creatinine to climb to its new level. During that time creatinine, and any eGFR calculated from it, overestimate kidney function.',
            'A patient whose kidneys stopped working this morning can have an almost normal creatinine this afternoon. Urine output and the direction of serial results matter more than the number.',
            'For that reason [[cond.acute-kidney-injury|acute kidney injury]] is defined by change: in the KDIGO criteria, a rise of at least 0.3 mg/dL (26.5 µmol/L) within 48 hours, or to at least 1.5 times baseline within seven days, or the urine output threshold.',
            'Misconception: "eGFR above 60 means healthy kidneys." Kidney disease can be present with a normal eGFR when there is persistent albumin in the urine or a structural abnormality; that is why urine is tested too ([[lab.uacr|urine albumin-to-creatinine ratio]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Open creatinine, urea (BUN) and eGFR in the lab explorer. For each, read what raises and lowers it apart from kidney function, and write down one situation in which the result would mislead you.',
      },
      checks: [
        check(`${ASSESS}.creatinine-urea-and-egfr`, 1, 'Kidney function tests', 'interpretation', 2,
          'A patient becomes anuric after a cardiac arrest. Six hours later the creatinine has risen only slightly and the laboratory reports an eGFR of 70. How should this be read?',
          [
            'Kidney function is only mildly reduced',
            'The laboratory result must be an error',
            'The eGFR is not valid: creatinine has not had time to rise, so true GFR is far lower than estimated',
            'Urea should be used to calculate the eGFR instead',
          ],
          2,
          'eGFR equations assume a steady state. After an abrupt fall in GFR, creatinine climbs over a day or more, so early values overestimate function; anuria tells you the GFR is close to zero now.',
          ['lab.egfr', 'lab.creatinine', 'cond.acute-kidney-injury', 'find.oliguria'], [KDIGO_AKI, TIETZ]),
        check(`${ASSESS}.creatinine-urea-and-egfr`, 2, 'Kidney function tests', 'interpretation', 2,
          'Urea is raised out of proportion to creatinine in a patient with three days of vomiting. What is the usual explanation?',
          [
            'Slow urine flow in an underperfused kidney allows more urea to be reabsorbed',
            'Creatinine production has stopped',
            'Urea is no longer filtered at the glomerulus',
            'The liver has stopped making urea',
          ],
          0,
          'In volume depletion the kidney reabsorbs more salt and water and urea follows, so urea rises more than creatinine. Bleeding into the gut and corticosteroids can give the same pattern, so it is a clue, not proof.',
          ['lab.bun', 'cond.prerenal-azotemia', 'find.hypovolemia'], [TIETZ]),
        check(`${ASSESS}.creatinine-urea-and-egfr`, 3, 'Kidney function tests', 'recall', 2,
          'According to the KDIGO criteria, which change in creatinine is enough to define acute kidney injury?',
          [
            'Any value above the laboratory reference range',
            'A rise to at least 5 times baseline within 24 hours',
            'A rise that persists for more than 3 months',
            'A rise of at least 0.3 mg/dL (26.5 µmol/L) within 48 hours',
          ],
          3,
          'KDIGO defines acute kidney injury by change from baseline: at least 0.3 mg/dL within 48 hours, or at least 1.5 times baseline within 7 days, or reduced urine output. An abnormality lasting more than 3 months is how chronic kidney disease is defined.',
          ['cond.acute-kidney-injury', 'lab.creatinine', 'cond.chronic-kidney-disease'], [KDIGO_AKI, KDIGO_CKD]),
      ],
      summary: [
        'Creatinine tracks GFR but depends on muscle; urea also rises with slow urine flow, bleeding and protein load.',
        'eGFR is an estimate that assumes stable function; it misleads in acute change and at extremes of muscle mass.',
        'Acute kidney injury is defined by change from baseline and by urine output, not by a single value.',
      ],
    },

    // 5 ─ urinalysis
    {
      id: `${ASSESS}.urinalysis-and-urine-microscopy`,
      title: 'Urinalysis and urine microscopy',
      objectives: [
        'Explain what the main dipstick pads detect and their common false results.',
        'Recognize the patterns of infection, glomerular bleeding, heavy protein loss and a contaminated sample.',
        'Explain what casts are and what red cell, white cell and granular casts suggest.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Start with a good sample',
          body: [
            'A urine test is only as good as its collection. A midstream sample, caught after the first part of the stream has washed the urethra, reduces contamination from skin and genital cells ([[proc.urine-specimen-collection|urine specimen collection]]).',
            'Many flat skin-type (squamous) cells under the microscope mean the sample is contaminated and its other findings are doubtful.',
            'Test promptly. Urine left standing lets bacteria multiply, cells break down and casts dissolve. A sample from a catheter is taken from the sampling port, never from the drainage bag.',
          ],
        },
        {
          title: 'The dipstick, pad by pad',
          body: [
            'Blood: the pad detects the heme pigment, so it turns positive with red cells, with free hemoglobin and with myoglobin from damaged muscle. A strongly positive pad with no red cells on microscopy suggests pigment ([[cond.rhabdomyolysis|rhabdomyolysis]]) rather than bleeding.',
            'Protein: mainly detects albumin and is affected by how concentrated the urine is. It misses small amounts and some other proteins. Quantify with an albumin-to-creatinine ratio ([[lab.uacr|UACR]]).',
            'Leukocyte esterase signals white cells ([[find.pyuria|pyuria]]). Nitrite signals bacteria that convert nitrate; it is specific but misses organisms that do not make it and urine that has not sat in the bladder long enough.',
            'Glucose and ketones reflect the blood ([[cond.diabetic-ketoacidosis|diabetic ketoacidosis]]) or, for glucose, medicines such as [[empagliflozin]] that deliberately block its reabsorption. Specific gravity estimates concentration. pH is useful in stone disease and [[cond.renal-tubular-acidosis|renal tubular acidosis]] ([[lab.urinalysis|urinalysis]]).',
          ],
        },
        {
          title: 'Under the microscope',
          body: [
            'Cells: red cells that are misshapen (dysmorphic) have been squeezed through a damaged glomerulus; normal-shaped ones usually come from lower down (stones, tumors, infection, catheter trauma). White cells mean inflammation, most often infection ([[lab.urine-microscopy|urine microscopy]]).',
            'Casts are cylinders formed in the tubules, moulds of the tubule made from a protein gel that traps whatever is there. Because they form in the kidney, cells inside a cast came from the kidney.',
            'Red cell casts: glomerular bleeding ([[cond.glomerulonephritis|glomerulonephritis]]). White cell casts: inflammation in the kidney ([[cond.pyelonephritis|pyelonephritis]], [[cond.acute-interstitial-nephritis|interstitial nephritis]]). Coarse, pigmented granular ("muddy brown") casts: tubular injury ([[cond.acute-tubular-necrosis|acute tubular necrosis]]). Clear hyaline casts are seen in concentrated urine and are not a sign of disease on their own.',
            'Crystals may point to the type of stone, but many are found in normal urine, particularly once it has cooled.',
          ],
        },
        {
          title: 'Reading patterns, not pads',
          body: [
            'Infection: leukocyte esterase and often nitrite, white cells and bacteria, in a person with symptoms. In people without urinary symptoms, especially older adults and those with catheters, bacteria in the urine are common and usually do not need treatment.',
            'Glomerular bleeding: blood with protein, dysmorphic red cells and red cell casts. Heavy protein loss with little else: think [[cond.nephrotic-syndrome|nephrotic syndrome]]. Blood alone in an older adult, particularly a smoker: the urinary tract needs to be examined for a tumor ([[cond.bladder-cancer|bladder cancer]]).',
            'A bland urine (nothing on the dipstick, a few hyaline casts) with a rising creatinine fits a prerenal or obstructive cause more than disease of the kidney tissue.',
            'Misconception: "a positive dipstick for white cells means a urinary infection." It means white cells. Diagnosis needs symptoms as well; culture then identifies the organism.',
          ],
        },
      ],
      activity: {
        id: 'tool.urinalysis-trainer',
        prompt:
          'Work through at least five samples in the urinalysis trainer. For each, read every pad before looking at the microscopy, name the pattern, and check whether squamous cells make you distrust the sample.',
      },
      checks: [
        check(`${ASSESS}.urinalysis-and-urine-microscopy`, 1, 'Urinalysis', 'interpretation', 2,
          'A man found on the floor after many hours has dark urine. The dipstick is strongly positive for blood, but microscopy shows no red cells. What is the most likely explanation?',
          [
            'Bleeding from the bladder',
            'A contaminated sample',
            'Glomerulonephritis',
            'Pigment in the urine, such as myoglobin from damaged muscle',
          ],
          3,
          'The blood pad reacts to heme, so myoglobin and free hemoglobin turn it positive without red cells. After prolonged pressure on muscle this suggests rhabdomyolysis, which can injure the kidney.',
          ['lab.urinalysis', 'lab.urine-microscopy', 'cond.rhabdomyolysis', 'find.hematuria'], [TIETZ]),
        check(`${ASSESS}.urinalysis-and-urine-microscopy`, 2, 'Urinalysis', 'recall', 2,
          'What do red cell casts in the urine indicate?',
          [
            'Bleeding from the bladder wall',
            'Bleeding that began in the glomeruli of the kidney',
            'A sample contaminated with menstrual blood',
            'A stone in the ureter',
          ],
          1,
          'Casts are formed inside kidney tubules, so red cells trapped in a cast entered the urine in the kidney, typically through inflamed glomeruli. Bleeding from the bladder or ureter gives red cells without casts.',
          ['lab.urine-microscopy', 'cond.glomerulonephritis', 'find.hematuria'], [TIETZ]),
        check(`${ASSESS}.urinalysis-and-urine-microscopy`, 3, 'Urinalysis', 'decision', 2,
          'An 84-year-old care home resident with no urinary symptoms, no fever and no change in behaviour has a dipstick positive for leukocyte esterase and nitrite. What is the best interpretation?',
          [
            'Bacteria and white cells in the urine without symptoms are common at this age and do not by themselves establish a urinary infection',
            'This proves a urinary tract infection that must be treated at once',
            'The result indicates a kidney stone',
            'The result shows the kidneys are failing',
          ],
          0,
          'Asymptomatic bacteriuria is common in older adults and in people with catheters; a urinary infection is diagnosed from symptoms supported by the urine findings. Treating a dipstick alone exposes people to antibiotics without benefit.',
          ['lab.urinalysis', 'find.pyuria', 'cond.urinary-tract-infection', 'drug.antibiotics-urinary'], [CAUTI, UTI_IDSA]),
      ],
      summary: [
        'Collect a clean, fresh sample; squamous cells mean contamination.',
        'The blood pad detects heme, the protein pad mainly albumin, leukocyte esterase white cells and nitrite some bacteria.',
        'Casts come from the kidney: red cell casts glomerular, white cell casts inflammatory, muddy brown casts tubular injury.',
      ],
    },

    // 6 ─ electrolytes
    {
      id: `${ASSESS}.electrolytes-and-the-metabolic-panel`,
      title: 'Electrolytes and the metabolic panel',
      objectives: [
        'Read a basic metabolic panel systematically and say what each value reflects.',
        'Explain why sodium reflects water balance and why potassium is the most urgent value.',
        'Recognize a sample artefact before acting on an unexpected result.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'A panel is a set of clues',
          body: [
            'The [[panel.bmp|basic metabolic panel]] reports sodium, potassium, chloride, bicarbonate, urea, creatinine and glucose, often with calcium. Read it in a fixed order every time, and compare with previous results.',
            'A useful order is by urgency: potassium, then sodium, then bicarbonate and the anion gap, then urea and creatinine, then glucose and calcium.',
            'Laboratory reference ranges differ slightly between laboratories; use the range printed with the result.',
          ],
        },
        {
          title: 'Sodium is about water',
          body: [
            '[[lab.sodium|Sodium]] is reported as a concentration, so it tells you about the ratio of sodium to water, not about how much sodium is in the body. A low sodium nearly always means too much water relative to sodium ([[cond.hyponatremia|hyponatremia]]); a high sodium means too little water ([[cond.hypernatremia|hypernatremia]]).',
            'The amount of sodium in the body shows instead as volume: too little as [[find.hypovolemia|hypovolemia]], too much as [[find.edema|edema]]. A patient can have a low sodium concentration while carrying far too much total sodium, as in heart failure.',
            'Very high glucose pulls water out of cells and dilutes sodium, so the sodium reads low without a true water excess. [[lab.osmolality|Measured osmolality]] helps sort out such cases ([[phys.osmolality-and-tonicity|osmolality and tonicity]]).',
            'Sodium that changes fast, in either direction, affects the brain, because brain cells swell or shrink. This is also why correction is controlled rather than rushed.',
          ],
        },
        {
          title: 'Potassium is about the heart',
          body: [
            'Almost all the body\'s potassium is inside cells; the blood level is the small visible part and is held in a narrow range ([[lab.potassium|potassium]], [[phys.potassium-balance|potassium balance]]).',
            'The kidney excretes most potassium, so levels rise when GFR is low, when aldosterone is blocked ([[spironolactone]], ACE inhibitors) and when potassium leaves cells (acidosis, tissue damage, lack of insulin). High potassium can cause fatal rhythm disturbances with few warning symptoms ([[hyperkalemia]]).',
            'Levels fall with diuretics, vomiting and diarrhea ([[cond.hypokalemia|hypokalemia]]); low magnesium often accompanies and sustains a low potassium ([[cond.hypomagnesemia|hypomagnesemia]]).',
            'Always ask whether the sample is real. Red cells broken during a difficult blood draw release potassium (hemolysis), giving a falsely high result. Laboratories usually flag it. An unexpected high potassium in a patient with any risk is still treated as real until a repeat and an ECG say otherwise.',
          ],
        },
        {
          title: 'Bicarbonate, the gap and the rest',
          body: [
            'A low [[lab.bicarbonate|bicarbonate]] usually signals a [[find.metabolic-acidosis|metabolic acidosis]] (occasionally it is compensation for long-standing over-breathing). Failing kidneys cannot excrete the daily acid load ([[phys.renal-acid-base|renal acid excretion]]).',
            'The [[lab.anion-gap|anion gap]], sodium minus chloride and bicarbonate, shows whether an unmeasured acid is present (lactate, ketones, toxins, the acids of advanced kidney failure) or whether bicarbonate has simply been lost, as in diarrhea or [[cond.renal-tubular-acidosis|renal tubular acidosis]]. A blood gas completes the picture ([[panel.abg|arterial blood gas]]).',
            'Urea and creatinine were the subject of the previous lesson. Calcium and [[lab.phosphate|phosphate]] become abnormal in advanced [[cond.chronic-kidney-disease|chronic kidney disease]], which retains phosphate and fails to activate vitamin D.',
          ],
        },
      ],
      activity: {
        id: 'tool.lab-explorer',
        prompt:
          'Open the basic metabolic panel in the lab explorer. Read the pages for sodium and potassium and list, for each, two causes of a falsely abnormal result that arise from the sample rather than the patient.',
      },
      checks: [
        check(`${ASSESS}.electrolytes-and-the-metabolic-panel`, 1, 'Electrolytes', 'interpretation', 2,
          'A patient with heart failure and swollen legs has a blood sodium below the reference range. What does the low sodium concentration tell you?',
          [
            'The body contains too little sodium, so salt should be given',
            'The kidneys are excreting too much sodium',
            'There is more water relative to sodium; total body sodium is actually increased, as the edema shows',
            'The result must be a laboratory error because edema means high sodium',
          ],
          2,
          'Sodium concentration reflects water relative to sodium. In heart failure both are retained, water more so, giving a low concentration despite excess total sodium. Giving salt would worsen the overload.',
          ['lab.sodium', 'cond.hyponatremia', 'find.edema', 'phys.sodium-balance'], [OPENSTAX, HYPONA]),
        check(`${ASSESS}.electrolytes-and-the-metabolic-panel`, 2, 'Electrolytes', 'safety', 2,
          'The laboratory telephones an unexpectedly high potassium in a patient with chronic kidney disease who takes an ACE inhibitor. The sample is not flagged as hemolysed. What is the safest approach?',
          [
            'Assume it is a sampling error and recheck at the next routine blood test',
            'Treat it as real: assess the patient, record an ECG and escalate urgently while a repeat sample is sent',
            'Wait for symptoms before doing anything',
            'Encourage the patient to drink more water and review in a week',
          ],
          1,
          'This patient has two reasons for true hyperkalemia, and dangerous rhythm changes can occur without symptoms, so the result is acted on while it is confirmed. Dismissing it as artefact is reasonable only when the sample is clearly hemolysed and the patient has no risk.',
          ['lab.potassium', 'hyperkalemia', 'phys.potassium-balance', 'tool.ecg-12-lead'], [HYPERK]),
        check(`${ASSESS}.electrolytes-and-the-metabolic-panel`, 3, 'Electrolytes', 'recall', 2,
          'What is the anion gap used for?',
          [
            'To estimate the glomerular filtration rate',
            'To measure how concentrated the urine is',
            'To correct the sodium for a high glucose',
            'To tell whether a metabolic acidosis is due to an added unmeasured acid or to loss of bicarbonate',
          ],
          3,
          'A raised gap means an unmeasured acid such as lactate or ketones is present; a normal gap with low bicarbonate points to bicarbonate loss from the gut or kidney. It is calculated from sodium, chloride and bicarbonate.',
          ['lab.anion-gap', 'find.metabolic-acidosis', 'lab.bicarbonate', 'cond.renal-tubular-acidosis'], [TIETZ]),
      ],
      summary: [
        'Read the panel in a fixed order, starting with potassium, and compare with earlier results.',
        'Sodium concentration reflects water balance; total body sodium shows as volume.',
        'Potassium is the urgent value: check for sample artefact, but act on an unexpected high result in a patient at risk.',
      ],
    },
  ],
};

// ─── Course 3: Common kidney and urinary conditions ─────────────────────────
const COMMON_CONDITIONS: ModuleCourse = {
  id: COMMON,
  system: 'renal',
  title: 'Common kidney and urinary conditions',
  summary:
    'The kidney and urinary problems met most often in the community, the ambulance and the ward: infection, stones, retention and obstruction, chronic kidney disease, diabetic and hypertensive damage, and the two classic glomerular syndromes.',
  audience:
    'Students, EMTs, paramedics, nurses and physicians. Assumes the Foundations and Assessment courses or equivalent knowledge.',
  level: 'core',
  prerequisites: [FOUND, ASSESS],
  sources: [OPENSTAX, KDIGO_CKD, KDIGO_GLOM, KDIGO_DM, KDIGO_BP, UTI_IDSA, CAUTI, STONES_MED, STONES_SURG],
  review: 'draft',
  lessons: [
    // 1 ─ UTI and pyelonephritis
    {
      id: `${COMMON}.urinary-tract-infection-and-pyelonephritis`,
      title: 'Urinary tract infection and pyelonephritis',
      objectives: [
        'Distinguish infection of the bladder from infection of the kidney by symptoms and signs.',
        'Explain what makes a urinary infection complicated and why that changes management.',
        'Recognize when a urinary infection is causing sepsis or sits behind an obstruction.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'How infection gets in',
          body: [
            'Urine in the bladder is normally free of significant bacterial growth. Most infections are ascending: bowel bacteria, most often Escherichia coli, colonise the skin around the urethra, enter the bladder and multiply.',
            'The defences are mechanical: regular, complete emptying flushes bacteria out, and the valve where each ureter enters the bladder stops urine flowing back up. Anything that leaves urine standing, such as incomplete emptying, obstruction or a catheter, undermines them.',
            'The short female [[anat.urethra|urethra]] explains why bladder infection is far more common in women. In men it is uncommon enough that an underlying cause, such as prostate enlargement, is looked for.',
          ],
        },
        {
          title: 'Cystitis: the bladder',
          body: [
            'Infection confined to the bladder causes [[find.dysuria|dysuria]], [[find.urinary-frequency-and-urgency|frequency and urgency]], discomfort above the pubic bone and sometimes visible blood. There is no fever and no flank pain ([[cond.urinary-tract-infection|urinary tract infection]]).',
            'In an otherwise healthy woman who is not pregnant, typical symptoms make the diagnosis likely enough that many guidelines allow treatment without a culture. Vaginal discharge or irritation points instead toward a genital infection ([[cond.chlamydia-and-gonorrhea|chlamydia and gonorrhea]]).',
            'Treatment is a short course of an antibiotic chosen from local guidance, because resistance differs by region ([[drug.antibiotics-urinary|antibiotics for urinary tract infection]]).',
            'Bacteria in the urine of a person with no symptoms are generally not treated. Pregnancy and planned urological surgery are the usual exceptions.',
          ],
        },
        {
          title: 'Pyelonephritis: the kidney',
          body: [
            'When infection reaches the kidney the patient is systemically unwell: fever, shivering, [[find.flank-pain|flank pain]], nausea and vomiting, with tenderness at the costovertebral angle. Bladder symptoms may or may not be present ([[cond.pyelonephritis|pyelonephritis]]).',
            'Urine is sent for culture before antibiotics so that treatment can be matched to the organism ([[lab.susceptibility-testing|susceptibility testing]]). White cell casts, if seen, confirm that the inflammation is in the kidney.',
            'Many patients can be treated at home with tablets. Those who cannot keep fluids down, are pregnant, are very unwell or are not improving are treated in hospital.',
            'Older adults may present with confusion, falls or simply being "off" rather than with fever and pain. That makes diagnosis harder in both directions: infection is missed, and other illnesses are wrongly blamed on a positive urine test.',
          ],
        },
        {
          title: 'Complicated infection and the dangerous combinations',
          body: [
            'An infection is called complicated when something makes failure or spread more likely: male sex, pregnancy, a catheter, a stone or obstruction, diabetes, a weakened immune system, a transplanted kidney or abnormal anatomy. These call for culture, a broader look for the cause and usually longer treatment.',
            'Urinary infection is one of the commonest sources of [[cond.sepsis|sepsis]]. Low blood pressure, a fast pulse, fast breathing, new confusion or mottled skin with a urinary source need immediate escalation, cultures ([[lab.blood-culture|blood culture]]) and early antibiotics ([[proc.sepsis-screening|sepsis screening]]).',
            'Infection above a blockage is an emergency of its own. Antibiotics penetrate poorly into an undrained, infected system; the kidney must be drained urgently ([[proc.nephrostomy|nephrostomy or ureteral stent]]). Suspect it when a patient with a known or likely stone has a fever, or when pyelonephritis fails to improve; imaging settles it ([[proc.renal-ultrasound|ultrasound]]).',
            'With a catheter in place, bacteria in the urine are almost universal after a few weeks. Cloudy or smelly urine alone is not an infection. The most effective prevention is not having a catheter that is not needed ([[proc.urinary-catheterization|urinary catheterization]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.urinalysis-trainer',
        prompt:
          'In the urinalysis trainer, find a sample showing lower urinary infection and one that is contaminated. List the features that separate them, and decide what you would still need to know about the patient before calling it an infection.',
      },
      checks: [
        check(`${COMMON}.urinary-tract-infection-and-pyelonephritis`, 1, 'Urinary infection', 'interpretation', 1,
          'Which feature best separates pyelonephritis from simple cystitis?',
          [
            'Fever with flank pain and costovertebral angle tenderness',
            'Burning on passing urine',
            'Passing urine frequently',
            'A positive leukocyte esterase pad',
          ],
          0,
          'Systemic illness with flank pain and tenderness places the infection in the kidney. Dysuria, frequency and white cells in the urine occur in both, so they do not separate the two.',
          ['cond.pyelonephritis', 'cond.urinary-tract-infection', 'find.costovertebral-angle-tenderness'], [UTI_IDSA]),
        check(`${COMMON}.urinary-tract-infection-and-pyelonephritis`, 2, 'Urinary infection', 'safety', 2,
          'A patient being treated for a ureteric stone develops a fever of 39 °C, shivering and a fast pulse. Why is this an emergency?',
          [
            'Fever makes the stone grow rapidly',
            'It means the stone has passed into the bladder',
            'Infection behind an obstruction cannot be cleared by antibiotics alone and can rapidly cause sepsis; the kidney needs urgent drainage',
            'It indicates an allergic reaction to pain relief',
          ],
          2,
          'An obstructed, infected kidney behaves like an undrained abscess: urgent decompression with a nephrostomy or stent plus antibiotics is needed, and definitive stone treatment waits until the infection has settled.',
          ['cond.kidney-stones', 'cond.pyelonephritis', 'cond.obstructive-uropathy', 'proc.nephrostomy', 'cond.sepsis'], [STONES_SURG]),
        check(`${COMMON}.urinary-tract-infection-and-pyelonephritis`, 3, 'Urinary infection', 'decision', 2,
          'A patient with a long-term urinary catheter has cloudy urine that grows bacteria. There is no fever, no pain, no new confusion and observations are normal. What is the generally recommended approach?',
          [
            'Start antibiotics immediately and continue for as long as the catheter stays in',
            'Give a diuretic to flush the bladder',
            'Send the patient for an urgent CT scan',
            'Do not treat with antibiotics on this basis; review whether the catheter is still needed',
          ],
          3,
          'Bacteriuria is expected with long-term catheters and, without symptoms or signs of infection, treating it does not help and promotes resistance. Removing unnecessary catheters is the main preventive step.',
          ['proc.urinary-catheterization', 'cond.urinary-tract-infection', 'drug.antibiotics-urinary'], [CAUTI]),
      ],
      summary: [
        'Cystitis causes bladder symptoms without fever; pyelonephritis adds fever, flank pain and systemic illness.',
        'Complicating factors (male sex, pregnancy, catheter, obstruction, diabetes, immune suppression) call for culture and a search for the cause.',
        'Fever with an obstructed kidney, or any sign of sepsis, needs immediate escalation and drainage.',
      ],
    },

    // 2 ─ stones
    {
      id: `${COMMON}.kidney-stones-and-renal-colic`,
      title: 'Kidney stones and renal colic',
      objectives: [
        'Describe the typical pain of a ureteric stone and explain where it comes from.',
        'Name the conditions that must not be mistaken for renal colic.',
        'Outline assessment, pain relief, imaging and the reasons for urgent urological referral.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'How stones form and why they hurt',
          body: [
            'Stones form when urine holds more of a salt than it can keep dissolved and crystals grow. Most contain calcium, usually calcium oxalate; others are uric acid, infection-related (struvite) or, rarely, cystine ([[cond.kidney-stones|kidney stones]]).',
            'Low urine volume is the commonest contributor. Others include high urinary calcium ([[cond.hyperparathyroidism|hyperparathyroidism]] is one cause), high uric acid ([[cond.gout|gout]]), bowel disease and some medicines.',
            'A stone sitting in the kidney is usually painless. Pain begins when it enters the [[anat.ureters|ureter]] and blocks it: pressure rises behind the stone and stretches the ureter and the capsule of the kidney.',
          ],
        },
        {
          title: 'Recognizing renal colic',
          body: [
            'Sudden, severe [[find.flank-pain|flank pain]] that comes in waves and spreads toward the groin or genitals as the stone descends. The patient cannot find a comfortable position and moves about, unlike a patient with peritonitis, who lies still.',
            'Nausea and vomiting are common. As the stone nears the bladder it can cause frequency and urgency. The urine usually contains blood, visible or on dipstick ([[find.hematuria|hematuria]]), but its absence does not exclude a stone.',
            'Stones lodge at the three narrow points of the ureter. Small stones, up to about 5 mm, usually pass on their own; the larger the stone, the less likely that is.',
          ],
        },
        {
          title: 'What else it could be',
          body: [
            'In an older adult with sudden flank or back pain, especially with low blood pressure or no history of stones, a leaking abdominal aortic aneurysm must be considered first; see also [[aortic-dissection|aortic dissection]].',
            'Other mimics: [[cond.pyelonephritis|pyelonephritis]], appendicitis, gallbladder disease ([[cond.acute-cholecystitis|acute cholecystitis]]), [[cond.ectopic-pregnancy|ectopic pregnancy]] in anyone who could be pregnant, and [[cond.testicular-torsion|testicular torsion]] when pain is felt in the groin or scrotum.',
            'Two checks therefore belong in every assessment: a pregnancy test where relevant, and a careful look at vital signs and the abdomen before the label "just a stone" is accepted.',
          ],
        },
        {
          title: 'Assessment and treatment in outline',
          body: [
            'Pain relief comes first. [[drug.nsaids|NSAIDs]] work well in renal colic when there is no reason to avoid them (reduced kidney function is one); opioids are added or used instead when needed, under local protocol. Fluids are given for dehydration or vomiting; forcing fluids does not push a stone out.',
            'Tests: urinalysis, kidney function, and markers of infection if febrile. A low-dose [[proc.ct-kidneys-ureters-bladder|non-contrast CT]] is the most accurate imaging for stones; [[proc.renal-ultrasound|ultrasound]] avoids radiation and is preferred first in pregnancy and often in children and young adults, showing the swelling of the kidney ([[cond.obstructive-uropathy|hydronephrosis]]) even when the stone itself is not seen.',
            'Urgent urology involvement is needed for fever or other signs of infection, a single or transplanted kidney, obstruction of both sides, falling kidney function, or pain and vomiting that cannot be controlled.',
            'Stones unlikely to pass, or that have not passed after a period of observation, are removed or broken up ([[proc.lithotripsy|lithotripsy and ureteroscopy]]). Medicines that relax the ureter are offered in some settings for stones in its lower part; trial results are mixed and practice varies.',
            'Afterwards, prevention: for most people the key measure is drinking enough to keep the urine dilute (the AUA guideline advises a urine volume of at least 2.5 L a day), with analysis of the stone guiding anything more specific.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.kidney-stones-and-renal-colic`, 1, 'Kidney stones', 'recall', 1,
          'Which description best fits the pain of a stone in the ureter?',
          [
            'Constant burning felt only when passing urine',
            'Severe flank pain in waves, spreading toward the groin, with a restless patient who cannot get comfortable',
            'Dull central abdominal pain relieved by lying completely still',
            'Painless visible blood in the urine',
          ],
          1,
          'Ureteric obstruction causes severe colicky flank pain radiating to the groin, and patients typically writhe. Lying rigidly still suggests peritonitis, and painless visible hematuria raises concern for a tumor of the urinary tract.',
          ['cond.kidney-stones', 'find.flank-pain', 'anat.ureters'], [STONES_SURG]),
        check(`${COMMON}.kidney-stones-and-renal-colic`, 2, 'Kidney stones', 'safety', 3,
          'A 72-year-old man with no history of stones has sudden severe left flank and back pain, looks pale and has a blood pressure of 92/58 mmHg. What is the most important consideration?',
          [
            'A first kidney stone; give pain relief and arrange outpatient imaging',
            'A urinary infection; send a urine culture',
            'Muscle strain; advise rest',
            'A leaking abdominal aortic aneurysm until proven otherwise; this is a time-critical emergency',
          ],
          3,
          'A first episode of "renal colic" in an older adult with low blood pressure must be treated as a possible ruptured aortic aneurysm, which is rapidly fatal if missed. Stones do not by themselves cause shock.',
          ['find.flank-pain', 'cond.kidney-stones', 'aortic-dissection', 'cond.hemorrhagic-shock'], [OPENSTAX]),
        check(`${COMMON}.kidney-stones-and-renal-colic`, 3, 'Kidney stones', 'decision', 2,
          'A pregnant woman has typical renal colic. Which imaging test is generally used first?',
          [
            'Ultrasound of the kidneys and bladder',
            'Non-contrast CT',
            'CT with intravenous contrast',
            'Plain abdominal X-ray',
          ],
          0,
          'Ultrasound avoids ionising radiation and is the usual first test in pregnancy, even though it is less sensitive than CT for the stone itself. Some widening of the collecting system is normal in pregnancy, which makes interpretation harder.',
          ['proc.renal-ultrasound', 'proc.ct-kidneys-ureters-bladder', 'cond.kidney-stones'], [STONES_SURG]),
      ],
      summary: [
        'A stone hurts when it obstructs the ureter: sudden, severe, colicky flank pain spreading to the groin.',
        'Exclude the dangerous mimics, above all an aortic aneurysm in older adults and ectopic pregnancy.',
        'Fever, a single kidney, bilateral obstruction, falling function or uncontrolled symptoms need urgent urology.',
      ],
    },

    // 3 ─ retention and obstruction
    {
      id: `${COMMON}.urinary-retention-and-obstruction`,
      title: 'Urinary retention and obstruction',
      objectives: [
        'Recognize acute urinary retention and list its common causes and triggers.',
        'Explain how obstruction anywhere in the urinary tract can injure the kidneys.',
        'Describe the first steps: bladder scan, drainage, and what to monitor afterwards.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Acute retention',
          body: [
            'A person with [[cond.urinary-retention|acute urinary retention]] has a painful, full bladder and cannot pass urine. The lower abdomen is distended, tender and dull to percussion. It is among the most common urological emergencies, mostly in older men.',
            'The usual background is an enlarged prostate ([[cond.benign-prostatic-hyperplasia|benign prostatic hyperplasia]]). The trigger is often something added: constipation, a urinary infection, alcohol, an operation or anaesthetic, immobility or pain.',
            'Medicines are frequent triggers: those with anticholinergic effects (some antihistamines, antidepressants and bladder medicines), opioids, and decongestants that tighten the bladder neck.',
            'In women, and in anyone with new back pain, leg weakness or numbness, think of a neurological cause ([[cond.cauda-equina-syndrome|cauda equina syndrome]], [[cond.spinal-cord-injury|spinal cord injury]], [[cond.multiple-sclerosis|multiple sclerosis]]).',
          ],
        },
        {
          title: 'Chronic retention',
          body: [
            'Chronic retention develops slowly and is often painless. The bladder is large and never empties; the patient may notice a weak stream, a feeling of incomplete emptying, wetting at night or constant dribbling (overflow).',
            'Because pressure in the bladder stays high, it is transmitted up both ureters. This silent back-pressure can damage both kidneys before the patient seeks help.',
            'A person with a floppy or uncoordinated bladder from nerve disease has the same risk ([[cond.neurogenic-bladder|neurogenic bladder]]).',
          ],
        },
        {
          title: 'Obstruction and the kidney',
          body: [
            'A blockage at any level, from the renal pelvis to the tip of the urethra, raises pressure upstream. The collecting system widens ([[cond.obstructive-uropathy|hydronephrosis]]), filtration falls, and with time kidney tissue is lost.',
            'Kidney function as a whole falls only if both kidneys are affected, or the only working kidney. That means a blockage at or below the bladder, blockage of both ureters (for example by a pelvic tumor), or one blocked ureter in a person with a single kidney.',
            'Obstruction is the most readily reversible cause of [[cond.acute-kidney-injury|acute kidney injury]], so it is looked for early in every case. [[proc.renal-ultrasound|Ultrasound]] shows the widened system; a [[proc.bladder-scan|bladder scan]] shows whether the bladder is the level.',
          ],
        },
        {
          title: 'First steps and aftercare',
          body: [
            'Confirm with a bladder scan where available, then drain the bladder with a urethral catheter ([[proc.urinary-catheterization|urinary catheterization]]). Record the volume drained: it confirms the diagnosis and guides what follows. If a urethral catheter cannot be passed, a specialist places one through the lower abdominal wall.',
            'Blockage above the bladder is relieved by a [[proc.nephrostomy|nephrostomy or ureteral stent]].',
            'After a long-standing obstruction is relieved, the kidneys may pass very large volumes for a day or two (post-obstructive diuresis) while they shed retained salt, water and urea and recover their concentrating ability. Urine output, weight, blood pressure and electrolytes are watched, and losses replaced only as far as needed.',
            'Some blood in the urine after rapid drainage of a very full bladder is common and usually settles. Then the cause is addressed: review medicines, treat constipation and infection, and assess the prostate.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.urinary-retention-and-obstruction`, 1, 'Retention and obstruction', 'decision', 1,
          'An elderly man has passed no urine for 12 hours and has severe lower abdominal pain with a tender swelling above the pubic bone. What is the most useful first test?',
          [
            'A blood test for eGFR',
            'A urine culture',
            'A bladder scan to measure the volume of urine in the bladder',
            'A kidney biopsy',
          ],
          2,
          'A bladder scan confirms retention at the bedside in seconds and separates it from a failure to make urine, so drainage is not delayed. Blood tests are still needed afterwards to see whether the kidneys have been affected.',
          ['cond.urinary-retention', 'proc.bladder-scan', 'proc.urinary-catheterization'], [OPENSTAX]),
        check(`${COMMON}.urinary-retention-and-obstruction`, 2, 'Retention and obstruction', 'interpretation', 2,
          'A patient with two healthy kidneys has a stone completely blocking the left ureter. What usually happens to the blood creatinine?',
          [
            'It rises to very high levels within hours',
            'It changes little, because the other kidney maintains overall filtration',
            'It falls, because less urine is made',
            'It is unaffected only if the stone is on the right',
          ],
          1,
          'Overall kidney function falls significantly only when both kidneys, or a single functioning kidney, are obstructed. A normal creatinine therefore does not exclude a blocked kidney, which can still be damaged or infected.',
          ['cond.obstructive-uropathy', 'cond.kidney-stones', 'lab.creatinine'], [OPENSTAX]),
        check(`${COMMON}.urinary-retention-and-obstruction`, 3, 'Retention and obstruction', 'safety', 2,
          'After catheter drainage of 1.8 L from a chronically obstructed bladder, a patient with a raised creatinine starts passing more than 300 mL of urine an hour. What should be monitored closely?',
          [
            'Nothing; a high output simply shows recovery',
            'Only the colour of the urine',
            'Blood glucose alone',
            'Urine output, blood pressure, weight and electrolytes, because a post-obstructive diuresis can cause volume depletion and electrolyte loss',
          ],
          3,
          'Relief of prolonged obstruction can be followed by a large diuresis. Usually it is the kidney clearing retained fluid, but it can overshoot and deplete volume, sodium and potassium, so it is watched and replaced judiciously.',
          ['cond.obstructive-uropathy', 'find.polyuria', 'proc.fluid-balance-monitoring', 'find.hypovolemia'], [OPENSTAX]),
      ],
      summary: [
        'Acute retention is a painful full bladder, usually from prostate enlargement plus a trigger such as a medicine, constipation or surgery.',
        'Obstruction injures the kidney by back-pressure; overall function falls when both kidneys or a single kidney are affected.',
        'Scan, drain, record the volume, then watch for post-obstructive diuresis and treat the cause.',
      ],
    },

    // 4 ─ CKD
    {
      id: `${COMMON}.chronic-kidney-disease-and-its-stages`,
      title: 'Chronic kidney disease and its stages',
      objectives: [
        'Define chronic kidney disease and stage it by eGFR and albuminuria.',
        'Explain why albuminuria matters as much as eGFR for risk.',
        'List the measures that slow progression and the complications to look for as function falls.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Definition',
          body: [
            '[[cond.chronic-kidney-disease|Chronic kidney disease]] (CKD) is an abnormality of kidney structure or function that has been present for more than three months and has implications for health.',
            'In practice that means an eGFR below 60 mL/min/1.73 m², or a marker of kidney damage with any eGFR: most often albumin in the urine, but also persistent blood of kidney origin, an abnormal scan (such as [[cond.polycystic-kidney-disease|polycystic kidneys]]) or a kidney transplant.',
            'The three-month rule is what separates it from [[cond.acute-kidney-injury|acute kidney injury]]. A single low eGFR is repeated before the label is applied.',
            'The commonest causes worldwide are diabetes and high blood pressure; others include [[cond.glomerulonephritis|glomerular disease]], inherited disease, long-standing obstruction and repeated kidney injury.',
          ],
        },
        {
          title: 'Two axes: G and A',
          body: [
            'KDIGO stages CKD on two scales, together with the cause. The G category is the [[lab.egfr|eGFR]]: G1 90 or more, G2 60–89, G3a 45–59, G3b 30–44, G4 15–29, G5 below 15.',
            'The A category is the urine albumin-to-creatinine ratio ([[lab.uacr|UACR]]): A1 below 30 mg/g (about 3 mg/mmol), A2 30–300 mg/g, A3 above 300 mg/g.',
            'Both predict outcome independently. A person at G2 A3 has a higher risk of progression and of heart disease than someone at G3a A1. Albumin in the urine is a sign of damaged, high-pressure glomeruli and of unhealthy blood vessels throughout the body ([[find.proteinuria|proteinuria]]).',
            'G1 and G2 count as CKD only when a marker of damage is present. G5 is kidney failure; when dialysis or a transplant is needed it is called [[cond.end-stage-kidney-disease|end-stage kidney disease]].',
          ],
        },
        {
          title: 'Slowing it down',
          body: [
            'Most people with CKD are more likely to die of heart and vascular disease than to reach dialysis, so care aims at both the kidney and the cardiovascular risk.',
            'Blood pressure control. KDIGO suggests a systolic target below 120 mmHg using standardized measurement, where tolerated; other guidelines set higher targets, and the choice is individualized.',
            'An ACE inhibitor (for example [[lisinopril]]) or an angiotensin receptor blocker when albuminuria is present, and an SGLT2 inhibitor (for example [[empagliflozin]]) for many patients: both lower pressure inside the glomerulus and slow loss of function. A small early fall in eGFR on starting them is expected.',
            'Good control of diabetes, a statin for most adults with CKD, not smoking, and avoiding kidney injury: care with [[drug.nsaids|NSAIDs]], dehydration and contrast, and "sick day" advice where local practice uses it.',
          ],
        },
        {
          title: 'What goes wrong as function falls',
          body: [
            'Complications appear mostly from G3b onward and are looked for with regular blood tests.',
            'Anemia, because the kidney makes less erythropoietin ([[find.anemia|anemia]], [[drug.erythropoiesis-stimulating-agents|erythropoiesis-stimulating agents]]). Bone and mineral disease, because phosphate is retained and vitamin D is not activated, which drives the parathyroid glands ([[cond.hyperparathyroidism|hyperparathyroidism]], [[drug.phosphate-binders|phosphate binders]]).',
            'Retention of potassium and acid ([[hyperkalemia]], [[find.metabolic-acidosis|metabolic acidosis]]), salt and water ([[find.fluid-overload|volume overload]]) and, late, the symptoms of [[find.uremia|uremia]].',
            'Planning starts well before failure: referral to a kidney specialist, education about [[proc.hemodialysis|hemodialysis]], [[proc.peritoneal-dialysis|peritoneal dialysis]], [[proc.kidney-transplant|transplantation]] and conservative care without dialysis, and protecting arm veins for future [[proc.dialysis-access|dialysis access]].',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.chronic-kidney-disease-and-its-stages`, 1, 'Chronic kidney disease', 'recall', 2,
          'A patient has had an eGFR of about 38 mL/min/1.73 m² and a urine albumin-to-creatinine ratio of 450 mg/g on tests four months apart. How is this staged?',
          [
            'G2 A2',
            'G3a A2',
            'G3b A3',
            'G4 A3',
          ],
          2,
          'An eGFR of 30–44 is G3b and a UACR above 300 mg/g is A3; persistence beyond three months makes it chronic. Reporting both categories matters because each adds to risk.',
          ['cond.chronic-kidney-disease', 'lab.egfr', 'lab.uacr'], [KDIGO_CKD]),
        check(`${COMMON}.chronic-kidney-disease-and-its-stages`, 2, 'Chronic kidney disease', 'interpretation', 2,
          'A patient with diabetes has an eGFR of 85 and a persistently raised urine albumin-to-creatinine ratio. Which statement is correct?',
          [
            'This is chronic kidney disease: persistent albuminuria is a marker of kidney damage even with a preserved eGFR',
            'The kidneys are normal because the eGFR is above 60',
            'Albuminuria matters only once the eGFR falls below 30',
            'This is acute kidney injury',
          ],
          0,
          'CKD is defined by reduced eGFR or by a marker of damage lasting more than three months. Albuminuria is the commonest marker and independently predicts progression and cardiovascular events.',
          ['cond.chronic-kidney-disease', 'cond.diabetic-kidney-disease', 'lab.uacr', 'find.proteinuria'], [KDIGO_CKD, KDIGO_DM]),
        check(`${COMMON}.chronic-kidney-disease-and-its-stages`, 3, 'Chronic kidney disease', 'interpretation', 2,
          'Why does anemia develop in advanced chronic kidney disease?',
          [
            'Red cells are lost through the damaged glomeruli in large numbers',
            'The kidneys destroy red cells as they filter the blood',
            'Iron is filtered into the urine',
            'The kidneys produce less erythropoietin, the hormone that drives red cell production',
          ],
          3,
          'Erythropoietin is made in the kidney, and its production falls as kidney tissue is lost; iron deficiency and inflammation often contribute. Blood loss in the urine is rarely large enough to cause anemia.',
          ['cond.chronic-kidney-disease', 'find.anemia', 'drug.erythropoiesis-stimulating-agents'], [KDIGO_CKD]),
      ],
      summary: [
        'CKD is reduced eGFR or a marker of kidney damage for more than three months, staged by cause, G category and A category.',
        'Albuminuria and eGFR each predict progression and cardiovascular risk.',
        'Blood pressure control, renin–angiotensin blockade, SGLT2 inhibitors and avoiding kidney injury slow progression; anemia, mineral disease, potassium and acid are monitored.',
      ],
    },

    // 5 ─ diabetic and hypertensive
    {
      id: `${COMMON}.diabetic-and-hypertensive-kidney-damage`,
      title: 'Diabetic and hypertensive kidney damage',
      objectives: [
        'Explain how diabetes and high blood pressure damage the glomeruli and small vessels of the kidney.',
        'Describe screening for diabetic kidney disease and its usual course.',
        'Explain why renin–angiotensin blockers and SGLT2 inhibitors protect the kidney, and what to watch when they are started.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The two commonest causes',
          body: [
            'Diabetes and high blood pressure account for the majority of chronic kidney disease in most countries, and they often occur together, each making the other worse.',
            'The kidney is both victim and culprit in high blood pressure: raised pressure damages it, and a damaged kidney retains salt and activates the [[phys.raas|renin–angiotensin–aldosterone system]], raising pressure further.',
          ],
        },
        {
          title: 'Diabetic kidney disease',
          body: [
            'High glucose increases filtration in each glomerulus (hyperfiltration) and raises pressure within it. Over years the filtration barrier thickens and scars and begins to leak albumin; later the eGFR falls ([[cond.diabetic-kidney-disease|diabetic kidney disease]]).',
            'The classic course is therefore: normal tests, then rising albuminuria, then falling eGFR. A sizeable minority lose eGFR without much albuminuria, so both are measured.',
            'Screening is with a [[lab.uacr|urine albumin-to-creatinine ratio]] and [[lab.egfr|eGFR]] at least yearly: from diagnosis in [[cond.type-2-diabetes|type 2 diabetes]], whose onset is uncertain, and from about five years after diagnosis in [[cond.type-1-diabetes|type 1 diabetes]].',
            'Features that suggest another cause and prompt specialist review: blood in the urine with casts, a very rapid fall in eGFR, sudden heavy proteinuria, or kidney disease without any diabetic eye disease in type 1 diabetes ([[proc.diabetic-eye-screening|diabetic eye screening]]).',
          ],
        },
        {
          title: 'Hypertensive damage and the renal arteries',
          body: [
            'Long-standing high pressure thickens and narrows the small arteries and arterioles of the kidney. Glomeruli downstream are starved of flow and scar. The result is slow loss of function, usually with little protein in the urine and small, smooth kidneys on ultrasound.',
            'Severely raised pressure can injure the kidney within days, with blood and protein in the urine and a rising creatinine: one form of hypertensive emergency.',
            'Narrowing of a main renal artery, usually from atherosclerosis, makes that kidney sense low pressure and release renin ([[cond.renal-artery-stenosis|renal artery stenosis]]). Clues are blood pressure that is hard to control, sudden episodes of [[cond.pulmonary-edema|pulmonary edema]], and a marked rise in creatinine after starting an ACE inhibitor.',
          ],
        },
        {
          title: 'Protecting the kidney',
          body: [
            'ACE inhibitors and angiotensin receptor blockers relax the efferent arteriole, lowering pressure inside the glomerulus and reducing albuminuria. They are standard for people with diabetes, high blood pressure and albuminuria. The two classes are not combined with each other.',
            'SGLT2 inhibitors (for example [[empagliflozin]]) block glucose and sodium reabsorption in the [[anat.proximal-tubule|proximal tubule]]. More salt reaches the [[anat.juxtaglomerular-apparatus|juxtaglomerular apparatus]], which responds by narrowing the afferent arteriole, again lowering glomerular pressure. They slow loss of kidney function and reduce heart failure events, in people with and without diabetes.',
            'Both produce a small, early, expected dip in eGFR. Both are usually paused during illnesses with vomiting, diarrhea or poor intake where local "sick day" guidance says so, because the kidney then needs its own defences, and SGLT2 inhibitors carry a risk of [[cond.diabetic-ketoacidosis|ketoacidosis]] during such illness.',
            'After starting or increasing a renin–angiotensin blocker, creatinine and potassium are rechecked within a few weeks. A modest rise in creatinine is accepted; a large rise or [[hyperkalemia]] prompts review and a search for a cause such as volume depletion, NSAIDs or renal artery stenosis.',
            'Blood pressure, glucose, lipids, weight, exercise and smoking are addressed together; kidney protection is one part of reducing overall vascular risk.',
          ],
        },
      ],
      checks: [
        check(`${COMMON}.diabetic-and-hypertensive-kidney-damage`, 1, 'Diabetic and hypertensive kidney disease', 'recall', 1,
          'Which pair of tests is used to screen people with diabetes for kidney disease?',
          [
            'Urine dipstick for glucose and blood glucose',
            'Urine albumin-to-creatinine ratio and eGFR',
            'Kidney ultrasound and urine culture',
            'Blood urea and urine specific gravity',
          ],
          1,
          'Albuminuria is usually the earliest sign and eGFR measures function; both are checked at least yearly. Glucose on a urine dipstick reflects blood glucose (or an SGLT2 inhibitor), not kidney damage.',
          ['cond.diabetic-kidney-disease', 'lab.uacr', 'lab.egfr'], [KDIGO_DM, ADA]),
        check(`${COMMON}.diabetic-and-hypertensive-kidney-damage`, 2, 'Diabetic and hypertensive kidney disease', 'interpretation', 2,
          'How do ACE inhibitors and angiotensin receptor blockers protect the diabetic kidney?',
          [
            'They increase the blood flow through each glomerulus',
            'They lower blood glucose',
            'They relax the efferent arteriole, lowering pressure inside the glomerulus and reducing albumin leak',
            'They block sodium reabsorption in the loop of Henle',
          ],
          2,
          'Angiotensin II tightens the efferent arteriole; blocking it lowers intraglomerular pressure, which reduces albuminuria and slows scarring. The same action explains the small early fall in eGFR when the drug is started.',
          ['phys.raas', 'phys.glomerular-filtration', 'cond.diabetic-kidney-disease', 'lisinopril'], [KDIGO_DM, KDIGO_BP]),
        check(`${COMMON}.diabetic-and-hypertensive-kidney-damage`, 3, 'Diabetic and hypertensive kidney disease', 'decision', 3,
          'Two weeks after starting an ACE inhibitor, an older smoker with vascular disease has a creatinine that has more than doubled. Which underlying condition should be considered?',
          [
            'Narrowing of the renal arteries, which makes filtration depend on angiotensin II',
            'A urinary tract infection',
            'A kidney stone in the bladder',
            'Nephrotic syndrome',
          ],
          0,
          'With renal artery stenosis, pressure beyond the narrowing is low and filtration is maintained by angiotensin II tightening the efferent arteriole; blocking it causes a sharp fall in GFR. Volume depletion and NSAID use produce a similar picture and are checked for as well.',
          ['cond.renal-artery-stenosis', 'phys.raas', 'cond.prerenal-azotemia'], [KDIGO_BP, KDIGO_AKI]),
      ],
      summary: [
        'Diabetes damages glomeruli through hyperfiltration and high intraglomerular pressure; high blood pressure narrows the small vessels.',
        'Screen people with diabetes yearly with UACR and eGFR.',
        'Renin–angiotensin blockers and SGLT2 inhibitors lower glomerular pressure; recheck creatinine and potassium after starting and follow local sick-day guidance.',
      ],
    },

    // 6 ─ nephrotic and nephritic
    {
      id: `${COMMON}.nephrotic-and-nephritic-syndromes`,
      title: 'Nephrotic and nephritic syndromes',
      objectives: [
        'Define the nephrotic and the nephritic syndrome and tell them apart at the bedside and on urine testing.',
        'Explain the main complications of each.',
        'Recognize rapidly progressive glomerulonephritis as an emergency.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two ways a glomerulus can fail',
          body: [
            'The [[anat.glomerulus|glomerular]] barrier can fail in two broad ways. It can become leaky to protein without much inflammation, or it can become inflamed, so that it bleeds and filters less.',
            'The first gives the nephrotic syndrome, the second the nephritic syndrome. Real patients sometimes show features of both, but the two patterns are the starting point for thinking about any glomerular disease.',
          ],
        },
        {
          title: 'Nephrotic: the leaky filter',
          body: [
            'Damage to the podocytes lets large amounts of albumin through. The syndrome is heavy proteinuria (conventionally more than about 3.5 g a day in adults), a low blood [[lab.albumin|albumin]], [[find.edema|edema]] and usually high blood lipids ([[cond.nephrotic-syndrome|nephrotic syndrome]]).',
            'Patients notice swelling, typically around the eyes in the morning and in the legs later in the day, weight gain and foamy urine. Blood pressure and eGFR may be normal at first. The urine is "bland": much protein, few cells.',
            'Edema forms because the diseased kidney retains salt and because low albumin lets fluid leave the capillaries.',
            'Complications: clots in veins, including the leg and renal veins, because clot-controlling proteins are lost in the urine ([[cond.deep-vein-thrombosis|deep vein thrombosis]], [[pulmonary-embolism|pulmonary embolism]]); infections, from loss of antibodies; and acute kidney injury if diuresis is too vigorous.',
            'Causes in adults include diabetes, membranous nephropathy, minimal change disease and focal segmental glomerulosclerosis. A [[proc.kidney-biopsy|kidney biopsy]] is often needed in adults to tell them apart, because treatment differs.',
          ],
        },
        {
          title: 'Nephritic: the inflamed filter',
          body: [
            'Inflammation of the glomeruli breaks capillary walls and blocks filtration. The syndrome is blood in the urine with red cell casts, a falling GFR with reduced urine output, high blood pressure and some edema; protein is present but usually less than in the nephrotic syndrome ([[cond.glomerulonephritis|glomerulonephritis]]).',
            'The urine may look brown, like tea or cola ([[find.hematuria|hematuria]]). Under the microscope the red cells are misshapen and some are packed into casts.',
            'Causes include IgA nephropathy, glomerulonephritis following an infection, [[cond.systemic-lupus-erythematosus|lupus]], [[cond.systemic-vasculitis|vasculitis]] of small vessels and antibodies against the glomerular basement membrane.',
            'Look beyond the kidney: rash, joint pain, sinus or lung symptoms, and coughing blood ([[find.hemoptysis|hemoptysis]]) suggest a disease affecting several organs.',
          ],
        },
        {
          title: 'The emergency, and general care',
          body: [
            'When kidney function falls over days to weeks with a nephritic urine, the pattern is called rapidly progressive glomerulonephritis. Glomeruli are being destroyed and can be saved only by early treatment, so it needs same-day specialist discussion, not a routine referral.',
            'Specific treatment depends on the cause and is decided by specialists, often after biopsy; several causes are treated with medicines that suppress the immune system ([[drug.systemic-corticosteroids|corticosteroids]] and others).',
            'General measures apply to both syndromes: salt restriction and diuretics for edema ([[furosemide]]), blood pressure control, usually an ACE inhibitor or angiotensin receptor blocker to reduce proteinuria, and attention to clot and infection risk.',
            'Misconception: "foamy urine and swollen ankles are a heart or vein problem." They may be, but the same picture with heavy protein on a urine test is the nephrotic syndrome; a dipstick takes a minute and redirects the whole work-up.',
          ],
        },
      ],
      activity: {
        id: 'tool.urinalysis-trainer',
        prompt:
          'In the urinalysis trainer, compare a sample showing glomerular bleeding with one showing heavy protein loss. Note which pads are positive in each and which microscopy finding places the bleeding in the glomerulus.',
      },
      checks: [
        check(`${COMMON}.nephrotic-and-nephritic-syndromes`, 1, 'Glomerular disease', 'recall', 1,
          'Which set of findings defines the nephrotic syndrome?',
          [
            'Blood in the urine, red cell casts and high blood pressure',
            'Fever, flank pain and white cells in the urine',
            'Painless visible hematuria with normal blood tests',
            'Heavy proteinuria, low blood albumin, edema and usually raised lipids',
          ],
          3,
          'The nephrotic syndrome is a protein-leak syndrome. Hematuria with red cell casts and hypertension describes the nephritic pattern, in which inflammation rather than leak dominates.',
          ['cond.nephrotic-syndrome', 'find.proteinuria', 'lab.albumin', 'find.edema'], [KDIGO_GLOM]),
        check(`${COMMON}.nephrotic-and-nephritic-syndromes`, 2, 'Glomerular disease', 'safety', 2,
          'A patient with known nephrotic syndrome develops sudden breathlessness and one-sided calf swelling. Which complication of the syndrome should be suspected?',
          [
            'A urinary tract infection',
            'Venous thrombosis with pulmonary embolism',
            'A kidney stone',
            'Low blood glucose',
          ],
          1,
          'Loss of clot-regulating proteins in the urine and other changes make venous clots, including pulmonary embolism and renal vein thrombosis, a recognized complication, with risk rising as albumin falls.',
          ['cond.nephrotic-syndrome', 'cond.deep-vein-thrombosis', 'pulmonary-embolism'], [KDIGO_GLOM]),
        check(`${COMMON}.nephrotic-and-nephritic-syndromes`, 3, 'Glomerular disease', 'decision', 3,
          'A previously well adult has cola-coloured urine, new high blood pressure, red cell casts and a creatinine that has doubled in ten days. How urgent is this?',
          [
            'Routine: repeat the tests in three months to confirm chronic kidney disease',
            'Not urgent: treat as a urinary infection and review if symptoms persist',
            'Urgent: this fits rapidly progressive glomerulonephritis and needs same-day specialist discussion',
            'Not a kidney problem: refer to a urologist for cystoscopy only',
          ],
          2,
          'A nephritic urine with kidney function falling over days is rapidly progressive glomerulonephritis until proven otherwise; delay costs glomeruli that cannot be recovered. Waiting three months applies to confirming chronic disease, not to an acute decline.',
          ['cond.glomerulonephritis', 'cond.acute-kidney-injury', 'proc.kidney-biopsy', 'lab.urine-microscopy'], [KDIGO_GLOM, KDIGO_AKI]),
      ],
      summary: [
        'Nephrotic: heavy protein loss, low albumin, edema, bland urine; risks are clots and infection.',
        'Nephritic: blood and red cell casts, high blood pressure, falling GFR.',
        'Nephritic urine with rapidly falling function is an emergency that needs same-day specialist input.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [FOUNDATIONS, ASSESSMENT, COMMON_CONDITIONS];

import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Digestive question bank, part A: anatomy, physiology and bedside findings.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * Patients and values are synthetic teaching examples.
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
): Question => ({ id: `digestive.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const TRACT = 'Anatomy of the digestive tract';
const HEPATO = 'Liver, biliary tree and pancreas anatomy';
const CAVITY = 'Abdominal cavity and blood supply';
const MOVING = 'Motility and secretion';
const ABSORB = 'Absorption and nutrition';
const LIVERFN = 'Liver function and bile';
const PAIN = 'Abdominal pain and examination findings';
const BLEED = 'Signs of gastrointestinal bleeding';
const SYMPT = 'Bowel, swallowing and liver signs';

const OPENSTAX = 'src.openstax-ap2e';
const UGIB = 'src.ugib-acg-2021';
const LGIB = 'src.lgib-acg-2023';
const HE = 'src.hepatic-encephalopathy-2014';

const ACUTE_ROLES: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];

export const PART: Question[] = [
  // ─── Anatomy of the digestive tract (5) ───────────────────────────────────
  q(
    'saliva-starts-starch-digestion', TRACT, 'recall', 1,
    'Which nutrient begins to be chemically digested in the mouth by an enzyme in saliva?',
    ['Protein, by pepsin', 'Fat, by bile salts', 'Starch, by salivary amylase', 'Sucrose, by sucrase'],
    2,
    'Saliva from the glands of the [[anat.oral-cavity|mouth]] contains amylase, which starts breaking starch into shorter sugars while food is still being chewed. Pepsin acts in the stomach, bile salts in the small intestine, and sucrase sits on the brush border of the small intestine.',
    ['anat.oral-cavity', 'phys.digestion-and-absorption'], [OPENSTAX],
  ),
  q(
    'parietal-cell-intrinsic-factor', TRACT, 'interpretation', 2,
    'Some years after removal of the whole stomach, a patient who takes no supplements develops anemia with large red cells. Loss of which product of the stomach lining best explains it?',
    ['Pepsinogen from chief cells', 'Gastrin from G cells', 'Mucus from surface cells', 'Intrinsic factor from parietal cells'],
    3,
    'Parietal cells of the [[anat.stomach|stomach]] make acid and intrinsic factor, the protein that vitamin B12 must bind to be absorbed in the terminal ileum. Without it B12 stores slowly run out and a macrocytic anemia follows (see [[lab.vitamin-b12]] and [[lab.mcv]]).',
    ['anat.stomach', 'phys.gastric-secretion', 'lab.vitamin-b12'], [OPENSTAX],
  ),
  q(
    'terminal-ileum-b12-bile-salts', TRACT, 'recall', 2,
    'Surgical removal of the terminal ileum most directly impairs absorption of which pair of substances?',
    ['Iron and calcium', 'Vitamin B12 and bile salts', 'Glucose and amino acids', 'Water and potassium'],
    1,
    'The terminal ileum is the only part of the [[anat.small-intestine|small intestine]] with the specific carriers for the vitamin B12–intrinsic factor complex and for bile salts, so its loss causes B12 deficiency and breaks the [[phys.bile-and-enterohepatic-circulation|enterohepatic circulation]]. Iron and calcium are absorbed mainly in the duodenum and upper jejunum.',
    ['anat.small-intestine', 'phys.bile-and-enterohepatic-circulation', 'phys.digestion-and-absorption'], [OPENSTAX],
  ),
  q(
    'anal-sphincters-voluntary-control', TRACT, 'recall', 1,
    'Which statement about the two anal sphincters is correct?',
    ['Both are smooth muscle under involuntary control', 'Both are skeletal muscle under voluntary control', 'The internal sphincter is involuntary smooth muscle; the external sphincter is voluntary skeletal muscle', 'The internal sphincter is voluntary skeletal muscle; the external sphincter is involuntary smooth muscle'],
    2,
    'The internal sphincter of the [[anat.rectum-and-anus|anal canal]] is a thickening of the gut\'s own smooth muscle and relaxes by reflex when the rectum fills; the external sphincter is skeletal muscle that a person can hold closed until it is convenient to pass stool.',
    ['anat.rectum-and-anus', 'phys.gi-motility'], [OPENSTAX],
  ),
  q(
    'myenteric-plexus-motility', TRACT, 'recall', 2,
    'The myenteric plexus of the enteric nervous system lies between the circular and longitudinal muscle layers of the gut wall. What does it mainly control?',
    ['Secretion of bile by the liver', 'The movements of the gut wall (motility)', 'Conscious sensation of hunger', 'Voluntary control of the external anal sphincter'],
    1,
    'The [[anat.enteric-nervous-system|enteric nervous system]] has two networks: the myenteric plexus between the muscle layers, which mainly drives [[phys.gi-motility|motility]], and the submucosal plexus, which mainly controls secretion and local blood flow. Both can work without the brain, although autonomic nerves adjust them.',
    ['anat.enteric-nervous-system', 'phys.gi-motility'], [OPENSTAX],
  ),

  // ─── Liver, biliary tree and pancreas anatomy (4) ─────────────────────────
  q(
    'liver-dual-blood-supply', HEPATO, 'recall', 1,
    'The liver receives blood from two vessels. Which statement describes them correctly?',
    ['The hepatic vein brings oxygen-rich blood and the portal vein drains the liver', 'The hepatic artery brings most of the blood, and it is rich in nutrients from the gut', 'The portal vein brings most of the blood, carrying absorbed nutrients from the gut; the hepatic artery brings oxygen-rich blood', 'The portal vein and the hepatic artery both carry blood away from the liver'],
    2,
    'The [[anat.portal-venous-system|portal vein]] delivers the larger share of the blood reaching the [[anat.liver|liver]], low in oxygen but rich in what the gut has just absorbed; the hepatic artery supplies oxygen-rich blood. The two mix in the sinusoids and leave through the hepatic veins.',
    ['anat.liver', 'anat.portal-venous-system', 'phys.portal-blood-flow'], [OPENSTAX],
  ),
  q(
    'portosystemic-anastomosis-esophagus', HEPATO, 'interpretation', 2,
    'When pressure in the portal vein rises, blood finds routes around the liver through veins that join the portal and systemic circulations. Enlargement of which of these veins causes the most dangerous bleeding?',
    ['Veins of the lower esophagus and upper stomach', 'Veins around the umbilicus', 'Veins of the lower rectum', 'Veins behind the colon on the posterior abdominal wall'],
    0,
    'All four are portosystemic connections, but the thin-walled veins under the lining of the lower [[anat.esophagus|esophagus]] and upper stomach enlarge into varices that can rupture into the gut (see [[cond.variceal-bleeding]]). Veins around the umbilicus and rectum also enlarge in [[cond.portal-hypertension|portal hypertension]] but rarely bleed as heavily.',
    ['anat.portal-venous-system', 'cond.portal-hypertension', 'cond.variceal-bleeding'], [OPENSTAX, 'src.portal-hypertension-baveno-vii'],
  ),
  q(
    'stone-position-and-jaundice', HEPATO, 'interpretation', 2,
    'A gallstone is stuck in one place in the biliary tree. In which position is it most likely to cause jaundice?',
    ['In the body of the gallbladder', 'In the cystic duct', 'In the common bile duct', 'In the neck of the gallbladder, without pressing on nearby ducts'],
    2,
    'Bile from the liver reaches the duodenum through the hepatic ducts and the common bile duct; the gallbladder and cystic duct are a side branch for storage (see [[anat.biliary-tree]]). A stone in the common bile duct blocks the main route and causes [[find.jaundice|jaundice]], whereas a stone in the cystic duct blocks only the gallbladder and causes pain or [[cond.acute-cholecystitis|cholecystitis]].',
    ['anat.biliary-tree', 'find.jaundice', 'cond.gallstones'], [OPENSTAX],
  ),
  q(
    'pancreatic-head-painless-jaundice', HEPATO, 'interpretation', 2,
    'The head of the pancreas lies in the curve of the duodenum, and the lower common bile duct runs through or behind it. Which finding would a mass in the head of the pancreas therefore be expected to produce first?',
    ['Vomiting of blood', 'Jaundice, often without pain', 'Pain in the left shoulder tip', 'Bright red rectal bleeding'],
    1,
    'A mass in the head of the [[anat.pancreas|pancreas]] can squeeze the common bile duct shut, so conjugated bilirubin backs up into the blood: [[find.jaundice|jaundice]] with dark urine and pale stools, often with little or no pain at first. Jaundice without pain always needs imaging of the bile ducts and pancreas.',
    ['anat.pancreas', 'anat.biliary-tree', 'find.jaundice'], [OPENSTAX],
  ),

  // ─── Abdominal cavity and blood supply (3) ────────────────────────────────
  q(
    'retroperitoneal-organ', CAVITY, 'recall', 2,
    'Which of these organs is retroperitoneal, lying behind the peritoneal cavity against the posterior abdominal wall?',
    ['Stomach', 'Jejunum', 'Transverse colon', 'Pancreas'],
    3,
    'Most of the [[anat.pancreas|pancreas]] lies behind the [[anat.peritoneum|peritoneum]], along with most of the duodenum, the ascending and descending colon, the kidneys and the aorta. This is why disease there can cause back pain and why blood or fluid can collect out of reach of a bedside examination of the peritoneal cavity.',
    ['anat.peritoneum', 'anat.pancreas'], [OPENSTAX],
  ),
  q(
    'irreducible-tender-hernia', CAVITY, 'safety', 2,
    'A person with a long-standing groin hernia now has a lump that is firm, very tender and cannot be pushed back, with vomiting. What is the correct reading of these findings?',
    ['A normal hernia after coughing; advise a support belt', 'Possible strangulation of trapped bowel: an emergency that needs urgent surgical assessment', 'An enlarged lymph node; review in a few weeks', 'A muscle strain; advise rest and pain relief'],
    1,
    'Bowel trapped in a narrow opening of the [[anat.abdominal-wall|abdominal wall]] can lose its blood supply (strangulation) and block ([[cond.bowel-obstruction|obstruction]]). A hernia that becomes painful, tender and irreducible, especially with vomiting, is treated as strangulated until a surgeon says otherwise; repeated forceful attempts to push it back are not a substitute.',
    ['anat.abdominal-wall', 'cond.bowel-obstruction'], [OPENSTAX], ACUTE_ROLES,
  ),
  q(
    'watershed-splenic-flexure', CAVITY, 'interpretation', 3,
    'After a period of very low blood pressure, which part of the colon is most at risk of ischemia because it lies at the border between the territories of the superior and inferior mesenteric arteries?',
    ['The cecum', 'The rectum', 'The region of the splenic flexure', 'The mid-sigmoid colon'],
    2,
    'The superior mesenteric artery supplies the gut as far as the distal transverse colon and the inferior mesenteric artery supplies the rest; where the two territories meet near the splenic flexure, the supply depends on small connecting vessels (see [[anat.mesenteric-circulation]]). Such "watershed" areas are the first to suffer when flow falls. The rectum is protected by an extra supply from the pelvic arteries.',
    ['anat.mesenteric-circulation', 'anat.large-intestine', 'cond.mesenteric-ischemia'], [OPENSTAX],
  ),

  // ─── Motility and secretion (5) ───────────────────────────────────────────
  q(
    'swallow-airway-protection', MOVING, 'recall', 1,
    'During the pharyngeal phase of swallowing, what protects the airway?',
    ['The lower esophageal sphincter closes', 'Breathing pauses, the larynx rises and closes, and the epiglottis folds over its entrance', 'The tongue pushes the food forward against the teeth', 'The cough reflex is triggered with every swallow'],
    1,
    'Once food reaches the pharynx, [[phys.swallowing|swallowing]] is a reflex: the soft palate seals the nose, breathing stops briefly, the vocal cords close and the larynx lifts under the epiglottis. If this timing fails, as after a stroke, food and fluid enter the airway (aspiration).',
    ['phys.swallowing', 'find.dysphagia'], [OPENSTAX],
  ),
  q(
    'peristalsis-versus-segmentation', MOVING, 'recall', 1,
    'Which pattern of movement in the small intestine mainly mixes the contents with digestive juices rather than moving them onward?',
    ['Peristalsis', 'Mass movement', 'The migrating motor complex', 'Segmentation'],
    3,
    'Segmentation is the alternate squeezing of neighbouring rings of circular muscle, which churns the contents back and forth against the absorbing surface. Peristalsis is a travelling wave that pushes contents along, mass movements shift stool through the colon a few times a day, and the migrating motor complex sweeps the empty gut between meals (see [[phys.gi-motility]]).',
    ['phys.gi-motility', 'anat.small-intestine'], [OPENSTAX],
  ),
  q(
    'parietal-cell-three-stimulants', MOVING, 'recall', 2,
    'Which three chemical signals stimulate the parietal cell to secrete acid?',
    ['Secretin, somatostatin and cholecystokinin', 'Insulin, glucagon and somatostatin', 'Acetylcholine, gastrin and histamine', 'Pepsin, bicarbonate and mucus'],
    2,
    'Acetylcholine from the vagus nerve, gastrin from G cells and histamine from neighbouring cells all drive the proton pump of the parietal cell (see [[phys.gastric-secretion]]). This is why [[drug.h2-receptor-antagonists|H2-receptor antagonists]] reduce acid only partly, while [[drug.proton-pump-inhibitors|proton pump inhibitors]] block the final step whatever the stimulus. Somatostatin and secretin reduce acid secretion.',
    ['phys.gastric-secretion', 'drug.h2-receptor-antagonists', 'drug.proton-pump-inhibitors'], [OPENSTAX],
  ),
  q(
    'secretin-bicarbonate-cck-enzymes', MOVING, 'recall', 2,
    'Acidic stomach contents entering the duodenum release secretin. What is the main effect of secretin on the pancreas?',
    ['Secretion of a watery, bicarbonate-rich fluid from the duct cells', 'Release of insulin from the islets', 'Secretion of enzyme-rich fluid from the acinar cells', 'Contraction of the pancreatic duct to stop flow'],
    0,
    'Secretin makes the pancreatic duct cells secrete bicarbonate, which neutralises acid so that the enzymes can work. Enzyme release from the acinar cells, and gallbladder contraction, are mainly driven by cholecystokinin, released when fat and protein reach the duodenum (see [[phys.pancreatic-exocrine-function]] and [[phys.gut-hormones]]).',
    ['phys.pancreatic-exocrine-function', 'phys.gut-hormones'], [OPENSTAX],
  ),
  q(
    'prolonged-vomiting-alkalosis', MOVING, 'interpretation', 2,
    'An adult has vomited stomach contents many times a day for three days. Which pattern of blood results is expected?',
    ['Metabolic acidosis with a high chloride and a high potassium', 'Metabolic alkalosis with a low chloride and a low potassium', 'Respiratory alkalosis with a normal chloride', 'No change, because the kidneys correct the loss immediately'],
    1,
    'Vomit from the stomach carries away hydrochloric acid, so [[lab.bicarbonate|bicarbonate]] rises and [[lab.chloride|chloride]] falls; the loss of fluid then makes the kidneys hold sodium at the expense of [[lab.potassium|potassium]] and acid, which keeps the alkalosis going. Loss of fluid from below the stomach, as in [[find.diarrhea|diarrhea]], tends to do the opposite and cause acidosis.',
    ['phys.vomiting-reflex', 'find.nausea-and-vomiting', 'lab.chloride', 'lab.potassium', 'lab.bicarbonate'], [OPENSTAX, 'src.tietz'],
  ),

  // ─── Absorption and nutrition (3) ─────────────────────────────────────────
  q(
    'fat-absorption-micelles-lymph', ABSORB, 'recall', 2,
    'After a fatty meal, by which route do most absorbed long-chain fats leave the small intestine?',
    ['Dissolved in the blood of the portal vein, straight to the liver', 'Bound to bile salts in the hepatic artery', 'As free fatty acids excreted into the colon', 'Packaged as chylomicrons into lymph vessels, reaching the blood through the thoracic duct'],
    3,
    'Bile salts hold the products of fat digestion in tiny droplets called micelles so they can reach the gut lining; inside the cell they are rebuilt into fats, packaged as chylomicrons and passed into the lymph vessels of the villi (see [[phys.digestion-and-absorption]]). Sugars and amino acids, by contrast, go by the [[anat.portal-venous-system|portal vein]] to the liver.',
    ['phys.digestion-and-absorption', 'phys.bile-and-enterohepatic-circulation'], [OPENSTAX],
  ),
  q(
    'ors-sodium-glucose-cotransport', ABSORB, 'interpretation', 2,
    'Why does oral rehydration solution contain glucose as well as sodium?',
    ['Glucose makes the solution taste better, which is its only purpose', 'Sodium and glucose are absorbed together by a shared carrier, and water follows them', 'Glucose kills the organisms that cause diarrhea', 'Glucose slows the movement of the bowel'],
    1,
    'A carrier in the lining of the small intestine takes up sodium and glucose together, and water follows by osmosis; this carrier keeps working in most infectious [[find.diarrhea|diarrhea]] even while the gut is secreting fluid (see [[phys.intestinal-fluid-transport]]). That is the basis of [[drug.oral-rehydration-solution|oral rehydration solution]]; drinks with too much sugar and too little sodium can draw water into the gut instead.',
    ['phys.intestinal-fluid-transport', 'drug.oral-rehydration-solution', 'cond.gastroenteritis'], [OPENSTAX],
  ),
  q(
    'refeeding-low-phosphate', ABSORB, 'safety', 3,
    'A severely malnourished adult is started on full-strength tube feeding. Two days later they become weak and short of breath. A fall in which blood value is the hallmark of the problem to suspect?',
    ['Sodium', 'Urea', 'Phosphate', 'Bilirubin'],
    2,
    'Feeding after starvation releases insulin, which drives [[lab.phosphate|phosphate]], [[lab.potassium|potassium]] and [[lab.magnesium|magnesium]] into cells; the resulting low phosphate can cause muscle weakness, heart failure and arrhythmias (refeeding syndrome, see [[phys.nutrition-and-energy-balance]]). People at risk are fed cautiously at first, with electrolytes checked and replaced; exact protocols vary between institutions.',
    ['phys.nutrition-and-energy-balance', 'proc.enteral-nutrition', 'proc.parenteral-nutrition', 'lab.phosphate'], [OPENSTAX, 'src.tietz'],
  ),

  // ─── Liver function and bile (3) ──────────────────────────────────────────
  q(
    'inr-before-albumin-acute', LIVERFN, 'interpretation', 3,
    'In a sudden, severe liver injury, which test of the liver\'s synthetic function changes first?',
    ['Albumin falls within hours', 'Alkaline phosphatase rises', 'Albumin and the prothrombin time change at the same moment', 'The prothrombin time (INR) lengthens within a day or so, while albumin is still normal'],
    3,
    'The liver makes both albumin and most clotting factors, but several clotting factors last only hours in the blood whereas albumin lasts weeks, so the [[lab.pt-inr|prothrombin time or INR]] shows a failing liver long before [[lab.albumin|albumin]] falls (see [[phys.liver-metabolism]]). The enzymes AST and ALT show injury to liver cells, not how well the liver is working. Try the patterns in the [[tool.liver-panel-interpreter]].',
    ['phys.liver-metabolism', 'lab.pt-inr', 'lab.albumin', 'tool.liver-panel-interpreter'], [OPENSTAX, 'src.tietz'],
  ),
  q(
    'first-pass-shunting-cirrhosis', LIVERFN, 'interpretation', 3,
    'A drug taken by mouth is normally removed largely on its first pass through the liver. In a person with cirrhosis and blood shunting around the liver, what happens to a usual oral dose?',
    ['Less of it is absorbed from the gut, so its effect is weaker', 'Nothing changes, because the kidneys remove the excess', 'More of it reaches the general circulation, so its effect is stronger and lasts longer', 'It is converted entirely to inactive products in the gut wall'],
    2,
    'Blood from the gut passes through the liver before reaching the rest of the body, and for some drugs most of the dose is removed on that first pass (see [[phys.hepatic-drug-metabolism]]). When [[cond.cirrhosis|cirrhosis]] reduces working liver cells and [[cond.portal-hypertension|portal hypertension]] diverts blood around them, more drug gets through, so sedatives and opioids in particular can have much larger effects than expected.',
    ['phys.hepatic-drug-metabolism', 'cond.cirrhosis', 'cond.portal-hypertension'], [OPENSTAX],
  ),
  q(
    'dark-urine-pale-stool-conjugated', LIVERFN, 'interpretation', 2,
    'A jaundiced patient has dark, tea-coloured urine and pale, clay-coloured stools. What does this combination show?',
    ['Unconjugated bilirubin is high because red cells are breaking down', 'Conjugated bilirubin is not reaching the gut and is spilling into the blood and urine', 'The kidneys are failing to excrete urea', 'The diet contains too little fat'],
    1,
    'Conjugated bilirubin dissolves in water, so when bile cannot drain it appears in the urine and darkens it, while the stools lose the pigments made from bilirubin in the gut and turn pale (see [[phys.bilirubin-metabolism]]). In hemolysis the extra bilirubin is unconjugated and bound to albumin, so it does not enter the urine and the stools stay brown. [[lab.bilirubin]] explains the fractions.',
    ['phys.bilirubin-metabolism', 'find.jaundice', 'lab.bilirubin'], [OPENSTAX, 'src.tietz'],
  ),

  // ─── Abdominal pain and examination findings (4) ──────────────────────────
  q(
    'visceral-pain-midline-vague', PAIN, 'interpretation', 2,
    'Early in an illness of the small intestine or appendix, pain is often felt as a dull ache around the umbilicus that the patient cannot point to with one finger. Why?',
    ['The umbilicus is directly over the diseased organ', 'The pain is imagined rather than real', 'Pain from the gut wall itself travels in visceral nerves, which are poorly localised and are felt in the midline at the level of the organ\'s embryonic origin', 'The abdominal wall muscles are in spasm'],
    2,
    'Stretch or inflammation of a hollow organ gives visceral pain: dull, hard to locate and felt in the midline, with the midgut (small intestine to mid-colon) referring to the area around the umbilicus (see [[find.abdominal-pain]]). When inflammation reaches the lining of the abdominal wall the pain becomes sharp and well localised, as in [[cond.appendicitis|appendicitis]]. Explore the regions in the [[tool.abdominal-pain-map]].',
    ['find.abdominal-pain', 'cond.appendicitis', 'tool.abdominal-pain-map'], [OPENSTAX],
  ),
  q(
    'pain-out-of-proportion-af', PAIN, 'safety', 3,
    'A 76-year-old with atrial fibrillation has sudden, severe abdominal pain. The abdomen is soft with only mild tenderness. Which reading of this mismatch is safest?',
    ['A soft abdomen rules out a surgical cause; give pain relief and discharge', 'Severe pain with few findings suggests loss of blood supply to the bowel until shown otherwise', 'The pain is most likely constipation', 'The mismatch shows the pain is exaggerated'],
    1,
    'Pain out of proportion to the examination is the classic early picture of [[cond.mesenteric-ischemia|mesenteric ischemia]]: the bowel hurts when its blood supply is cut off, but [[find.peritonism|peritonism]] appears only once the wall is dying. Atrial fibrillation is a source of clots that can lodge in the [[anat.mesenteric-circulation|mesenteric arteries]], so this patient needs urgent senior review and imaging of the vessels.',
    ['find.abdominal-pain', 'cond.mesenteric-ischemia', 'anat.mesenteric-circulation'], [OPENSTAX], ACUTE_ROLES,
  ),
  q(
    'rigid-abdomen-lying-still', PAIN, 'interpretation', 1,
    'A patient lies completely still, breathing shallowly, and the abdominal muscles are hard like a board and do not relax. What does this finding indicate?',
    ['Colic from a stone, which makes people lie still', 'Anxiety, which will settle with reassurance', 'A full bladder', 'Generalised peritonitis, often from a perforated organ'],
    3,
    'Involuntary rigidity is the abdominal wall splinting an inflamed [[anat.peritoneum|peritoneum]]; any movement, cough or deep breath hurts, so the patient keeps still (see [[find.peritonism]]). People with colic from a blocked tube, by contrast, tend to writhe and cannot get comfortable. A rigid abdomen points to [[cond.gi-perforation|perforation and peritonitis]] and needs an urgent surgical opinion.',
    ['find.peritonism', 'cond.gi-perforation', 'proc.abdominal-examination'], [OPENSTAX],
  ),
  q(
    'distension-tympanic-versus-shifting-dullness', PAIN, 'interpretation', 2,
    'Two patients have swollen abdomens. In the first, percussion is drum-like (tympanic) all over and bowel sounds are high-pitched. In the second, the flanks are dull and the dull area moves when the patient rolls onto one side. What are the most likely causes?',
    ['Gas-filled obstructed bowel in the first; free fluid (ascites) in the second', 'Ascites in the first; obstructed bowel in the second', 'Obesity in both', 'A full bladder in the first; pregnancy in the second'],
    0,
    'Gas is resonant and fluid is dull. Distended loops of bowel give a tympanic note, with high-pitched sounds in mechanical [[cond.bowel-obstruction|obstruction]]; free fluid sinks to the flanks and shifts with position, the sign called shifting dullness in [[find.ascites|ascites]] (see [[find.abdominal-distension]]). Ultrasound settles doubtful cases.',
    ['find.abdominal-distension', 'find.ascites', 'cond.bowel-obstruction', 'proc.abdominal-examination'], [OPENSTAX],
  ),

  // ─── Signs of gastrointestinal bleeding (3) ───────────────────────────────
  q(
    'coffee-ground-vomit-meaning', BLEED, 'interpretation', 1,
    'A patient vomits dark brown material that looks like coffee grounds. What does this appearance mean?',
    ['The bleeding must be from the colon', 'The patient has swallowed bile', 'Blood has been in contact with stomach acid, so the source is in the upper digestive tract and the bleeding may have slowed or stopped', 'The bleeding is certainly trivial'],
    2,
    'Stomach acid turns the hemoglobin in blood dark brown, giving "coffee-ground" vomit; fresh red [[find.hematemesis|hematemesis]] means blood that has not had time to be altered, usually a faster bleed. Either way the source is above the junction of duodenum and jejunum (see [[cond.upper-gi-bleeding]]), and the appearance does not measure how much blood has been lost.',
    ['find.hematemesis', 'cond.upper-gi-bleeding', 'tool.gi-bleed-triage'], [UGIB],
  ),
  q(
    'melena-source', BLEED, 'interpretation', 1,
    'A patient passes black, sticky, tar-like stool with a strong, offensive smell. Where is the bleeding most likely to be?',
    ['The anal canal', 'The esophagus, stomach or duodenum', 'The sigmoid colon', 'Nowhere: black stool is always caused by iron tablets'],
    1,
    '[[find.melena|Melena]] is blood that has been digested on its way through the gut, so the source is usually in the upper digestive tract, although slow bleeding from the small intestine or right colon can also cause it. Iron and bismuth turn stool black but not tarry or foul-smelling. See [[cond.upper-gi-bleeding]].',
    ['find.melena', 'cond.upper-gi-bleeding', 'proc.digital-rectal-examination'], [UGIB],
  ),
  q(
    'hematochezia-with-shock-upper-source', BLEED, 'decision', 3,
    'A patient passes a large amount of red blood from the rectum and is pale, with a fast pulse and a low blood pressure. Besides the colon, which source must the team consider early?',
    ['Hemorrhoids, because they are the commonest cause of red rectal bleeding', 'The urinary tract', 'None: red blood always comes from the lower bowel', 'A very brisk bleed from the upper digestive tract'],
    3,
    'Blood is a laxative, and a fast bleed from the stomach, duodenum or varices can travel through the gut too quickly to turn black. [[find.hematochezia|Hematochezia]] with an unstable circulation is therefore treated as a possible upper source, which is why upper endoscopy may come first in such patients (see [[cond.lower-gi-bleeding]] and [[proc.upper-endoscopy]]). Practise the reasoning in the [[tool.gi-bleed-triage]].',
    ['find.hematochezia', 'cond.lower-gi-bleeding', 'cond.upper-gi-bleeding', 'tool.gi-bleed-triage'], [LGIB], ACUTE_ROLES,
  ),

  // ─── Bowel, swallowing and liver signs (5) ────────────────────────────────
  q(
    'feculent-vomiting-obstruction', SYMPT, 'interpretation', 2,
    'A patient with a distended abdomen vomits brown, foul-smelling fluid that looks and smells like stool. What does this suggest?',
    ['Bleeding from a stomach ulcer', 'A blockage of the esophagus', 'A long-standing blockage of the lower small intestine or colon', 'A simple stomach upset from food'],
    2,
    'Fluid that stagnates above a blockage low in the bowel becomes overgrown with bacteria and turns brown and foul ("feculent" vomiting), a late sign of [[cond.bowel-obstruction|bowel obstruction]]. A blockage of the stomach outlet gives vomit of undigested food without bile, and one just beyond it gives green, bile-stained vomit (see [[find.nausea-and-vomiting]]).',
    ['find.nausea-and-vomiting', 'cond.bowel-obstruction', 'find.abdominal-distension'], [OPENSTAX],
  ),
  q(
    'diarrhea-warning-features', SYMPT, 'decision', 1,
    'An adult has had loose stools for two days. Which additional finding most clearly means they should be assessed in person rather than managed with fluids at home?',
    ['Mild cramping before each stool', 'Blood in the stool with fever, or signs of dehydration such as dizziness on standing and passing little urine', 'Loss of appetite', 'Stools that are more frequent after meals'],
    1,
    'Most acute [[find.diarrhea|diarrhea]] is self-limiting [[cond.gastroenteritis|gastroenteritis]], and the main risk is loss of water and salts. Blood with fever suggests an invasive infection or inflamed colon, and dizziness on standing or a low urine output shows significant fluid loss; recent antibiotics or a hospital stay should also raise the question of [[cond.c-difficile-infection|C. difficile infection]].',
    ['find.diarrhea', 'cond.gastroenteritis', 'cond.c-difficile-infection', 'drug.oral-rehydration-solution'], [OPENSTAX],
  ),
  q(
    'new-constipation-alarm-features', SYMPT, 'decision', 2,
    'A 62-year-old reports three months of new constipation, with stools that have become narrower, some blood mixed in and unplanned weight loss. What is the right response?',
    ['Recommend more fibre and review in six months', 'Start a daily stimulant laxative and reassure', 'Arrange prompt investigation of the colon', 'Advise that this is a normal change with age'],
    2,
    'A lasting change in bowel habit in an older adult, with blood, weight loss or iron deficiency anemia, is a warning pattern for [[cond.colorectal-cancer|colorectal cancer]] and needs the colon examined, usually by [[proc.colonoscopy|colonoscopy]]. Treating [[find.constipation|constipation]] with [[drug.laxatives|laxatives]] alone would delay the diagnosis.',
    ['find.constipation', 'cond.colorectal-cancer', 'proc.colonoscopy'], [OPENSTAX],
  ),
  q(
    'dysphagia-solids-versus-liquids', SYMPT, 'interpretation', 2,
    'One patient has had difficulty swallowing solids that has slowly worsened until soft food also sticks. Another has had trouble with both solids and liquids from the first day. Which pairing of causes fits best?',
    ['A disorder of muscle movement in the first; a narrowing in the second', 'Both have a narrowing of the esophagus', 'Both have acid reflux only', 'A narrowing of the esophagus in the first; a disorder of its muscle movement in the second'],
    3,
    'A fixed narrowing, such as a stricture or a tumour, stops large solid pieces first and liquids only late; a failure of the muscle wave or of sphincter relaxation affects solids and liquids alike from the start (see [[find.dysphagia]] and [[anat.esophagus]]). Coughing or choking at the start of the swallow points instead to the throat phase of [[phys.swallowing|swallowing]]. Progressive dysphagia needs [[proc.upper-endoscopy|endoscopy]].',
    ['find.dysphagia', 'anat.esophagus', 'phys.swallowing', 'proc.upper-endoscopy'], [OPENSTAX],
  ),
  q(
    'asterixis-not-specific', SYMPT, 'interpretation', 2,
    'A patient with cirrhosis is asked to hold the arms out with the wrists bent back. The hands make irregular, brief downward flaps. Which statement about this sign is correct?',
    ['It is a rhythmic tremor caused by anxiety', 'It is a brief loss of muscle tone that suggests hepatic encephalopathy here, but it also occurs in kidney failure and carbon dioxide retention', 'It proves that the blood ammonia is above a fixed threshold', 'It is seen only in alcohol withdrawal'],
    1,
    '[[find.asterixis|Asterixis]] is a repeated momentary lapse of posture, a sign of a brain affected by a metabolic disturbance. In cirrhosis it supports [[cond.hepatic-encephalopathy|hepatic encephalopathy]], but uremia and a high carbon dioxide level produce it too, so it is read with the history. A blood [[lab.ammonia|ammonia]] level does not grade the encephalopathy.',
    ['find.asterixis', 'cond.hepatic-encephalopathy', 'lab.ammonia'], [HE],
  ),
];

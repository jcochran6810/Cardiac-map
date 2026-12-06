/**
 * Abdominal pain map: a table of which organs lie under each region of the abdomen, which conditions classically
 * cause pain there, where that pain is referred, and a set of synthetic practice vignettes.
 *
 * Education only. Every list is a set of DIFFERENTIALS TO CONSIDER, never a diagnosis: pain site is a weak guide,
 * organs vary in position, and serious disease often presents away from its "classic" site (older adults,
 * pregnancy, immunosuppression and diabetes blunt or shift the pattern).
 *
 * THE MODEL (a lookup table, not a calculation):
 *   - the abdomen is a GRID_ROWS × GRID_COLS grid of nine named regions (column 0 is the PATIENT'S right);
 *   - a quadrant's list is the union of the lists of its lateral regions (QUADRANTS[].causeRegions);
 *   - each cause belongs to exactly one cause group; the quiz asks for the group, not the diagnosis.
 */

export const GRID_ROWS = 3;
export const GRID_COLS = 3;
/** number of answer choices shown for a practice vignette */
export const QUIZ_OPTION_COUNT = 4;

export const DIFFERENTIAL_REMINDER =
  'These are differentials to consider, not a diagnosis. Where the pain is felt narrows the list but never closes it; history, examination and tests decide.';

export const MODEL_OMISSIONS: string[] = [
  'How likely each cause is: the lists are not ranked by probability and carry no numbers.',
  'Age, sex, pregnancy, previous surgery, drugs and other illness, all of which change the list and its order.',
  'Normal variation in organ position (a retrocecal or pelvic appendix, a pregnant uterus pushing the appendix upward).',
  'Atypical presentations: older adults, people with diabetes or on steroids may have little pain or tenderness with serious disease.',
  'Children: the causes and their order differ; this table is for adults.',
  'Examination findings, vital signs, blood tests and imaging, which do most of the work of telling causes apart.',
  'Many rarer causes; the table lists classic teaching causes only.',
];

// ── Cause groups ─────────────────────────────────────────────────────────────────────────────────────────────────

export type CauseGroupId =
  | 'hepatobiliary' | 'upper-gi-pancreas' | 'bowel' | 'urinary' | 'reproductive' | 'vascular' | 'chest' | 'metabolic' | 'wall';

export interface CauseGroup { id: CauseGroupId; title: string; short: string }

export const CAUSE_GROUPS: CauseGroup[] = [
  { id: 'hepatobiliary', title: 'Liver, gallbladder and bile ducts', short: 'Liver and biliary' },
  { id: 'upper-gi-pancreas', title: 'Stomach, duodenum, pancreas and spleen', short: 'Stomach, pancreas, spleen' },
  { id: 'bowel', title: 'Small and large bowel, appendix and peritoneum', short: 'Bowel and peritoneum' },
  { id: 'urinary', title: 'Kidneys, ureters and bladder', short: 'Urinary tract' },
  { id: 'reproductive', title: 'Pelvic and reproductive organs, groin', short: 'Pelvic and reproductive' },
  { id: 'vascular', title: 'Blood vessels of the abdomen', short: 'Vascular' },
  { id: 'chest', title: 'Heart and lungs (above the diaphragm)', short: 'Heart and lungs' },
  { id: 'metabolic', title: 'Metabolic and whole-body causes', short: 'Metabolic' },
  { id: 'wall', title: 'Abdominal wall, nerves and skin', short: 'Wall, nerves, skin' },
];

// ── Causes ───────────────────────────────────────────────────────────────────────────────────────────────────────

export type CauseId =
  | 'biliary-colic' | 'cholecystitis' | 'cholangitis' | 'hepatitis'
  | 'peptic-ulcer' | 'reflux' | 'pancreatitis' | 'spleen'
  | 'perforation' | 'appendicitis' | 'diverticulitis' | 'bowel-obstruction' | 'gastroenteritis' | 'ibd' | 'colorectal-cancer'
  | 'constipation' | 'sbp'
  | 'kidney-stone' | 'pyelonephritis' | 'cystitis' | 'urinary-retention'
  | 'ectopic-pregnancy' | 'ovarian-torsion' | 'ovarian-cyst' | 'pelvic-inflammatory-disease' | 'testicular-torsion' | 'groin-hernia'
  | 'aortic-aneurysm' | 'aortic-dissection' | 'mesenteric-ischemia'
  | 'inferior-mi' | 'pneumonia' | 'pulmonary-embolism'
  | 'dka' | 'adrenal-crisis' | 'hypercalcemia' | 'sickle-cell-crisis'
  | 'shingles' | 'muscle-strain';

export interface Cause {
  id: CauseId;
  title: string;
  /** canonical page, or null when the platform has no page for it */
  linkId: string | null;
  group: CauseGroupId;
  /** a cause where delay costs life or an organ: taught as "consider early", not as "likely" */
  timeCritical: boolean;
  /** the pain does not come from a digestive organ: the mimics that an abdomen-only search misses */
  outsideDigestiveTract: boolean;
  /** the classic story, in one line */
  clue: string;
}

const c = (
  id: CauseId, title: string, linkId: string | null, group: CauseGroupId, timeCritical: boolean, outsideDigestiveTract: boolean, clue: string,
): Cause => ({ id, title, linkId, group, timeCritical, outsideDigestiveTract, clue });

export const CAUSES: Cause[] = [
  c('biliary-colic', 'Gallstone pain (biliary colic)', 'cond.gallstones', 'hepatobiliary', false, false, 'Steady pain under the right ribs or in the upper middle, often after a meal, lasting up to a few hours and then settling; may spread to the right shoulder blade.'),
  c('cholecystitis', 'Acute cholecystitis', 'cond.acute-cholecystitis', 'hepatobiliary', false, false, 'Gallstone-type pain that does not settle, with fever and tenderness under the right ribs.'),
  c('cholangitis', 'Acute cholangitis', 'cond.acute-cholangitis', 'hepatobiliary', true, false, 'Pain under the right ribs with fever and jaundice: infected, blocked bile ducts.'),
  c('hepatitis', 'Hepatitis or a swollen liver', 'cond.viral-hepatitis', 'hepatobiliary', false, false, 'A dull ache under the right ribs as the liver capsule stretches; may come with jaundice, or with a congested liver in right heart failure.'),
  c('peptic-ulcer', 'Peptic ulcer disease', 'cond.peptic-ulcer-disease', 'upper-gi-pancreas', false, false, 'Burning or gnawing upper-middle pain related to meals.'),
  c('reflux', 'Gastroesophageal reflux', 'cond.gerd', 'upper-gi-pancreas', false, false, 'Burning behind the breastbone and in the upper middle, worse lying flat or after meals.'),
  c('pancreatitis', 'Acute pancreatitis', 'cond.acute-pancreatitis', 'upper-gi-pancreas', true, false, 'Severe, constant upper-middle pain boring through to the back, with vomiting; often eased a little by sitting forward.'),
  c('spleen', 'Splenic injury, infarct or enlargement', 'anat.spleen', 'upper-gi-pancreas', true, false, 'Pain under the left ribs, sometimes with left shoulder-tip pain; after trauma think of bleeding.'),
  c('perforation', 'Perforated ulcer or bowel', 'cond.gi-perforation', 'bowel', true, false, 'Sudden severe pain that becomes generalized, with a rigid abdomen; the patient lies still.'),
  c('appendicitis', 'Appendicitis', 'cond.appendicitis', 'bowel', true, false, 'Vague pain around the navel that moves to the lower right over hours, with loss of appetite and low fever.'),
  c('diverticulitis', 'Diverticulitis', 'cond.diverticulitis', 'bowel', false, false, 'Lower-left pain with fever and a change in bowel habit, usually in an older adult.'),
  c('bowel-obstruction', 'Bowel obstruction', 'cond.bowel-obstruction', 'bowel', true, false, 'Waves of cramping central pain with vomiting, distension and passing no stool or wind.'),
  c('gastroenteritis', 'Gastroenteritis', 'cond.gastroenteritis', 'bowel', false, false, 'Cramping pain with vomiting and diarrhea; a diagnosis made after the serious causes have been considered.'),
  c('ibd', 'Inflammatory bowel disease', 'cond.inflammatory-bowel-disease', 'bowel', false, false, 'Recurrent cramping pain with diarrhea, sometimes bloody, and weight loss; Crohn disease often affects the lower right.'),
  c('colorectal-cancer', 'Colorectal cancer', 'cond.colorectal-cancer', 'bowel', false, false, 'A change in bowel habit, bleeding, weight loss or anemia; pain is often late, or due to obstruction.'),
  c('constipation', 'Constipation', 'find.constipation', 'bowel', false, false, 'Cramping lower pain with hard, infrequent stools; common, but should not be assumed in a new presentation.'),
  c('sbp', 'Spontaneous bacterial peritonitis', 'cond.spontaneous-bacterial-peritonitis', 'bowel', true, false, 'Diffuse pain or simply a deterioration in a person with cirrhosis and ascites; pain may be mild.'),
  c('kidney-stone', 'Kidney or ureteric stone', 'cond.kidney-stones', 'urinary', false, true, 'Severe colicky pain from the loin to the groin; the patient cannot keep still; blood in the urine is common.'),
  c('pyelonephritis', 'Pyelonephritis', 'cond.pyelonephritis', 'urinary', false, true, 'Flank pain with fever, rigors and urinary symptoms; tender over the kidney at the back.'),
  c('cystitis', 'Bladder infection (cystitis)', 'cond.urinary-tract-infection', 'urinary', false, true, 'Suprapubic discomfort with burning and frequent urination.'),
  c('urinary-retention', 'Acute urinary retention', 'cond.urinary-retention', 'urinary', false, true, 'Severe suprapubic pain with inability to pass urine and a palpable bladder.'),
  c('ectopic-pregnancy', 'Ectopic pregnancy', 'cond.ectopic-pregnancy', 'reproductive', true, true, 'Lower abdominal pain, often one-sided, in anyone who could be pregnant; shoulder-tip pain or fainting suggests bleeding.'),
  c('ovarian-torsion', 'Ovarian torsion', 'cond.ovarian-torsion', 'reproductive', true, true, 'Sudden severe one-sided lower pain with vomiting.'),
  c('ovarian-cyst', 'Ovarian cyst (rupture or bleeding)', 'cond.ovarian-cysts', 'reproductive', false, true, 'Sudden one-sided lower pain, often mid-cycle.'),
  c('pelvic-inflammatory-disease', 'Pelvic inflammatory disease', 'cond.pelvic-inflammatory-disease', 'reproductive', false, true, 'Lower abdominal pain on both sides with fever and vaginal discharge.'),
  c('testicular-torsion', 'Testicular torsion', 'cond.testicular-torsion', 'reproductive', true, true, 'Sudden scrotal pain that may be felt only in the lower abdomen, with vomiting; the scrotum must be examined.'),
  c('groin-hernia', 'Trapped (incarcerated) groin hernia', 'anat.abdominal-wall', 'reproductive', true, false, 'A tender lump in the groin that will not go back, with or without signs of bowel obstruction.'),
  c('aortic-aneurysm', 'Ruptured abdominal aortic aneurysm', null, 'vascular', true, true, 'Sudden abdominal, flank or back pain with collapse in an older adult; can imitate a kidney stone.'),
  c('aortic-dissection', 'Aortic dissection', 'aortic-dissection', 'vascular', true, true, 'Sudden tearing chest or back pain that can extend into the abdomen.'),
  c('mesenteric-ischemia', 'Mesenteric ischemia', 'cond.mesenteric-ischemia', 'vascular', true, false, 'Severe pain out of proportion to a soft abdomen, classically with atrial fibrillation or vascular disease.'),
  c('inferior-mi', 'Myocardial infarction (especially inferior)', 'inferior-stemi', 'chest', true, true, 'Upper-middle "indigestion" with nausea and sweating, little or no abdominal tenderness.'),
  c('pneumonia', 'Lower-lobe pneumonia or pleurisy', 'cond.pneumonia', 'chest', false, true, 'Upper abdominal pain that is worse on breathing in, with cough, fever or breathlessness.'),
  c('pulmonary-embolism', 'Pulmonary embolism', 'pulmonary-embolism', 'chest', true, true, 'Pleuritic pain at the base of the chest felt as upper abdominal pain, with breathlessness.'),
  c('dka', 'Diabetic ketoacidosis', 'cond.diabetic-ketoacidosis', 'metabolic', true, true, 'Diffuse pain and vomiting with thirst, passing a lot of urine and deep, fast breathing.'),
  c('adrenal-crisis', 'Adrenal crisis', 'cond.adrenal-crisis', 'metabolic', true, true, 'Abdominal pain and vomiting with low blood pressure, often in someone on long-term steroids.'),
  c('hypercalcemia', 'Hypercalcemia', 'cond.hypercalcemia', 'metabolic', false, true, 'Vague pain with constipation, thirst and confusion.'),
  c('sickle-cell-crisis', 'Sickle cell pain crisis', 'cond.sickle-cell-disease', 'metabolic', false, true, 'Diffuse abdominal pain in a person with sickle cell disease; surgical causes must still be considered.'),
  c('shingles', 'Shingles', 'cond.shingles', 'wall', false, true, 'Burning pain in a band on one side that does not cross the midline; the rash may appear days later.'),
  c('muscle-strain', 'Abdominal wall strain or hematoma', 'cond.muscle-strain', 'wall', false, true, 'Localized pain that is worse on tensing the abdominal muscles.'),
];

export const CAUSE_BY_ID: Record<CauseId, Cause> = CAUSES.reduce((acc, x) => { acc[x.id] = x; return acc; }, {} as Record<CauseId, Cause>);
export const GROUP_BY_ID: Record<CauseGroupId, CauseGroup> = CAUSE_GROUPS.reduce((acc, g) => { acc[g.id] = g; return acc; }, {} as Record<CauseGroupId, CauseGroup>);

// ── Organs ───────────────────────────────────────────────────────────────────────────────────────────────────────

export type RegionId =
  | 'right-hypochondriac' | 'epigastric' | 'left-hypochondriac'
  | 'right-lumbar' | 'umbilical' | 'left-lumbar'
  | 'right-iliac' | 'hypogastric' | 'left-iliac';
export type QuadrantId = 'ruq' | 'luq' | 'rlq' | 'llq';
/** anything the learner can select: a region, a quadrant, or pain felt all over */
export type SiteId = RegionId | QuadrantId | 'diffuse';

export type OrganId =
  | 'liver' | 'gallbladder' | 'stomach' | 'duodenum' | 'pancreas' | 'spleen' | 'right-kidney' | 'left-kidney'
  | 'small-intestine' | 'appendix' | 'ascending-colon' | 'transverse-colon' | 'descending-colon' | 'sigmoid-colon'
  | 'bladder' | 'uterus-ovaries' | 'aorta';

export interface Organ { id: OrganId; title: string; linkId: string; regions: RegionId[] }

export const ORGANS: Organ[] = [
  { id: 'liver', title: 'Liver', linkId: 'anat.liver', regions: ['right-hypochondriac', 'epigastric'] },
  { id: 'gallbladder', title: 'Gallbladder and bile ducts', linkId: 'anat.biliary-tree', regions: ['right-hypochondriac'] },
  { id: 'stomach', title: 'Stomach', linkId: 'anat.stomach', regions: ['epigastric', 'left-hypochondriac'] },
  { id: 'duodenum', title: 'Duodenum', linkId: 'anat.small-intestine', regions: ['epigastric'] },
  { id: 'pancreas', title: 'Pancreas', linkId: 'anat.pancreas', regions: ['epigastric', 'left-hypochondriac'] },
  { id: 'spleen', title: 'Spleen', linkId: 'anat.spleen', regions: ['left-hypochondriac'] },
  { id: 'right-kidney', title: 'Right kidney and ureter', linkId: 'anat.kidneys', regions: ['right-lumbar'] },
  { id: 'left-kidney', title: 'Left kidney and ureter', linkId: 'anat.kidneys', regions: ['left-lumbar'] },
  { id: 'small-intestine', title: 'Small intestine (jejunum and ileum)', linkId: 'anat.small-intestine', regions: ['umbilical', 'hypogastric'] },
  { id: 'appendix', title: 'Cecum and appendix', linkId: 'anat.large-intestine', regions: ['right-iliac'] },
  { id: 'ascending-colon', title: 'Ascending colon', linkId: 'anat.large-intestine', regions: ['right-lumbar'] },
  { id: 'transverse-colon', title: 'Transverse colon', linkId: 'anat.large-intestine', regions: ['umbilical'] },
  { id: 'descending-colon', title: 'Descending colon', linkId: 'anat.large-intestine', regions: ['left-lumbar'] },
  { id: 'sigmoid-colon', title: 'Sigmoid colon', linkId: 'anat.large-intestine', regions: ['left-iliac'] },
  { id: 'bladder', title: 'Bladder', linkId: 'anat.bladder', regions: ['hypogastric'] },
  { id: 'uterus-ovaries', title: 'Uterus, uterine tubes and ovaries', linkId: 'anat.uterus', regions: ['hypogastric', 'right-iliac', 'left-iliac'] },
  { id: 'aorta', title: 'Abdominal aorta', linkId: 'descending-aorta', regions: ['epigastric', 'umbilical'] },
];

// ── Pain types ───────────────────────────────────────────────────────────────────────────────────────────────────

export type PainTypeId = 'visceral' | 'parietal' | 'referred';

export interface PainType { id: PainTypeId; title: string; text: string }

export const PAIN_TYPES: PainType[] = [
  { id: 'visceral', title: 'Visceral pain', text: 'From the wall of an organ that is stretched, inflamed or short of blood. It is dull, cramping or gnawing, hard to point to with one finger, and felt in the midline because the gut develops as a midline tube with nerve supply from both sides. Sweating, nausea and restlessness often accompany it. See [[phys.pain-pathways]].' },
  { id: 'parietal', title: 'Parietal (somatic) pain', text: 'From the lining of the abdominal wall (the parietal [[anat.peritoneum|peritoneum]]) when inflammation reaches it. It is sharp, constant and felt exactly over the problem, and is worse with movement or coughing, so the patient lies still. It produces the signs of [[find.peritonism]].' },
  { id: 'referred', title: 'Referred pain', text: 'Felt at a distance from its source because the organ and that area of skin share spinal cord segments (see [[anat.dermatomes-and-myotomes]]). The classic example is shoulder-tip pain from irritation of the [[anat.diaphragm|diaphragm]].' },
];

/** where visceral pain from each part of the embryonic gut tube is felt */
export interface GutSegment { id: 'foregut' | 'midgut' | 'hindgut'; title: string; region: RegionId; organs: string }

export const GUT_SEGMENTS: GutSegment[] = [
  { id: 'foregut', title: 'Foregut', region: 'epigastric', organs: 'stomach, first part of the duodenum, liver, gallbladder, pancreas' },
  { id: 'midgut', title: 'Midgut', region: 'umbilical', organs: 'rest of the small intestine, appendix, colon as far as the last third of the transverse colon' },
  { id: 'hindgut', title: 'Hindgut', region: 'hypogastric', organs: 'rest of the colon and the rectum' },
];

// ── Regions ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Region {
  id: RegionId;
  title: string;
  /** other names in use */
  aka: string;
  /** 0 = top row */
  row: number;
  /** 0 = the PATIENT'S right (the viewer's left) */
  col: number;
  /** the pain type that pain felt here most often represents, with one line of explanation */
  typicalPain: PainTypeId;
  painNote: string;
  causes: CauseId[];
}

export const REGIONS: Region[] = [
  {
    id: 'right-hypochondriac', title: 'Right hypochondriac region', aka: 'right upper quadrant, under the right ribs', row: 0, col: 0,
    typicalPain: 'parietal',
    painNote: 'Pain that settles under the right ribs has usually localized: an inflamed gallbladder or stretched liver capsule is touching the abdominal wall or diaphragm. Early gallstone pain may still be felt in the upper middle.',
    causes: ['biliary-colic', 'cholecystitis', 'cholangitis', 'hepatitis', 'peptic-ulcer', 'pneumonia', 'pulmonary-embolism', 'pyelonephritis', 'shingles'],
  },
  {
    id: 'epigastric', title: 'Epigastric region', aka: 'upper middle, below the breastbone', row: 0, col: 1,
    typicalPain: 'visceral',
    painNote: 'The midline site of visceral pain from foregut organs. The heart sits just above the diaphragm, so cardiac pain is often felt here too.',
    causes: ['peptic-ulcer', 'reflux', 'pancreatitis', 'biliary-colic', 'perforation', 'inferior-mi', 'aortic-aneurysm', 'aortic-dissection'],
  },
  {
    id: 'left-hypochondriac', title: 'Left hypochondriac region', aka: 'left upper quadrant, under the left ribs', row: 0, col: 2,
    typicalPain: 'parietal',
    painNote: 'Localized pain here is less common than on the right. Think of the spleen, the tail of the pancreas, the stomach, and the lung base and kidney behind them.',
    causes: ['spleen', 'pancreatitis', 'peptic-ulcer', 'pneumonia', 'pulmonary-embolism', 'pyelonephritis', 'shingles'],
  },
  {
    id: 'right-lumbar', title: 'Right lumbar region', aka: 'right flank, right loin', row: 1, col: 0,
    typicalPain: 'visceral',
    painNote: 'Flank pain most often comes from the kidney or ureter, which lie behind the peritoneum: colicky pain that the patient cannot get comfortable with. An appendix lying behind the cecum can hurt here.',
    causes: ['kidney-stone', 'pyelonephritis', 'appendicitis', 'aortic-aneurysm', 'muscle-strain', 'shingles'],
  },
  {
    id: 'umbilical', title: 'Umbilical region', aka: 'periumbilical, around the navel', row: 1, col: 1,
    typicalPain: 'visceral',
    painNote: 'The midline site of visceral pain from midgut organs, which is why early appendicitis and small bowel obstruction are felt around the navel.',
    causes: ['appendicitis', 'bowel-obstruction', 'mesenteric-ischemia', 'aortic-aneurysm', 'gastroenteritis', 'ibd', 'pancreatitis'],
  },
  {
    id: 'left-lumbar', title: 'Left lumbar region', aka: 'left flank, left loin', row: 1, col: 2,
    typicalPain: 'visceral',
    painNote: 'As on the right, think first of the kidney and ureter. In an older adult a new "kidney stone" pain is a reason to consider the aorta.',
    causes: ['kidney-stone', 'pyelonephritis', 'diverticulitis', 'aortic-aneurysm', 'muscle-strain', 'shingles'],
  },
  {
    id: 'right-iliac', title: 'Right iliac region', aka: 'right lower quadrant, right iliac fossa', row: 2, col: 0,
    typicalPain: 'parietal',
    painNote: 'Sharp, well-localized pain here classically means inflammation has reached the abdominal wall lining, as when appendicitis moves from the navel to the lower right.',
    causes: ['appendicitis', 'ibd', 'ectopic-pregnancy', 'ovarian-torsion', 'ovarian-cyst', 'pelvic-inflammatory-disease', 'kidney-stone', 'groin-hernia', 'testicular-torsion'],
  },
  {
    id: 'hypogastric', title: 'Hypogastric region', aka: 'suprapubic, lower middle', row: 2, col: 1,
    typicalPain: 'visceral',
    painNote: 'The midline site of visceral pain from hindgut organs, and of pain from the bladder and pelvic organs.',
    causes: ['cystitis', 'urinary-retention', 'pelvic-inflammatory-disease', 'ectopic-pregnancy', 'diverticulitis', 'ibd', 'colorectal-cancer', 'constipation'],
  },
  {
    id: 'left-iliac', title: 'Left iliac region', aka: 'left lower quadrant, left iliac fossa', row: 2, col: 2,
    typicalPain: 'parietal',
    painNote: 'Localized pain here in an older adult classically comes from the sigmoid colon. The pelvic organs, ureter and groin are shared with the right side.',
    causes: ['diverticulitis', 'constipation', 'ibd', 'colorectal-cancer', 'ectopic-pregnancy', 'ovarian-torsion', 'ovarian-cyst', 'pelvic-inflammatory-disease', 'kidney-stone', 'groin-hernia', 'testicular-torsion'],
  },
];

export const REGION_BY_ID: Record<RegionId, Region> = REGIONS.reduce((acc, r) => { acc[r.id] = r; return acc; }, {} as Record<RegionId, Region>);

export interface Quadrant {
  id: QuadrantId;
  title: string;
  short: string;
  /** every region the quadrant overlaps */
  overlaps: RegionId[];
  /** the lateral regions whose cause lists make up the quadrant's list */
  causeRegions: RegionId[];
}

export const QUADRANTS: Quadrant[] = [
  { id: 'ruq', title: 'Right upper quadrant', short: 'RUQ', overlaps: ['right-hypochondriac', 'epigastric', 'right-lumbar', 'umbilical'], causeRegions: ['right-hypochondriac', 'right-lumbar'] },
  { id: 'luq', title: 'Left upper quadrant', short: 'LUQ', overlaps: ['left-hypochondriac', 'epigastric', 'left-lumbar', 'umbilical'], causeRegions: ['left-hypochondriac', 'left-lumbar'] },
  { id: 'rlq', title: 'Right lower quadrant', short: 'RLQ', overlaps: ['right-iliac', 'hypogastric', 'right-lumbar', 'umbilical'], causeRegions: ['right-iliac', 'right-lumbar'] },
  { id: 'llq', title: 'Left lower quadrant', short: 'LLQ', overlaps: ['left-iliac', 'hypogastric', 'left-lumbar', 'umbilical'], causeRegions: ['left-iliac', 'left-lumbar'] },
];

export const QUADRANT_BY_ID: Record<QuadrantId, Quadrant> = QUADRANTS.reduce((acc, q) => { acc[q.id] = q; return acc; }, {} as Record<QuadrantId, Quadrant>);

/** pain felt all over the abdomen, or that the patient cannot place */
export const DIFFUSE = {
  id: 'diffuse' as const,
  title: 'Diffuse or poorly localized pain',
  aka: 'generalized pain, pain all over',
  painNote: 'Generalized pain with a rigid abdomen suggests inflammation of the whole peritoneum. Generalized pain with a soft abdomen suggests a visceral, vascular or metabolic cause.',
  causes: ['perforation', 'bowel-obstruction', 'mesenteric-ischemia', 'aortic-aneurysm', 'sbp', 'gastroenteritis', 'dka', 'adrenal-crisis', 'hypercalcemia', 'sickle-cell-crisis'] as CauseId[],
};

export const SITE_IDS: SiteId[] = (REGIONS.map((r) => r.id) as SiteId[]).concat(QUADRANTS.map((q) => q.id), ['diffuse']);

export const isRegion = (id: SiteId): id is RegionId => Object.prototype.hasOwnProperty.call(REGION_BY_ID, id);
export const isQuadrant = (id: SiteId): id is QuadrantId => Object.prototype.hasOwnProperty.call(QUADRANT_BY_ID, id);

/** the region in a grid cell (row 0 = top, col 0 = the patient's right), or null outside the grid */
export function regionAt(row: number, col: number): Region | null {
  for (let i = 0; i < REGIONS.length; i++) if (REGIONS[i].row === row && REGIONS[i].col === col) return REGIONS[i];
  return null;
}

/** the quadrants a region lies in (a midline region lies in two; the umbilical region in all four) */
export function quadrantsOfRegion(id: RegionId): QuadrantId[] {
  return QUADRANTS.filter((q) => q.overlaps.indexOf(id) >= 0).map((q) => q.id);
}

/** the regions that light up on the map for a site */
export function regionsOfSite(id: SiteId): RegionId[] {
  if (id === 'diffuse') return REGIONS.map((r) => r.id);
  if (isQuadrant(id)) return QUADRANT_BY_ID[id].overlaps.slice();
  return [id];
}

export function siteTitle(id: SiteId): string {
  return id === 'diffuse' ? DIFFUSE.title : isQuadrant(id) ? QUADRANT_BY_ID[id].title : REGION_BY_ID[id].title;
}

export function siteAka(id: SiteId): string {
  if (id === 'diffuse') return DIFFUSE.aka;
  if (isQuadrant(id)) return `covers the ${QUADRANT_BY_ID[id].causeRegions.map((r) => REGION_BY_ID[r].title.replace(' region', '')).join(' and ')} regions and part of the midline regions`;
  return REGION_BY_ID[id].aka;
}

/** the causes to consider for a site, without repeats, in table order */
export function causesFor(id: SiteId): Cause[] {
  let ids: CauseId[];
  if (id === 'diffuse') ids = DIFFUSE.causes;
  else if (isQuadrant(id)) ids = QUADRANT_BY_ID[id].causeRegions.reduce((acc, r) => acc.concat(REGION_BY_ID[r].causes), [] as CauseId[]);
  else ids = REGION_BY_ID[id].causes;
  const seen: Partial<Record<CauseId, true>> = {};
  const out: Cause[] = [];
  ids.forEach((x) => { if (!seen[x]) { seen[x] = true; out.push(CAUSE_BY_ID[x]); } });
  return out;
}

/** the same causes, gathered under their groups (groups with nothing to show are left out) */
export function causesByGroup(id: SiteId): { group: CauseGroup; causes: Cause[] }[] {
  const all = causesFor(id);
  return CAUSE_GROUPS
    .map((group) => ({ group, causes: all.filter((x) => x.group === group.id) }))
    .filter((g) => g.causes.length > 0);
}

/** the organs lying under a site, without repeats */
export function organsFor(id: SiteId): Organ[] {
  const regions = id === 'diffuse' ? REGIONS.map((r) => r.id) : isQuadrant(id) ? QUADRANT_BY_ID[id].causeRegions : [id];
  return ORGANS.filter((o) => o.regions.some((r) => regions.indexOf(r) >= 0));
}

// ── Referred pain ────────────────────────────────────────────────────────────────────────────────────────────────

export type ReferredSiteId = 'right-shoulder-tip' | 'left-shoulder-tip' | 'right-shoulder-blade' | 'back' | 'groin' | 'navel-first';

export interface ReferredSite {
  id: ReferredSiteId;
  title: string;
  /** the causes that classically refer there */
  causes: CauseId[];
  /** linked text */
  why: string;
}

export const REFERRED_SITES: ReferredSite[] = [
  { id: 'right-shoulder-tip', title: 'Right shoulder tip', causes: ['cholecystitis', 'hepatitis', 'perforation', 'ectopic-pregnancy'], why: 'Blood, bile, air or inflammation under the right half of the [[anat.diaphragm|diaphragm]] irritates the phrenic nerve (C3 to C5), whose segments also supply the skin over the shoulder.' },
  { id: 'left-shoulder-tip', title: 'Left shoulder tip', causes: ['spleen', 'perforation', 'ectopic-pregnancy'], why: 'The same mechanism on the left: blood under the left half of the diaphragm, classically from the [[anat.spleen|spleen]]. Free blood from the pelvis can reach either side when the patient lies flat.' },
  { id: 'right-shoulder-blade', title: 'Right shoulder blade', causes: ['biliary-colic', 'cholecystitis'], why: 'Gallbladder pain commonly spreads around the right side to the area below the right shoulder blade.' },
  { id: 'back', title: 'Straight through to the back', causes: ['pancreatitis', 'aortic-aneurysm', 'aortic-dissection', 'peptic-ulcer'], why: 'The [[anat.pancreas|pancreas]] and the aorta lie behind the peritoneum against the spine, so their pain is felt in the back; so is that of an ulcer in the back wall of the duodenum. See [[find.back-pain]].' },
  { id: 'groin', title: 'Loin to groin', causes: ['kidney-stone', 'testicular-torsion', 'aortic-aneurysm'], why: 'Pain from the ureter follows it down toward the groin and genitals (see [[find.flank-pain]]). In the other direction, pain from the testis is often felt in the lower abdomen (see [[find.scrotal-pain]]).' },
  { id: 'navel-first', title: 'Around the navel first, then moving', causes: ['appendicitis'], why: 'Early visceral pain from the appendix (a midgut organ) is felt around the navel; once the overlying [[anat.peritoneum|peritoneum]] is inflamed, the pain becomes parietal and moves to the lower right.' },
];

/** the referred-pain sites that at least one cause of this site can produce, each with those causes */
export function referredFor(id: SiteId): { site: ReferredSite; causes: Cause[] }[] {
  const here = causesFor(id).map((x) => x.id);
  return REFERRED_SITES
    .map((site) => ({ site, causes: site.causes.filter((x) => here.indexOf(x) >= 0).map((x) => CAUSE_BY_ID[x]) }))
    .filter((r) => r.causes.length > 0);
}

/** the causes at a site that do not come from a digestive organ */
export const mimicsFor = (id: SiteId): Cause[] => causesFor(id).filter((x) => x.outsideDigestiveTract);

/** the causes at a site where delay is dangerous */
export const timeCriticalFor = (id: SiteId): Cause[] => causesFor(id).filter((x) => x.timeCritical);

// ── Practice vignettes (all synthetic) ───────────────────────────────────────────────────────────────────────────

export interface Vignette {
  id: string;
  /** who the (invented) patient is */
  patient: string;
  site: SiteId;
  siteText: string;
  character: string;
  radiation: string;
  associated: string;
  /** the group of causes that fits best */
  answer: CauseGroupId;
  /** the other groups offered (QUIZ_OPTION_COUNT − 1 of them) */
  distractors: CauseGroupId[];
  /** causes in the answer group that the story points toward */
  leading: CauseId[];
  /** causes from OTHER groups that this story should still make the learner consider */
  alsoConsider: CauseId[];
  /** linked text: why the story points where it does, and what would change the thinking */
  explanation: string;
}

export const VIGNETTES: Vignette[] = [
  {
    id: 'v-biliary', patient: 'A 44-year-old woman', site: 'right-hypochondriac', siteText: 'Under the right ribs',
    character: 'Steady and severe, came on an hour after a fried meal, similar shorter episodes before', radiation: 'Around to below the right shoulder blade',
    associated: 'Nausea; no fever; no yellowing of the eyes',
    answer: 'hepatobiliary', distractors: ['urinary', 'bowel', 'chest'], leading: ['biliary-colic', 'cholecystitis'], alsoConsider: ['inferior-mi', 'pneumonia', 'peptic-ulcer'],
    explanation: 'Pain under the right ribs after a fatty meal that spreads to the right shoulder blade is the classic story of [[cond.gallstones|gallstone pain]]. If it does not settle, or fever appears, think of [[cond.acute-cholecystitis]]; fever with [[find.jaundice]] raises [[cond.acute-cholangitis]]. Upper abdominal pain can also come from the heart or the base of the right lung.',
  },
  {
    id: 'v-pancreas', patient: 'A 51-year-old man who drinks heavily', site: 'epigastric', siteText: 'Upper middle of the abdomen',
    character: 'Constant and severe, built up over an hour', radiation: 'Straight through to the back; a little easier sitting forward',
    associated: 'Repeated vomiting; fast heart rate',
    answer: 'upper-gi-pancreas', distractors: ['hepatobiliary', 'urinary', 'wall'], leading: ['pancreatitis', 'peptic-ulcer'], alsoConsider: ['inferior-mi', 'aortic-aneurysm', 'perforation', 'dka'],
    explanation: 'Constant epigastric pain boring through to the back with vomiting points to [[cond.acute-pancreatitis]]; a [[cond.peptic-ulcer-disease|peptic ulcer]] is the main alternative, and a sudden onset with a rigid abdomen would suggest [[cond.gi-perforation|perforation]]. The same site and radiation are shared by a heart attack and by the aorta, and vomiting with abdominal pain is also how [[cond.diabetic-ketoacidosis]] presents.',
  },
  {
    id: 'v-appendix', patient: 'A 24-year-old woman', site: 'right-iliac', siteText: 'Began around the navel yesterday; now in the lower right',
    character: 'Was vague and dull; now sharp and constant, worse on coughing and on bumps in the road', radiation: 'None',
    associated: 'Off her food; mild fever; last period five weeks ago',
    answer: 'bowel', distractors: ['urinary', 'hepatobiliary', 'metabolic'], leading: ['appendicitis'], alsoConsider: ['ectopic-pregnancy', 'ovarian-torsion', 'pelvic-inflammatory-disease', 'kidney-stone'],
    explanation: 'Visceral pain at the navel that becomes parietal pain in the lower right is the classic migration of [[cond.appendicitis]]. In anyone who could be pregnant, the same pain must make you consider [[cond.ectopic-pregnancy]] (a pregnancy test is part of the assessment), and [[cond.ovarian-torsion]] and [[cond.pelvic-inflammatory-disease]] share the site.',
  },
  {
    id: 'v-stone', patient: 'A 38-year-old man', site: 'left-lumbar', siteText: 'Left flank',
    character: 'Comes in severe waves; he paces the room and cannot find a comfortable position', radiation: 'Down to the left groin and testicle',
    associated: 'Nausea; urine looks pink',
    answer: 'urinary', distractors: ['bowel', 'upper-gi-pancreas', 'chest'], leading: ['kidney-stone', 'pyelonephritis'], alsoConsider: ['aortic-aneurysm', 'testicular-torsion', 'diverticulitis'],
    explanation: 'Colicky loin-to-groin pain in a restless patient with [[find.hematuria|blood in the urine]] is the classic story of a [[cond.kidney-stones|ureteric stone]]. Fever would suggest an infected, obstructed kidney ([[cond.pyelonephritis]]), which is urgent. In an older adult, a first episode of "kidney stone" pain should make you consider a leaking aortic aneurysm, and pain felt in the testicle means the scrotum is examined.',
  },
  {
    id: 'v-diverticulitis', patient: 'A 68-year-old man', site: 'left-iliac', siteText: 'Lower left',
    character: 'Constant ache for three days, getting worse', radiation: 'None',
    associated: 'Fever; looser stools than usual; tender in the lower left',
    answer: 'bowel', distractors: ['hepatobiliary', 'upper-gi-pancreas', 'chest'], leading: ['diverticulitis', 'colorectal-cancer'], alsoConsider: ['kidney-stone', 'aortic-aneurysm', 'groin-hernia'],
    explanation: 'Localized lower-left pain with fever and a change in bowel habit in an older adult points to [[cond.diverticulitis]]. [[cond.colorectal-cancer]] can present the same way, which is why the bowel is usually examined once the episode has settled. The left ureter, the groin and the aorta are also in reach of this site.',
  },
  {
    id: 'v-ectopic', patient: 'A 29-year-old woman', site: 'left-iliac', siteText: 'Lower left',
    character: 'Sudden and sharp, started two hours ago', radiation: 'A new ache at the tip of the shoulder when lying down',
    associated: 'Light-headed on standing; period two weeks late; a little vaginal bleeding',
    answer: 'reproductive', distractors: ['bowel', 'urinary', 'wall'], leading: ['ectopic-pregnancy', 'ovarian-torsion', 'ovarian-cyst'], alsoConsider: ['appendicitis', 'diverticulitis', 'kidney-stone'],
    explanation: 'Sudden one-sided lower pain with a late period, [[find.bleeding-in-pregnancy|bleeding]] and light-headedness must be treated as [[cond.ectopic-pregnancy]] until shown otherwise; shoulder-tip pain suggests blood under the [[anat.diaphragm|diaphragm]]. [[cond.ovarian-torsion]] and a ruptured [[cond.ovarian-cysts|ovarian cyst]] are in the same group. See [[find.pelvic-pain]].',
  },
  {
    id: 'v-mi', patient: 'A 62-year-old man with diabetes', site: 'epigastric', siteText: 'Upper middle of the abdomen',
    character: 'A heavy "indigestion" that came on while climbing stairs and has lasted 40 minutes', radiation: 'Up toward the jaw',
    associated: 'Sweating and nausea; the abdomen is soft and not tender',
    answer: 'chest', distractors: ['hepatobiliary', 'upper-gi-pancreas', 'bowel'], leading: ['inferior-mi'], alsoConsider: ['peptic-ulcer', 'reflux', 'pancreatitis', 'aortic-dissection'],
    explanation: 'Exertional epigastric discomfort with sweating and a soft, non-tender abdomen is a heart attack until shown otherwise: the inferior wall of the heart rests on the diaphragm (see [[inferior-stemi]]). People with diabetes, older adults and women more often present this way. An early ECG is how this mimic is caught; reflux and ulcer pain are what it is most often mistaken for.',
  },
  {
    id: 'v-dka', patient: 'A 19-year-old man', site: 'diffuse', siteText: 'All over the abdomen',
    character: 'Aching and cramping, worsening over a day', radiation: 'None',
    associated: 'Vomiting; very thirsty and passing a lot of urine for a week; breathing deep and fast',
    answer: 'metabolic', distractors: ['bowel', 'hepatobiliary', 'urinary'], leading: ['dka'], alsoConsider: ['appendicitis', 'pancreatitis', 'gastroenteritis'],
    explanation: 'Diffuse pain and vomiting with thirst, heavy urine output and deep, fast breathing is the story of [[cond.diabetic-ketoacidosis]], which can be the first sign of diabetes; a bedside glucose is part of assessing any abdominal pain. An abdominal illness such as [[cond.appendicitis]] or [[cond.acute-pancreatitis]] can also be the trigger, so the abdomen is re-examined as the acidosis is treated.',
  },
  {
    id: 'v-aaa', patient: 'A 74-year-old man who smokes', site: 'umbilical', siteText: 'Centre of the abdomen',
    character: 'Sudden and severe', radiation: 'Through to the back and the left flank',
    associated: 'Fainted briefly; pale and sweaty; a pulsing mass is felt in the middle of the abdomen',
    answer: 'vascular', distractors: ['urinary', 'bowel', 'wall'], leading: ['aortic-aneurysm', 'mesenteric-ischemia'], alsoConsider: ['kidney-stone', 'pancreatitis', 'perforation', 'inferior-mi'],
    explanation: 'Sudden central and back pain with collapse in an older smoker is a ruptured abdominal aortic aneurysm until shown otherwise; the pulsing mass is often absent. It is classically mistaken for a [[cond.kidney-stones|kidney stone]]. The danger is [[cond.hemorrhagic-shock]].',
  },
  {
    id: 'v-ischemia', patient: 'A 78-year-old woman with atrial fibrillation', site: 'diffuse', siteText: 'All over, worst in the centre',
    character: 'Sudden, severe and constant', radiation: 'None',
    associated: 'Vomiting and one loose stool; she is in agony, yet the abdomen is soft with little tenderness',
    answer: 'vascular', distractors: ['hepatobiliary', 'urinary', 'reproductive'], leading: ['mesenteric-ischemia', 'aortic-aneurysm'], alsoConsider: ['bowel-obstruction', 'perforation', 'pancreatitis'],
    explanation: 'Severe pain out of proportion to the examination in a person with [[atrial-fibrillation]] is the classic warning of [[cond.mesenteric-ischemia]]: a clot blocks the blood supply to the bowel (see [[anat.mesenteric-circulation]]). Tenderness and [[find.peritonism]] arrive late, once the bowel wall is dying, so a soft abdomen is not reassuring here.',
  },
  {
    id: 'v-obstruction', patient: 'A 59-year-old woman who had an abdominal operation years ago', site: 'umbilical', siteText: 'Centre of the abdomen',
    character: 'Cramping, in waves every few minutes', radiation: 'None',
    associated: 'Repeated vomiting; swollen abdomen; no stool or wind since yesterday',
    answer: 'bowel', distractors: ['hepatobiliary', 'chest', 'urinary'], leading: ['bowel-obstruction'], alsoConsider: ['groin-hernia', 'mesenteric-ischemia', 'hypercalcemia'],
    explanation: 'Colicky central pain with vomiting, [[find.abdominal-distension|distension]] and no stool or wind is [[cond.bowel-obstruction]]; scar tissue from earlier surgery is a common cause. The groins are checked for a trapped hernia. Pain that becomes constant, or fever, suggests the bowel is losing its blood supply. A bowel that has simply stopped moving ([[cond.paralytic-ileus]]) looks similar but is usually less painful.',
  },
  {
    id: 'v-pneumonia', patient: 'A 35-year-old man', site: 'right-hypochondriac', siteText: 'Under the right ribs',
    character: 'Sharp, catches when he breathes in deeply or coughs', radiation: 'None',
    associated: 'Fever and a cough for three days; breathing faster than normal; the abdomen is soft',
    answer: 'chest', distractors: ['hepatobiliary', 'urinary', 'bowel'], leading: ['pneumonia', 'pulmonary-embolism'], alsoConsider: ['cholecystitis', 'hepatitis', 'pyelonephritis'],
    explanation: 'Upper abdominal pain that changes with breathing, with cough, fever and a soft abdomen, points above the [[anat.diaphragm|diaphragm]]: [[cond.pneumonia]] at the base of the right lung irritates the [[anat.pleura|pleura]]. Pleuritic pain with breathlessness and no fever would raise a [[pulmonary-embolism]]. An inflamed gallbladder can also hurt on breathing in, so the biliary causes stay on the list.',
  },
  {
    id: 'v-shingles', patient: 'A 70-year-old woman', site: 'left-lumbar', siteText: 'Left flank, in a band toward the navel',
    character: 'Burning; the skin is sore to light touch', radiation: 'Follows the band; stops at the midline',
    associated: 'No vomiting or fever; bowels and urine normal; the abdomen is soft; a few small blisters have just appeared',
    answer: 'wall', distractors: ['urinary', 'bowel', 'vascular'], leading: ['shingles', 'muscle-strain'], alsoConsider: ['kidney-stone', 'pyelonephritis', 'aortic-aneurysm'],
    explanation: 'Burning pain with sore skin in a band that stops at the midline follows a single dermatome (see [[anat.dermatomes-and-myotomes]]): this is the pattern of [[cond.shingles]], and the pain can come days before the rash. Pain that is worse on tensing the abdominal muscles also points to the wall. In an older adult with flank pain, the kidney and the aorta still deserve thought.',
  },
  {
    id: 'v-cystitis', patient: 'A 31-year-old woman', site: 'hypogastric', siteText: 'Low in the middle, above the pubic bone',
    character: 'Dull ache, worse at the end of passing urine', radiation: 'None',
    associated: 'Burning and frequent urination for two days; no fever; no vaginal discharge; pregnancy test negative',
    answer: 'urinary', distractors: ['hepatobiliary', 'vascular', 'chest'], leading: ['cystitis'], alsoConsider: ['pelvic-inflammatory-disease', 'ectopic-pregnancy', 'appendicitis'],
    explanation: 'Suprapubic discomfort with [[find.dysuria|burning]] and [[find.urinary-frequency-and-urgency|frequency]] is the story of a bladder infection ([[cond.urinary-tract-infection]]). Fever with flank pain would mean the infection has reached the kidney. Pelvic infection and early pregnancy problems cause pain at the same site, which is why discharge and a pregnancy test are part of the story.',
  },
];

export const VIGNETTE_BY_ID: Record<string, Vignette> = VIGNETTES.reduce((acc, v) => { acc[v.id] = v; return acc; }, {} as Record<string, Vignette>);

/** the answer choices for a vignette, always in the fixed order of CAUSE_GROUPS (so the answer's position varies) */
export function quizOptions(v: Vignette): CauseGroup[] {
  return CAUSE_GROUPS.filter((g) => g.id === v.answer || v.distractors.indexOf(g.id) >= 0);
}

export interface QuizFeedback {
  correct: boolean;
  answer: CauseGroup;
  chosen: CauseGroup;
  /** one line on the choice that was made */
  verdict: string;
  explanation: string;
  /** causes in the best-fitting group that the story points toward */
  leading: Cause[];
  /** causes from other groups still worth considering, mimics from outside the digestive tract first */
  alsoConsider: Cause[];
  reminder: string;
}

export function gradeAnswer(v: Vignette, chosen: CauseGroupId): QuizFeedback {
  const correct = chosen === v.answer;
  const answer = GROUP_BY_ID[v.answer];
  const also = v.alsoConsider.map((x) => CAUSE_BY_ID[x]);
  const chosenStillMatters = also.some((x) => x.group === chosen);
  const verdict = correct
    ? `Best fit: ${answer.title.toLowerCase()}. The story points there first, but it does not prove it.`
    : chosenStillMatters
      ? `The best-fitting group is ${answer.title.toLowerCase()}. Your choice is still on the list to consider: it is a reasonable second thought, not the first.`
      : `The best-fitting group is ${answer.title.toLowerCase()}. The site, character and associated features fit your choice less well.`;
  return {
    correct, answer, chosen: GROUP_BY_ID[chosen], verdict, explanation: v.explanation,
    leading: v.leading.map((x) => CAUSE_BY_ID[x]),
    alsoConsider: also.filter((x) => x.outsideDigestiveTract).concat(also.filter((x) => !x.outsideDigestiveTract)),
    reminder: DIFFERENTIAL_REMINDER,
  };
}

/** the vignette after this one, wrapping round; with no current vignette, the first */
export function nextVignetteId(current: string | null): string {
  if (current === null) return VIGNETTES[0].id;
  let at = -1;
  for (let i = 0; i < VIGNETTES.length; i++) if (VIGNETTES[i].id === current) at = i;
  return VIGNETTES[(at + 1) % VIGNETTES.length].id;
}

export interface QuizTally { answered: number; correct: number }

export const EMPTY_TALLY: QuizTally = { answered: 0, correct: 0 };

/** the running score after one more answer */
export const tallyAfter = (t: QuizTally, correct: boolean): QuizTally => ({ answered: t.answered + 1, correct: t.correct + (correct ? 1 : 0) });

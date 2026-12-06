import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Digestive question bank, part B: conditions, procedures and drugs.
 * Every keyed answer rests on a statement of the canonical page(s) in `refs` (draft: awaiting clinical review).
 * Patients and values are synthetic teaching examples; no question asks for a drug dose.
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

const GIB = 'Gastrointestinal bleeding';
const ACUTE = 'The acute abdomen';
const LIVER = 'Liver disease';
const BILIARY = 'Biliary tract and pancreas';
const BOWEL = 'Bowel disease';
const BEDSIDE = 'Bedside procedures and imaging';
const INTERV = 'Endoscopy, intervention and nutrition support';
const DRUGS = 'Drugs for the digestive system';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const UGIB = 'src.ugib-acg-2021';
const LGIB = 'src.lgib-acg-2023';
const BAVENO = 'src.portal-hypertension-baveno-vii';
const ASCITES = 'src.ascites-aasld-2021';
const HE = 'src.hepatic-encephalopathy-2014';
const ALF = 'src.alf-acg-2023';

const ACUTE_ROLES: PlatformRole[] = ['paramedic', 'er-nurse', 'er-doctor'];
const WARD_ROLES: PlatformRole[] = ['nursing-student', 'er-nurse', 'medical-student', 'er-doctor'];

export const PART: Question[] = [
  // ─── Gastrointestinal bleeding (4) ────────────────────────────────────────
  q(
    'first-hemoglobin-normal-early-bleed', GIB, 'interpretation', 2,
    'Thirty minutes after vomiting a large amount of fresh blood, a patient has a heart rate of 124/min and a blood pressure of 92/58 mmHg. The first hemoglobin is within the reference interval. How should that result be read?',
    ['It shows the blood loss has been small', 'It means the vomit was probably not blood', 'It does not reflect the loss yet: whole blood has been lost, and hemoglobin falls only as fluid moves in or is given', 'It shows the bleeding has stopped'],
    2,
    'In sudden bleeding, red cells and plasma are lost together, so the concentration of [[lab.hemoglobin|hemoglobin]] in what remains is unchanged at first; it falls over hours as fluid shifts into the circulation or is infused. Early in [[cond.upper-gi-bleeding|upper gastrointestinal bleeding]] the pulse, blood pressure and mental state measure severity better than the first blood count. The [[tool.gi-bleed-triage]] shows this trap.',
    ['cond.upper-gi-bleeding', 'find.hematemesis', 'lab.hemoglobin', 'tool.gi-bleed-triage'], [UGIB, TIETZ], ACUTE_ROLES,
  ),
  q(
    'painless-hematochezia-older-adult', GIB, 'interpretation', 2,
    'A 78-year-old suddenly passes a large amount of dark red blood from the rectum with no abdominal pain. The circulation is stable. Which cause is most likely?',
    ['An anal fissure', 'Infectious colitis', 'Ischemic colitis', 'Bleeding from a colonic diverticulum'],
    3,
    'Diverticular bleeding is the most common cause of a large, painless [[cond.lower-gi-bleeding|lower gastrointestinal bleed]] in older adults; it is arterial, starts abruptly and often stops by itself. Colitis from infection or ischemia usually brings pain and diarrhea, and a fissure causes pain on passing stool with small streaks of blood. Note that bleeding from diverticula is a different problem from [[cond.diverticulitis|diverticulitis]], which is inflammation.',
    ['cond.lower-gi-bleeding', 'find.hematochezia', 'cond.diverticulitis', 'proc.colonoscopy'], [LGIB],
  ),
  q(
    'variceal-bleed-restrictive-transfusion', GIB, 'decision', 3,
    'A patient with cirrhosis is bleeding from esophageal varices. After initial resuscitation the circulation is stable. Why do teams avoid transfusing red cells up to a normal hemoglobin?',
    ['Blood is too scarce to use in liver disease', 'Transfused blood cannot carry oxygen in cirrhosis', 'Raising the blood volume too far raises portal pressure and can restart or worsen the bleeding', 'A normal hemoglobin causes hepatic encephalopathy'],
    2,
    'Pressure in the portal vein rises with the volume of blood returning to it, so over-filling the circulation pushes more blood through the varices. Guidance for [[cond.variceal-bleeding|variceal bleeding]] therefore recommends a restrictive transfusion strategy, alongside a drug that lowers portal pressure such as [[drug.octreotide|octreotide]], antibiotics and early [[proc.endoscopic-hemostasis|endoscopic banding]]. A patient who is bleeding out still needs blood without delay.',
    ['cond.variceal-bleeding', 'cond.portal-hypertension', 'drug.octreotide', 'proc.endoscopic-hemostasis'], [BAVENO], ['er-nurse', 'er-doctor', 'medical-student'],
  ),
  q(
    'iron-deficiency-anemia-older-adult-colon', GIB, 'decision', 2,
    'A 68-year-old man is found to have iron deficiency anemia. He has no symptoms from the gut and has not seen any blood. What does this finding call for?',
    ['Iron tablets alone, with a repeat blood count in a year', 'Examination of the digestive tract for a source of slow blood loss, including the colon', 'A diet richer in red meat and no tests', 'Nothing, because mild anemia is expected at this age'],
    1,
    'In men and in women after the menopause, iron deficiency means blood is being lost until shown otherwise, and the gut is the usual site. Tumours of the right side of the colon bleed slowly and unseen, so [[cond.colorectal-cancer|colorectal cancer]] can present with anemia alone; the colon is examined by [[proc.colonoscopy|colonoscopy]], and the upper tract by [[proc.upper-endoscopy|endoscopy]]. See [[lab.ferritin]] for how iron deficiency is shown.',
    ['cond.colorectal-cancer', 'proc.colonoscopy', 'lab.ferritin', 'lab.hemoglobin'], [OPENSTAX, TIETZ],
  ),

  // ─── The acute abdomen (5) ────────────────────────────────────────────────
  q(
    'appendicitis-pain-migration', ACUTE, 'interpretation', 1,
    'In appendicitis, pain often starts around the umbilicus and after some hours moves to the right lower abdomen, where it is sharp and worse on movement. What does the move signify?',
    ['The appendix has ruptured', 'The infection has spread to the right kidney', 'The pain was first caused by constipation', 'Inflammation has reached the lining of the abdominal wall next to the appendix'],
    3,
    'The first, vague pain is visceral pain from the swollen appendix itself; once the inflammation touches the parietal [[anat.peritoneum|peritoneum]], which has precise sensory nerves, the pain is felt exactly over the appendix and comes with localised [[find.peritonism|guarding]] (see [[cond.appendicitis]]). Not every patient follows this sequence, particularly the very young, the old and pregnant women.',
    ['cond.appendicitis', 'find.abdominal-pain', 'find.peritonism', 'anat.large-intestine'], ['src.appendicitis-wses-2020', OPENSTAX],
  ),
  q(
    'small-bowel-obstruction-adhesions', ACUTE, 'recall', 1,
    'An adult who had abdominal surgery ten years ago presents with colicky pain, vomiting, distension and no bowel movements. What is the most common cause of small bowel obstruction in such a patient?',
    ['A swallowed foreign body', 'Bands of scar tissue (adhesions) from the earlier operation', 'A gallstone lodged in the ileum', 'Cancer of the small intestine'],
    1,
    'Adhesions that form after surgery are the leading cause of small [[cond.bowel-obstruction|bowel obstruction]] in adults who have had an operation; hernias are the other common cause, so the groins and scars are always examined (see [[anat.abdominal-wall]]). Obstruction of the large bowel, by contrast, is most often caused by a tumour.',
    ['cond.bowel-obstruction', 'anat.abdominal-wall', 'find.abdominal-distension', 'proc.nasogastric-tube'], [OPENSTAX],
  ),
  q(
    'ileus-versus-mechanical-obstruction', ACUTE, 'interpretation', 2,
    'Three days after a major abdominal operation, a patient has a distended abdomen, has passed no gas, has mild continuous discomfort without colic, and has very quiet bowel sounds. Which diagnosis fits best?',
    ['Mechanical small bowel obstruction with strangulation', 'Perforation of the bowel', 'Acute gastroenteritis', 'Paralytic ileus'],
    3,
    'In [[cond.paralytic-ileus|paralytic ileus]] the gut is not blocked but has stopped moving, typically after surgery, with electrolyte disturbances such as a low [[lab.potassium|potassium]], or with opioids; the abdomen is quiet and the discomfort is steady. Mechanical [[cond.bowel-obstruction|obstruction]] causes waves of colic and, early on, loud high-pitched sounds. Severe constant pain, fever or peritonism would point to something worse and need urgent review.',
    ['cond.paralytic-ileus', 'cond.bowel-obstruction', 'phys.gi-motility', 'lab.potassium'], [OPENSTAX], WARD_ROLES,
  ),
  q(
    'free-air-under-diaphragm', ACUTE, 'interpretation', 2,
    'A patient with sudden severe upper abdominal pain and a rigid abdomen has an upright chest radiograph that shows a thin dark crescent of gas between the right side of the diaphragm and the liver. What does this show?',
    ['Normal gas in the stomach', 'Free gas in the peritoneal cavity from a perforated hollow organ', 'A collapsed lung', 'Gas inside the bile ducts'],
    1,
    'Gas that escapes from a perforated stomach, duodenum or bowel rises to the highest point, which is under the diaphragm when the patient is upright (see [[cond.gi-perforation]]). A perforated [[cond.peptic-ulcer-disease|peptic ulcer]] is a classic cause. A normal radiograph does not exclude perforation; [[proc.abdominal-ct|CT]] is more sensitive, and the patient needs urgent surgical review.',
    ['cond.gi-perforation', 'cond.peptic-ulcer-disease', 'find.peritonism', 'proc.abdominal-ct'], [OPENSTAX], ACUTE_ROLES,
  ),
  q(
    'mesenteric-ischemia-normal-lactate', ACUTE, 'safety', 3,
    'Acute mesenteric ischemia is suspected in an older patient with severe abdominal pain. The first blood lactate is normal. What is the correct next thought?',
    ['A normal lactate excludes the diagnosis', 'Wait and repeat the lactate tomorrow before any imaging', 'A normal lactate does not exclude it; if suspicion remains, urgent CT imaging of the mesenteric vessels is needed', 'Arrange a colonoscopy in the next few days'],
    2,
    '[[lab.lactate|Lactate]] tends to rise late in [[cond.mesenteric-ischemia|mesenteric ischemia]], when the bowel wall is already badly damaged, and no blood test rules the condition out early. The diagnosis rests on suspicion from the history and on [[proc.abdominal-ct|CT]] with contrast in the arteries, because delay costs bowel.',
    ['cond.mesenteric-ischemia', 'lab.lactate', 'proc.abdominal-ct', 'anat.mesenteric-circulation'], [OPENSTAX, TIETZ], ['er-nurse', 'er-doctor', 'medical-student'],
  ),

  // ─── Liver disease (5) ────────────────────────────────────────────────────
  q(
    'alcohol-ast-greater-than-alt', LIVER, 'interpretation', 2,
    'A liver panel shows AST and ALT both moderately raised, with AST about twice the ALT, and a raised GGT. Which cause does this pattern suggest most strongly?',
    ['Acute viral hepatitis', 'Alcohol-related liver disease', 'A stone in the common bile duct', 'Hemolysis'],
    1,
    'In most liver cell injury [[lab.alt|ALT]] is as high as or higher than [[lab.ast|AST]]; in [[cond.alcohol-related-liver-disease|alcohol-related liver disease]] the pattern is typically reversed, with modest rises and a raised [[lab.ggt|GGT]]. Acute [[cond.viral-hepatitis|viral hepatitis]] usually gives far higher values with ALT leading. A ratio is a clue, never a diagnosis; build the patterns in the [[tool.liver-panel-interpreter]].',
    ['cond.alcohol-related-liver-disease', 'lab.ast', 'lab.alt', 'lab.ggt', 'tool.liver-panel-interpreter'], [TIETZ],
  ),
  q(
    'portal-hypertension-low-platelets', LIVER, 'interpretation', 2,
    'A patient with cirrhosis has an enlarged spleen and a low platelet count. What links these two findings?',
    ['The bone marrow has been replaced by scar tissue', 'Platelets are lost in the urine', 'The spleen is infected', 'High pressure in the portal system congests and enlarges the spleen, which then holds and removes more platelets'],
    3,
    'The splenic vein drains into the portal vein, so [[cond.portal-hypertension|portal hypertension]] backs blood up into the spleen, which enlarges and traps platelets. The diseased liver also makes less of the hormone that drives platelet production. A falling [[lab.platelet-count|platelet count]] is often one of the earliest laboratory hints of [[cond.cirrhosis|cirrhosis]].',
    ['cond.portal-hypertension', 'cond.cirrhosis', 'anat.portal-venous-system', 'lab.platelet-count'], [BAVENO, TIETZ],
  ),
  q(
    'encephalopathy-find-the-trigger', LIVER, 'decision', 2,
    'A patient with known cirrhosis becomes drowsy and confused over two days, with a flapping tremor. Apart from starting treatment, what is the most important step?',
    ['Order a brain scan and wait for the result before doing anything else', 'Look for a trigger such as infection, bleeding into the gut, constipation, dehydration or a sedative drug', 'Restrict all dietary protein for several weeks', 'Use the blood ammonia level to decide how severe the episode is'],
    1,
    'Most episodes of [[cond.hepatic-encephalopathy|hepatic encephalopathy]] have a precipitating cause, and treating it matters as much as [[drug.lactulose|lactulose]]: infection (including [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]]), gastrointestinal bleeding, constipation, loss of fluid and electrolytes, and sedatives are the usual ones. Long protein restriction is harmful in cirrhosis, and [[lab.ammonia|ammonia]] levels do not grade severity. Other causes of confusion still have to be considered.',
    ['cond.hepatic-encephalopathy', 'find.asterixis', 'drug.lactulose', 'cond.spontaneous-bacterial-peritonitis'], [HE], WARD_ROLES,
  ),
  q(
    'sbp-diagnostic-tap-neutrophils', LIVER, 'decision', 3,
    'A patient with cirrhosis and ascites is admitted with mild abdominal discomfort, a low-grade fever and new confusion. Which test establishes or excludes spontaneous bacterial peritonitis?',
    ['A blood white cell count', 'An abdominal radiograph', 'A sample of ascitic fluid for a neutrophil count and culture', 'A stool culture'],
    2,
    '[[cond.spontaneous-bacterial-peritonitis|Spontaneous bacterial peritonitis]] can be nearly silent, so anyone with cirrhosis and [[find.ascites|ascites]] who is admitted unwell has a diagnostic [[proc.paracentesis|paracentesis]]. The diagnosis is made when the neutrophil count of the fluid is 250 cells per cubic millimetre or more, and antibiotics start without waiting for the culture (see [[lab.ascitic-fluid-analysis]]).',
    ['cond.spontaneous-bacterial-peritonitis', 'proc.paracentesis', 'lab.ascitic-fluid-analysis', 'find.ascites'], [ASCITES], ['er-doctor', 'medical-student', 'er-nurse'],
  ),
  q(
    'acute-liver-failure-definition', LIVER, 'recall', 3,
    'Which combination defines acute liver failure in an adult with a severe new liver injury and no previous liver disease?',
    ['Jaundice and a raised alkaline phosphatase', 'A prolonged INR together with any degree of hepatic encephalopathy', 'Very high AST and ALT alone', 'Ascites and a low albumin'],
    1,
    '[[cond.acute-liver-failure|Acute liver failure]] is defined by loss of function, not by how high the enzymes are: impaired clotting (an INR of 1.5 or more) plus altered mental state from [[cond.hepatic-encephalopathy|encephalopathy]], in someone without pre-existing cirrhosis and with an illness of less than 26 weeks. Such patients are discussed early with a liver transplant centre. Paracetamol (acetaminophen) overdose is a leading cause, treated with [[drug.acetylcysteine|acetylcysteine]].',
    ['cond.acute-liver-failure', 'lab.pt-inr', 'cond.hepatic-encephalopathy', 'drug.acetylcysteine'], [ALF],
  ),

  // ─── Biliary tract and pancreas (3) ───────────────────────────────────────
  q(
    'biliary-colic-versus-cholecystitis', BILIARY, 'interpretation', 2,
    'Two patients with gallstones have right upper abdominal pain after a fatty meal. In the first the pain settles within a few hours and there is no fever. In the second the pain has lasted all day, with fever and pain that stops the breath in when the examiner presses under the right ribs. What are the diagnoses?',
    ['Acute cholangitis in both', 'Acute cholecystitis in the first; biliary colic in the second', 'Acute pancreatitis in the first; biliary colic in the second', 'Biliary colic in the first; acute cholecystitis in the second'],
    3,
    'A stone that blocks the cystic duct briefly causes pain that passes when the stone falls back: biliary colic (see [[cond.gallstones]]). If it stays stuck, the gallbladder wall becomes inflamed: [[cond.acute-cholecystitis|acute cholecystitis]], with lasting pain, fever, raised inflammatory markers and a catch in breathing on palpation (Murphy sign). [[proc.abdominal-ultrasound|Ultrasound]] is the usual first imaging test for both.',
    ['cond.gallstones', 'cond.acute-cholecystitis', 'proc.abdominal-ultrasound', 'proc.cholecystectomy'], ['src.cholecystitis-tg18'],
  ),
  q(
    'cholangitis-needs-drainage', BILIARY, 'decision', 2,
    'A patient has fever with shaking chills, jaundice and right upper abdominal pain, and is becoming hypotensive. Fluids and antibiotics have been started. Which further step treats the cause?',
    ['Drainage of the blocked bile duct, usually by ERCP', 'An oral bile-salt tablet', 'Removal of the gallbladder in several weeks, with nothing sooner', 'A low-fat diet'],
    0,
    'Fever, jaundice and right upper abdominal pain (Charcot triad) point to [[cond.acute-cholangitis|acute cholangitis]]: infected bile under pressure behind a blockage, most often a stone. Antibiotics cannot clear an undrained infection, so the duct is decompressed, usually by [[proc.ercp|ERCP]], and urgently when there is shock or confusion. The triad is not present in every case.',
    ['cond.acute-cholangitis', 'proc.ercp', 'find.jaundice', 'anat.biliary-tree'], ['src.cholangitis-tg18', 'src.ssc-2021'], ACUTE_ROLES,
  ),
  q(
    'pancreatitis-two-of-three', BILIARY, 'recall', 2,
    'Acute pancreatitis is diagnosed when two of three features are present. Which list gives the three?',
    ['Fever, jaundice and a raised white cell count', 'Typical upper abdominal pain, a lipase or amylase at least three times the upper reference limit, and characteristic findings on imaging', 'Vomiting, diarrhea and weight loss', 'A raised glucose, a low calcium and a raised lactate'],
    1,
    'The revised Atlanta definition of [[cond.acute-pancreatitis|acute pancreatitis]] needs two of: characteristic pain (upper abdomen, often through to the back), [[lab.lipase|lipase]] or amylase at least three times the upper limit, and typical imaging. So a patient with typical pain and a clearly raised lipase does not need a CT to make the diagnosis. How high the lipase goes does not predict how severe the attack will be.',
    ['cond.acute-pancreatitis', 'lab.lipase', 'anat.pancreas', 'proc.abdominal-ct'], ['src.pancreatitis-atlanta-2012', 'src.pancreatitis-acg-2024'],
  ),

  // ─── Bowel disease (3) ────────────────────────────────────────────────────
  q(
    'c-difficile-soap-and-water', BOWEL, 'safety', 1,
    'A nurse has just finished caring for a patient with Clostridioides difficile infection and has removed gloves and gown. How should the hands be cleaned?',
    ['Alcohol hand rub is enough', 'No cleaning is needed because gloves were worn', 'Wipe the hands with a dry paper towel', 'Wash with soap and water'],
    3,
    'C. difficile forms spores that alcohol does not reliably kill; washing with soap and water removes them physically. Gloves reduce but do not prevent contamination of the hands. Together with contact precautions and cleaning of the room, this limits spread on the ward (see [[cond.c-difficile-infection]]).',
    ['cond.c-difficile-infection', 'find.diarrhea'], ['src.who-hand-hygiene-2009'], WARD_ROLES,
  ),
  q(
    'crohn-versus-ulcerative-colitis', BOWEL, 'recall', 2,
    'Which description distinguishes Crohn disease from ulcerative colitis?',
    ['Crohn disease affects only the rectum; ulcerative colitis affects only the small intestine', 'Crohn disease involves only the surface lining; ulcerative colitis involves the full thickness of the wall', 'Crohn disease can affect any part of the gut in separate patches and through the full thickness of the wall; ulcerative colitis is continuous from the rectum upward and limited to the lining of the colon', 'There is no difference in where they occur'],
    2,
    'Both are forms of [[cond.inflammatory-bowel-disease|inflammatory bowel disease]]. Full-thickness, patchy inflammation in Crohn disease explains its narrowings, fistulas and disease around the anus; the continuous, superficial inflammation of ulcerative colitis explains bloody diarrhea with urgency. [[proc.colonoscopy|Colonoscopy]] with biopsies tells them apart in most patients.',
    ['cond.inflammatory-bowel-disease', 'proc.colonoscopy', 'find.diarrhea', 'find.hematochezia'], [OPENSTAX],
  ),
  q(
    'celiac-test-before-gluten-free', BOWEL, 'decision', 2,
    'A patient with long-standing bloating, loose stools and iron deficiency asks whether to stop eating gluten before being tested for celiac disease. What is the correct advice?',
    ['Keep eating gluten until the tests are complete, because the antibody and biopsy findings fade on a gluten-free diet', 'Stop gluten now; the tests are unaffected', 'Testing is unnecessary if the symptoms improve without gluten', 'Stop gluten for a month, then test'],
    0,
    'In [[cond.celiac-disease|celiac disease]], gluten drives an immune reaction that flattens the lining of the small intestine and produces the antibodies used for testing. Both recover when gluten is removed, so testing on a gluten-free diet can miss the disease; a firm diagnosis matters because the diet is lifelong. The damaged lining explains poor absorption of iron and other nutrients (see [[phys.digestion-and-absorption]]).',
    ['cond.celiac-disease', 'phys.digestion-and-absorption', 'anat.small-intestine'], [OPENSTAX],
  ),

  // ─── Bedside procedures and imaging (5) ───────────────────────────────────
  q(
    'abdominal-exam-sequence', BEDSIDE, 'recall', 1,
    'Which sequence is recommended for examining an abdomen in a patient with pain?',
    ['Deep palpation of the painful area first, then inspection', 'Percussion, then palpation, then inspection, then listening', 'Inspection, then listening, then percussion and gentle palpation, starting away from the painful area', 'Palpation only; the other steps add nothing'],
    2,
    'Looking first shows scars, distension and how the patient lies; listening is conventionally done before the hands disturb the bowel; palpation starts lightly and far from the pain, so that guarding in the tender area can be told from general tensing (see [[proc.abdominal-examination]]). Watch the patient\'s face, and examine the groins for hernias.',
    ['proc.abdominal-examination', 'find.peritonism', 'find.abdominal-pain'], [OPENSTAX],
  ),
  q(
    'ng-tube-position-check', BEDSIDE, 'safety', 2,
    'A nasogastric tube has been inserted for feeding. Which approach to confirming its position before anything is put down it is safe?',
    ['Inject air and listen over the stomach for a "whoosh"', 'Check that the patient is not coughing', 'Confirm by an accepted method such as the pH of aspirated fluid or a radiograph, following local policy', 'See whether water runs in easily'],
    2,
    'A tube in the airway can be silent, and feed delivered into the lung can be fatal. Listening for injected air is unreliable because the sound is transmitted from the lung or esophagus as well. Position is confirmed by testing aspirate for acid or by a radiograph read by a competent person, as local policy sets out (see [[proc.nasogastric-tube]] and [[proc.enteral-nutrition]]).',
    ['proc.nasogastric-tube', 'proc.enteral-nutrition'], [OPENSTAX], WARD_ROLES,
  ),
  q(
    'paracentesis-vessel-to-avoid', BEDSIDE, 'safety', 3,
    'For paracentesis the needle is usually inserted in a lower quadrant, well to the side of the rectus muscle. Which structure does this position chiefly avoid?',
    ['The femoral nerve', 'The portal vein', 'The ureter', 'The inferior epigastric artery, which runs within the rectus sheath'],
    3,
    'The inferior epigastric vessels run upward behind the rectus muscle, and puncturing them can cause serious bleeding into the abdominal wall, so the entry point is kept lateral to the muscle and away from scars and visible veins; ultrasound is widely used to pick a safe pocket of fluid (see [[proc.paracentesis]] and [[anat.abdominal-wall]]). When a large volume is drained in cirrhosis, guidance recommends giving albumin to protect the circulation.',
    ['proc.paracentesis', 'anat.abdominal-wall', 'find.ascites'], [ASCITES, OPENSTAX], ['er-doctor', 'medical-student'],
  ),
  q(
    'fast-negative-does-not-exclude', BEDSIDE, 'interpretation', 2,
    'After a road traffic collision, a FAST ultrasound examination shows no free fluid. The patient still has abdominal pain and tenderness. What does the negative scan mean?',
    ['Abdominal injury has been excluded and no further tests are needed', 'The scan was certainly done incorrectly', 'No large amount of free fluid was seen at that moment; injuries to the bowel, the solid organs without much bleeding and the retroperitoneum can still be present', 'The pain must come from the chest wall'],
    2,
    'The [[proc.fast-exam|FAST examination]] looks for free fluid around the liver, spleen, pelvis and heart; it is a quick way to rule in bleeding in an unstable patient, not a way to rule injury out. It misses small volumes, bowel and retroperitoneal injuries, so a stable patient with continuing concern has [[proc.abdominal-ct|CT]] or repeated assessment.',
    ['proc.fast-exam', 'proc.abdominal-ct', 'anat.peritoneum'], ['src.atls-10'], ACUTE_ROLES,
  ),
  q(
    'dusky-stoma-urgent-review', BEDSIDE, 'safety', 1,
    'On the first day after formation of a colostomy, the stoma, which was pink and moist earlier, now looks dark purple to black and dry. What should the nurse do?',
    ['Record it and look again at the next routine check', 'Apply a tighter appliance to support it', 'Report it urgently to the surgical team, because the colour suggests the stoma is losing its blood supply', 'Clean it firmly to remove the dark layer'],
    2,
    'A healthy stoma is pink to red and moist, like the inside of the mouth. A dusky, dark or black stoma may be ischemic and can die back, which may need a return to theatre, so it is escalated at once and not left to the next check (see [[proc.ostomy-care]]). Some swelling and a little bleeding on touch are expected early on.',
    ['proc.ostomy-care', 'anat.large-intestine'], [OPENSTAX], ['nursing-student', 'er-nurse'],
  ),

  // ─── Endoscopy, intervention and nutrition support (4) ────────────────────
  q(
    'ercp-commonest-complication', INTERV, 'recall', 2,
    'A patient has severe upper abdominal pain and vomiting six hours after ERCP for a bile duct stone. Which complication of the procedure is the most common and must be considered first?',
    ['Acute appendicitis', 'Acute pancreatitis', 'Bowel obstruction', 'Hepatic encephalopathy'],
    1,
    'Instruments and contrast at the shared opening of the bile and pancreatic ducts can inflame the pancreas, so [[cond.acute-pancreatitis|pancreatitis]] is the most frequent serious complication of [[proc.ercp|ERCP]]; bleeding, perforation and infection of the bile ducts are the others. This risk is why ERCP is kept for treatment and is not used simply to look.',
    ['proc.ercp', 'cond.acute-pancreatitis', 'anat.biliary-tree', 'lab.lipase'], ['src.pancreatitis-acg-2024'],
  ),
  q(
    'balloon-tamponade-bridge-airway', INTERV, 'safety', 3,
    'A patient is bleeding uncontrollably from esophageal varices despite drugs and attempted endoscopic treatment, and a tamponade balloon is being considered. Which statement is correct?',
    ['It is a definitive treatment that can stay in place for a week', 'It is safest in an awake patient without airway protection', 'It replaces the need for blood products', 'It is a temporary bridge to definitive treatment, used with the airway protected first'],
    3,
    '[[proc.balloon-tamponade|Balloon tamponade]] presses on the varices to buy time, for hours and not days, until repeat endoscopy or [[proc.tips|TIPS]] can be done. It carries real risks, including aspiration, pressure damage and rupture of the esophagus if a balloon is inflated in the wrong place, so the airway is normally secured by intubation and position is checked before full inflation. It is used by trained teams following a local protocol.',
    ['proc.balloon-tamponade', 'cond.variceal-bleeding', 'proc.tips', 'proc.endoscopic-hemostasis'], [BAVENO], ['er-doctor', 'er-nurse'],
  ),
  q(
    'tips-encephalopathy-risk', INTERV, 'interpretation', 3,
    'A TIPS creates a channel inside the liver between the portal vein and a hepatic vein to lower portal pressure. Which complication follows directly from how it works?',
    ['Gallstones, because bile flow stops', 'Bowel obstruction, because the gut loses its blood supply', 'New or worse hepatic encephalopathy, because gut blood bypasses the liver cells', 'Pancreatitis, because the pancreatic duct is blocked'],
    2,
    'The shunt lowers [[cond.portal-hypertension|portal pressure]], which helps control variceal bleeding and resistant [[find.ascites|ascites]], but the blood that passes through it is no longer cleared of ammonia and other gut-derived substances by the liver. [[cond.hepatic-encephalopathy|Hepatic encephalopathy]] is therefore the characteristic drawback of [[proc.tips|TIPS]], and patients are selected with this in mind.',
    ['proc.tips', 'cond.portal-hypertension', 'cond.hepatic-encephalopathy', 'phys.portal-blood-flow'], [BAVENO, HE],
  ),
  q(
    'enteral-before-parenteral', INTERV, 'decision', 2,
    'A patient cannot eat safely after a stroke but has a working gut. Which statement about the choice between tube feeding into the gut and feeding into a vein is correct?',
    ['Tube feeding into the gut is preferred when the gut works; feeding into a vein is kept for when the gut cannot be used, and adds the risks of a central line', 'Feeding into a vein is always preferred because it is more reliable', 'The two carry the same risks, so the choice does not matter', 'Neither should start until the patient has lost a tenth of their body weight'],
    0,
    '"If the gut works, use it": [[proc.enteral-nutrition|enteral feeding]] keeps the gut lining healthy and avoids a central venous line. [[proc.parenteral-nutrition|Parenteral nutrition]] is for a gut that is blocked, too short, leaking or not absorbing; its particular risks are line infection, high blood glucose and disturbed liver tests, and both routes can cause refeeding problems (see [[phys.nutrition-and-energy-balance]]).',
    ['proc.enteral-nutrition', 'proc.parenteral-nutrition', 'phys.nutrition-and-energy-balance'], [OPENSTAX, 'src.catheter-infection-2011'],
  ),

  // ─── Drugs for the digestive system (6) ───────────────────────────────────
  q(
    'ppi-mechanism-proton-pump', DRUGS, 'recall', 1,
    'How do proton pump inhibitors reduce stomach acid?',
    ['They neutralise acid already in the stomach', 'They block histamine receptors on the parietal cell', 'They block the pump in the parietal cell that moves hydrogen ions into the stomach, the final step of acid secretion', 'They coat the ulcer with a protective layer'],
    2,
    '[[drug.proton-pump-inhibitors|Proton pump inhibitors]] switch off the hydrogen–potassium pump of the parietal cell, so acid falls whatever is stimulating the cell (see [[phys.gastric-secretion]]). [[drug.h2-receptor-antagonists|H2-receptor antagonists]] block only the histamine signal, and antacids merely neutralise acid already made. Less acid lets ulcers heal and makes a clot over a bleeding ulcer more stable.',
    ['drug.proton-pump-inhibitors', 'phys.gastric-secretion', 'drug.h2-receptor-antagonists', 'cond.peptic-ulcer-disease'], [OPENSTAX, UGIB],
  ),
  q(
    'octreotide-lowers-portal-pressure', DRUGS, 'recall', 2,
    'Why is octreotide given in suspected variceal bleeding?',
    ['It neutralises stomach acid', 'It narrows the arteries supplying the gut, which lowers blood flow and pressure in the portal system', 'It makes platelets stick together', 'It kills gut bacteria'],
    1,
    '[[drug.octreotide|Octreotide]] is a long-acting relative of somatostatin. By reducing blood flow into the gut it lowers the flow and pressure in the portal vein and so in the varices; it is started as soon as [[cond.variceal-bleeding|variceal bleeding]] is suspected, before endoscopy. It does not replace resuscitation, antibiotics or banding.',
    ['drug.octreotide', 'cond.variceal-bleeding', 'cond.portal-hypertension', 'phys.portal-blood-flow'], [BAVENO],
  ),
  q(
    'antiemetic-class-adverse-effects', DRUGS, 'safety', 2,
    'Which pairing of an antiemetic with a characteristic adverse effect is correct?',
    ['Ondansetron: sudden muscle spasms of the face and neck', 'Metoclopramide: severe constipation only', 'Ondansetron: stops all bowel movement permanently', 'Metoclopramide: abnormal movements such as acute spasms of the face and neck; ondansetron: lengthening of the QT interval'],
    3,
    'Metoclopramide blocks dopamine receptors and can cause movement disorders, including acute dystonia, most often in young adults, and it is avoided when [[cond.bowel-obstruction|bowel obstruction]] is suspected because it drives the gut. Ondansetron blocks serotonin receptors and can lengthen the QT interval on the ECG, which matters with other QT-prolonging drugs or low potassium and magnesium (see [[drug.antiemetics]]).',
    ['drug.antiemetics', 'phys.vomiting-reflex', 'find.nausea-and-vomiting'], [OPENSTAX], WARD_ROLES,
  ),
  q(
    'laxative-avoid-in-obstruction', DRUGS, 'safety', 2,
    'A patient has had no bowel movement for four days and now has colicky pain, vomiting and a distended, drum-like abdomen. A stimulant laxative is written up. What is the right action?',
    ['Give it, and double the amount if it does not work', 'Give it with a large glass of water', 'Withhold it and ask for the patient to be reviewed, because the picture suggests obstruction', 'Give a bulk-forming fibre supplement in its place'],
    2,
    'Colic, vomiting and distension with absent stool suggest [[cond.bowel-obstruction|bowel obstruction]], not simple [[find.constipation|constipation]]. Stimulant [[drug.laxatives|laxatives]] make the gut contract against the blockage and bulk-forming agents add to the load above it; the patient needs assessment and usually imaging first.',
    ['drug.laxatives', 'find.constipation', 'cond.bowel-obstruction'], [OPENSTAX], WARD_ROLES,
  ),
  q(
    'lactulose-mechanism-and-target', DRUGS, 'interpretation', 2,
    'How does lactulose help in hepatic encephalopathy, and how is its effect judged?',
    ['It is absorbed and removes ammonia in the liver; it is judged by the blood ammonia level', 'It acidifies the colon so ammonia is trapped as ammonium and passed in the stool; it is adjusted to produce a few soft stools a day', 'It sedates the patient; it is judged by the level of sleepiness', 'It thickens the stool; it is adjusted until stools stop'],
    1,
    '[[drug.lactulose|Lactulose]] is a sugar the small intestine cannot absorb. Bacteria in the colon turn it into acids, which hold ammonia in the gut as ammonium, and its laxative effect clears the bowel. The amount is adjusted to two or three soft stools a day; too much causes diarrhea, dehydration and low potassium, which can themselves worsen [[cond.hepatic-encephalopathy|encephalopathy]].',
    ['drug.lactulose', 'cond.hepatic-encephalopathy', 'lab.ammonia'], [HE], WARD_ROLES,
  ),
  q(
    'acetylcysteine-glutathione-timing', DRUGS, 'interpretation', 3,
    'How does acetylcysteine protect the liver after a paracetamol (acetaminophen) overdose, and what does this imply about timing?',
    ['It restores glutathione, which neutralises the toxic product of paracetamol; it works best started early but is still given to late presenters', 'It binds paracetamol in the stomach, so it is useless after one hour', 'It speeds removal of paracetamol by the kidneys, so timing does not matter', 'It blocks absorption of paracetamol from the gut, so it must be given before the overdose'],
    0,
    'A small part of each dose of paracetamol is turned by liver enzymes into a reactive product that glutathione normally mops up; in overdose glutathione runs out and liver cells die (see [[phys.hepatic-drug-metabolism]]). [[drug.acetylcysteine|Acetylcysteine]] replaces glutathione, and it is most protective when started within the first hours, yet it still improves outcome in established [[cond.acute-liver-failure|acute liver failure]]. Whether to treat is decided from the history and the [[lab.acetaminophen-level|paracetamol level]] against time.',
    ['drug.acetylcysteine', 'cond.acute-liver-failure', 'phys.hepatic-drug-metabolism', 'lab.acetaminophen-level'], [ALF, TIETZ],
  ),
];

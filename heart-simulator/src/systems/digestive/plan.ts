import type { ModulePlan } from '@/platform/modules/types';

/**
 * The planned content of the digestive module: canonical ids only, no content. Every id is unique across the platform
 * and each concept has exactly one owner (see docs/full-body/AUTHORING_GUIDE.md §1.8).
 */
export const PLAN: ModulePlan = {
  system: 'digestive',
  articles: [
    // anatomy — Upper digestive tract
    { id: 'anat.oral-cavity', title: 'Mouth, teeth and salivary glands', kind: 'anatomy', group: 'Upper digestive tract' },
    { id: 'anat.esophagus', title: 'Esophagus', kind: 'anatomy', group: 'Upper digestive tract' },
    { id: 'anat.stomach', title: 'Stomach', kind: 'anatomy', group: 'Upper digestive tract' },
    // anatomy — Bowel
    { id: 'anat.small-intestine', title: 'Small intestine', kind: 'anatomy', group: 'Bowel' },
    { id: 'anat.large-intestine', title: 'Colon and appendix', kind: 'anatomy', group: 'Bowel' },
    { id: 'anat.rectum-and-anus', title: 'Rectum and anal canal', kind: 'anatomy', group: 'Bowel' },
    { id: 'anat.enteric-nervous-system', title: 'Enteric nervous system', kind: 'anatomy', group: 'Bowel' },
    // anatomy — Liver, biliary tree and pancreas
    { id: 'anat.liver', title: 'Liver and liver lobules', kind: 'anatomy', group: 'Liver, biliary tree and pancreas' },
    { id: 'anat.portal-venous-system', title: 'Portal venous system', kind: 'anatomy', group: 'Liver, biliary tree and pancreas' },
    { id: 'anat.biliary-tree', title: 'Gallbladder and biliary tree', kind: 'anatomy', group: 'Liver, biliary tree and pancreas' },
    { id: 'anat.pancreas', title: 'Pancreas', kind: 'anatomy', group: 'Liver, biliary tree and pancreas' },
    // anatomy — Abdominal cavity
    { id: 'anat.peritoneum', title: 'Peritoneum and mesentery', kind: 'anatomy', group: 'Abdominal cavity' },
    { id: 'anat.abdominal-wall', title: 'Abdominal wall and inguinal canal', kind: 'anatomy', group: 'Abdominal cavity' },
    { id: 'anat.mesenteric-circulation', title: 'Mesenteric arteries', kind: 'anatomy', group: 'Abdominal cavity' },
    // physiology — Moving and breaking down food
    { id: 'phys.swallowing', title: 'Swallowing', kind: 'physiology', group: 'Moving and breaking down food' },
    { id: 'phys.gi-motility', title: 'Gastrointestinal motility', kind: 'physiology', group: 'Moving and breaking down food' },
    { id: 'phys.gastric-secretion', title: 'Gastric acid and secretion', kind: 'physiology', group: 'Moving and breaking down food' },
    { id: 'phys.pancreatic-exocrine-function', title: 'Pancreatic enzymes and bicarbonate', kind: 'physiology', group: 'Moving and breaking down food' },
    { id: 'phys.vomiting-reflex', title: 'Nausea and the vomiting reflex', kind: 'physiology', group: 'Moving and breaking down food' },
    // physiology — Absorption and nutrition
    { id: 'phys.digestion-and-absorption', title: 'Digestion and absorption of nutrients', kind: 'physiology', group: 'Absorption and nutrition' },
    { id: 'phys.intestinal-fluid-transport', title: 'Intestinal fluid and electrolyte transport', kind: 'physiology', group: 'Absorption and nutrition' },
    { id: 'phys.nutrition-and-energy-balance', title: 'Nutrition and energy balance', kind: 'physiology', group: 'Absorption and nutrition' },
    { id: 'phys.gut-hormones', title: 'Gut hormones', kind: 'physiology', group: 'Absorption and nutrition' },
    // physiology — Liver and bile
    { id: 'phys.liver-metabolism', title: 'Liver metabolic and synthetic functions', kind: 'physiology', group: 'Liver and bile' },
    { id: 'phys.hepatic-drug-metabolism', title: 'Hepatic drug metabolism and the first-pass effect', kind: 'physiology', group: 'Liver and bile' },
    { id: 'phys.bile-and-enterohepatic-circulation', title: 'Bile and the enterohepatic circulation', kind: 'physiology', group: 'Liver and bile' },
    { id: 'phys.bilirubin-metabolism', title: 'Bilirubin metabolism', kind: 'physiology', group: 'Liver and bile' },
    { id: 'phys.portal-blood-flow', title: 'Hepatic and portal blood flow', kind: 'physiology', group: 'Liver and bile' },
    // finding — Pain and examination
    { id: 'find.abdominal-pain', title: 'Abdominal pain', kind: 'finding', group: 'Pain and examination' },
    { id: 'find.peritonism', title: 'Guarding, rigidity and rebound tenderness', kind: 'finding', group: 'Pain and examination' },
    { id: 'find.abdominal-distension', title: 'Abdominal distension', kind: 'finding', group: 'Pain and examination' },
    // finding — Bleeding
    { id: 'find.hematemesis', title: 'Hematemesis', kind: 'finding', group: 'Bleeding' },
    { id: 'find.melena', title: 'Melena', kind: 'finding', group: 'Bleeding' },
    { id: 'find.hematochezia', title: 'Hematochezia', kind: 'finding', group: 'Bleeding' },
    // finding — Bowel and swallowing symptoms
    { id: 'find.nausea-and-vomiting', title: 'Nausea and vomiting', kind: 'finding', group: 'Bowel and swallowing symptoms' },
    { id: 'find.diarrhea', title: 'Diarrhea', kind: 'finding', group: 'Bowel and swallowing symptoms' },
    { id: 'find.constipation', title: 'Constipation', kind: 'finding', group: 'Bowel and swallowing symptoms' },
    { id: 'find.dysphagia', title: 'Dysphagia', kind: 'finding', group: 'Bowel and swallowing symptoms' },
    // finding — Liver signs
    { id: 'find.jaundice', title: 'Jaundice', kind: 'finding', group: 'Liver signs' },
    { id: 'find.ascites', title: 'Ascites', kind: 'finding', group: 'Liver signs' },
    { id: 'find.hepatomegaly', title: 'Hepatomegaly', kind: 'finding', group: 'Liver signs' },
    { id: 'find.asterixis', title: 'Asterixis', kind: 'finding', group: 'Liver signs' },
    // condition — Bleeding and acid disease
    { id: 'cond.upper-gi-bleeding', title: 'Upper gastrointestinal bleeding', kind: 'condition', group: 'Bleeding and acid disease' },
    { id: 'cond.lower-gi-bleeding', title: 'Lower gastrointestinal bleeding', kind: 'condition', group: 'Bleeding and acid disease' },
    { id: 'cond.variceal-bleeding', title: 'Esophageal varices and variceal bleeding', kind: 'condition', group: 'Bleeding and acid disease' },
    { id: 'cond.peptic-ulcer-disease', title: 'Peptic ulcer disease', kind: 'condition', group: 'Bleeding and acid disease' },
    { id: 'cond.gerd', title: 'Gastroesophageal reflux disease', kind: 'condition', group: 'Bleeding and acid disease' },
    // condition — Acute abdomen
    { id: 'cond.appendicitis', title: 'Appendicitis', kind: 'condition', group: 'Acute abdomen' },
    { id: 'cond.diverticulitis', title: 'Diverticulitis', kind: 'condition', group: 'Acute abdomen' },
    { id: 'cond.bowel-obstruction', title: 'Bowel obstruction', kind: 'condition', group: 'Acute abdomen' },
    { id: 'cond.paralytic-ileus', title: 'Paralytic ileus', kind: 'condition', group: 'Acute abdomen' },
    { id: 'cond.gi-perforation', title: 'Gastrointestinal perforation and peritonitis', kind: 'condition', group: 'Acute abdomen' },
    { id: 'cond.mesenteric-ischemia', title: 'Mesenteric ischemia', kind: 'condition', group: 'Acute abdomen' },
    // condition — Liver disease
    { id: 'cond.viral-hepatitis', title: 'Viral hepatitis', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.alcohol-related-liver-disease', title: 'Alcohol-related liver disease', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.steatotic-liver-disease', title: 'Metabolic dysfunction-associated steatotic liver disease', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.cirrhosis', title: 'Cirrhosis', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.portal-hypertension', title: 'Portal hypertension', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.hepatic-encephalopathy', title: 'Hepatic encephalopathy', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.spontaneous-bacterial-peritonitis', title: 'Spontaneous bacterial peritonitis', kind: 'condition', group: 'Liver disease' },
    { id: 'cond.acute-liver-failure', title: 'Acute liver failure', kind: 'condition', group: 'Liver disease' },
    // condition — Biliary tract and pancreas
    { id: 'cond.gallstones', title: 'Gallstones and biliary colic', kind: 'condition', group: 'Biliary tract and pancreas' },
    { id: 'cond.acute-cholecystitis', title: 'Acute cholecystitis', kind: 'condition', group: 'Biliary tract and pancreas' },
    { id: 'cond.acute-cholangitis', title: 'Acute cholangitis', kind: 'condition', group: 'Biliary tract and pancreas' },
    { id: 'cond.acute-pancreatitis', title: 'Acute pancreatitis', kind: 'condition', group: 'Biliary tract and pancreas' },
    // condition — Bowel disease
    { id: 'cond.gastroenteritis', title: 'Gastroenteritis', kind: 'condition', group: 'Bowel disease' },
    { id: 'cond.c-difficile-infection', title: 'Clostridioides difficile infection', kind: 'condition', group: 'Bowel disease' },
    { id: 'cond.inflammatory-bowel-disease', title: 'Inflammatory bowel disease (Crohn disease and ulcerative colitis)', kind: 'condition', group: 'Bowel disease' },
    { id: 'cond.celiac-disease', title: 'Celiac disease', kind: 'condition', group: 'Bowel disease' },
    { id: 'cond.colorectal-cancer', title: 'Colorectal cancer', kind: 'condition', group: 'Bowel disease' },
    // procedure — Bedside
    { id: 'proc.abdominal-examination', title: 'Abdominal examination', kind: 'procedure', group: 'Bedside' },
    { id: 'proc.digital-rectal-examination', title: 'Digital rectal examination', kind: 'procedure', group: 'Bedside' },
    { id: 'proc.nasogastric-tube', title: 'Nasogastric tube insertion', kind: 'procedure', group: 'Bedside' },
    { id: 'proc.paracentesis', title: 'Paracentesis', kind: 'procedure', group: 'Bedside' },
    { id: 'proc.ostomy-care', title: 'Ostomy (stoma) care', kind: 'procedure', group: 'Bedside' },
    // procedure — Imaging
    { id: 'proc.abdominal-ultrasound', title: 'Abdominal ultrasound', kind: 'procedure', group: 'Imaging' },
    { id: 'proc.fast-exam', title: 'FAST ultrasound examination', kind: 'procedure', group: 'Imaging' },
    { id: 'proc.abdominal-ct', title: 'CT of the abdomen and pelvis', kind: 'procedure', group: 'Imaging' },
    // procedure — Endoscopy and intervention
    { id: 'proc.upper-endoscopy', title: 'Upper endoscopy', kind: 'procedure', group: 'Endoscopy and intervention' },
    { id: 'proc.colonoscopy', title: 'Colonoscopy', kind: 'procedure', group: 'Endoscopy and intervention' },
    { id: 'proc.ercp', title: 'Endoscopic retrograde cholangiopancreatography (ERCP)', kind: 'procedure', group: 'Endoscopy and intervention' },
    { id: 'proc.endoscopic-hemostasis', title: 'Endoscopic hemostasis and variceal banding', kind: 'procedure', group: 'Endoscopy and intervention' },
    { id: 'proc.balloon-tamponade', title: 'Balloon tamponade of bleeding varices', kind: 'procedure', group: 'Endoscopy and intervention' },
    { id: 'proc.tips', title: 'Transjugular intrahepatic portosystemic shunt (TIPS)', kind: 'procedure', group: 'Endoscopy and intervention' },
    // procedure — Surgery
    { id: 'proc.laparotomy', title: 'Laparoscopy and laparotomy', kind: 'procedure', group: 'Surgery' },
    { id: 'proc.cholecystectomy', title: 'Cholecystectomy', kind: 'procedure', group: 'Surgery' },
    // procedure — Nutrition support
    { id: 'proc.enteral-nutrition', title: 'Enteral tube feeding', kind: 'procedure', group: 'Nutrition support' },
    { id: 'proc.parenteral-nutrition', title: 'Parenteral nutrition', kind: 'procedure', group: 'Nutrition support' },
    // drug — Acid and bleeding
    { id: 'drug.proton-pump-inhibitors', title: 'Proton pump inhibitors', kind: 'drug', group: 'Acid and bleeding' },
    { id: 'drug.h2-receptor-antagonists', title: 'H2-receptor antagonists', kind: 'drug', group: 'Acid and bleeding' },
    { id: 'drug.octreotide', title: 'Octreotide', kind: 'drug', group: 'Acid and bleeding' },
    // drug — Symptom control
    { id: 'drug.antiemetics', title: 'Antiemetics', kind: 'drug', group: 'Symptom control' },
    { id: 'drug.laxatives', title: 'Laxatives', kind: 'drug', group: 'Symptom control' },
    { id: 'drug.oral-rehydration-solution', title: 'Oral rehydration solution', kind: 'drug', group: 'Symptom control' },
    // drug — Liver
    { id: 'drug.lactulose', title: 'Lactulose', kind: 'drug', group: 'Liver' },
    { id: 'drug.acetylcysteine', title: 'Acetylcysteine', kind: 'drug', group: 'Liver' },
  ],
  tools: [
    {
      id: 'tool.liver-panel-interpreter',
      title: 'Liver panel interpreter',
      summary: 'Adjust liver tests and learn to tell hepatocellular, cholestatic and synthetic-failure patterns apart.',
      aliases: ['LFTs', 'liver function tests', 'AST', 'ALT', 'ALP', 'bilirubin', 'cholestasis'],
      brief:
        'The learner sets relative levels of AST, ALT, alkaline phosphatase, GGT, bilirubin (with a conjugated or unconjugated toggle), albumin and INR using sliders expressed as multiples of an illustrative upper reference limit, or loads a synthetic case. The tool classifies the pattern (hepatocellular, cholestatic, mixed, isolated hyperbilirubinemia, impaired synthetic function) and explains which values drove that reading and what the common causes of that pattern are, with links to the canonical lab pages. A quiz mode shows panels with a short history and asks for the pattern. Classification rules are pure TypeScript with tests. It must state that intervals are illustrative and laboratory-specific, and must never output a diagnosis for a real patient.',
    },
    {
      id: 'tool.gi-bleed-triage',
      title: 'GI bleed triage trainer',
      summary: 'Work through synthetic bleeding patients: judge how much blood is lost, where it is coming from and what must happen first.',
      aliases: ['GI bleed', 'hematemesis', 'melena', 'hemorrhagic shock', 'variceal bleed'],
      brief:
        'Presents synthetic patients with a history, described vomit or stool, vital signs and a few labs. The learner decides the likely source (upper, lower, variceal), the severity of blood loss from trends in heart rate, blood pressure and mental state, and orders priorities from a fixed list (airway protection, large-bore access, blood products as a concept, urgent endoscopy, senior help). A simple deterministic state model changes the vital signs with each choice and time step, then a debrief explains each decision and common traps such as a normal first hemoglobin or beta-blocker-blunted tachycardia. Logic is pure TypeScript with tests. It must not give transfusion volumes, drug doses or a risk score to apply to real patients; education only.',
    },
    {
      id: 'tool.abdominal-pain-map',
      title: 'Abdominal pain map',
      summary: 'Tap where it hurts on an abdomen map and explore which organs and conditions cause pain there.',
      aliases: ['abdominal quadrants', 'acute abdomen', 'referred pain', 'RUQ pain', 'RLQ pain'],
      brief:
        'An SVG abdomen divided into the nine regions and four quadrants with organ outlines that can be toggled. Tapping a region lists the organs beneath it and the conditions that classically cause pain there, and shows referred-pain sites (shoulder tip, back, groin) and whether the pain is typically visceral or parietal. A quiz mode gives a short synthetic vignette (site, character, radiation, associated symptoms) and asks for the most likely group of causes, with feedback that includes non-abdominal causes such as inferior myocardial infarction, diabetic ketoacidosis and ectopic pregnancy. The region-to-cause table is pure TypeScript with tests. It must present lists as differentials to consider, never as a diagnosis; education only.',
    },
  ],
  courses: [
    {
      id: 'digestive.course.foundations',
      title: 'Foundations: the digestive tract, liver and pancreas',
      lessons: [
        'The digestive tract from mouth to anus',
        'Swallowing, motility and the enteric nervous system',
        'Acid, enzymes and digestion',
        'Absorbing nutrients, water and electrolytes',
        'The liver, portal circulation and bile',
        'The pancreas and gut hormones',
      ],
    },
    {
      id: 'digestive.course.assessment',
      title: 'Assessing the abdomen',
      lessons: [
        'Taking an abdominal history',
        'Inspection, auscultation, percussion and palpation',
        'Recognising peritonitis',
        'Vomit and stool: what the appearance tells you',
        'Reading liver tests and lipase',
        'Choosing ultrasound, CT or endoscopy',
      ],
    },
    {
      id: 'digestive.course.common-conditions',
      title: 'Common digestive conditions',
      lessons: [
        'Reflux and peptic ulcer disease',
        'Gastroenteritis and Clostridioides difficile infection',
        'Gallstones and their complications',
        'Viral, alcohol-related and steatotic liver disease',
        'Inflammatory bowel disease and celiac disease',
        'Colorectal cancer and screening',
      ],
    },
    {
      id: 'digestive.course.emergencies',
      title: 'Digestive emergencies',
      lessons: [
        'Upper gastrointestinal bleeding and hemorrhagic shock',
        'Variceal bleeding',
        'The acute abdomen: appendicitis, perforation and obstruction',
        'Acute pancreatitis',
        'Acute cholangitis and biliary sepsis',
        'Mesenteric ischemia',
        'Acute liver failure and hepatic encephalopathy',
      ],
    },
    {
      id: 'digestive.course.diagnostics-and-treatment',
      title: 'Digestive diagnostics and treatment',
      lessons: [
        'Endoscopy, colonoscopy and ERCP',
        'Nasogastric tubes: placement and checking position',
        'Paracentesis and ascitic fluid',
        'Acid suppression, antiemetics and laxatives',
        'Enteral and parenteral nutrition',
        'Abdominal surgery and stoma care in outline',
      ],
    },
    {
      id: 'digestive.course.integration',
      title: 'The gut, the liver and the rest of the body',
      lessons: [
        'Fluid and electrolyte loss from the gut',
        'The liver and clotting',
        'The liver and the brain: ammonia and encephalopathy',
        'The liver and the kidney',
        'Abdominal pain that is not abdominal',
        'Nutrition, glucose and the critically ill patient',
      ],
    },
  ],
  cases: [
    { id: 'digestive.case.upper-gi-bleed-shock', title: 'Vomiting blood with a fast pulse', focus: 'Hemorrhagic shock from an upper gastrointestinal bleed: access, blood and early endoscopy.' },
    { id: 'digestive.case.variceal-bleed', title: 'Known cirrhosis with massive hematemesis', focus: 'Variceal bleeding, airway risk and the therapies used before and during endoscopy.' },
    { id: 'digestive.case.appendicitis', title: 'Migrating pain to the right lower abdomen', focus: 'The classic history and examination, mimics and timely surgical referral.' },
    { id: 'digestive.case.perforated-ulcer', title: 'Sudden severe pain with a rigid abdomen', focus: 'Recognising perforation and peritonitis, and what to do before surgery.' },
    { id: 'digestive.case.small-bowel-obstruction', title: 'Vomiting, distension and no bowel movements', focus: 'Obstruction after previous surgery: decompression, fluids and signs of strangulation.' },
    { id: 'digestive.case.acute-pancreatitis', title: 'Epigastric pain radiating to the back', focus: 'Diagnosis, fluid loss into the abdomen and watching for organ failure.' },
    { id: 'digestive.case.cholangitis-sepsis', title: 'Jaundice, fever and right upper quadrant pain', focus: 'Biliary sepsis: recognising the triad and why drainage is the source control.' },
    { id: 'digestive.case.hepatic-encephalopathy', title: 'Confusion and a flapping tremor in cirrhosis', focus: 'Finding the trigger, lactulose and assessing the airway.' },
    { id: 'digestive.case.c-difficile-ward', title: 'Profuse diarrhea after antibiotics', focus: 'Isolation, hand washing, fluid and electrolyte replacement and stopping the cause.' },
    { id: 'digestive.case.ibd-flare-clinic', title: 'Bloody diarrhea and weight loss in a young adult', focus: 'Recognising inflammatory bowel disease, assessing severity and when to admit.' },
  ],
};

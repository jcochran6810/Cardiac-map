import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Digestive courses B: "Digestive emergencies", "Digestive diagnostics and treatment" and
 * "The gut, the liver and the rest of the body". The lessons teach from the module's canonical pages and link to
 * them for the detail. Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const UGIB = 'src.ugib-acg-2021';
const BAVENO = 'src.portal-hypertension-baveno-vii';
const APPENDICITIS = 'src.appendicitis-wses-2020';
const PANC_ACG = 'src.pancreatitis-acg-2024';
const PANC_ATLANTA = 'src.pancreatitis-atlanta-2012';
const CHOLANGITIS = 'src.cholangitis-tg18';
const ASCITES = 'src.ascites-aasld-2021';
const HE = 'src.hepatic-encephalopathy-2014';
const ALF = 'src.alf-acg-2023';
const GERD = 'src.gerd-acg-2022';
const SSC = 'src.ssc-2021';
const DKA = 'src.dka-consensus-2024';

const EMERG = 'digestive.course.emergencies';
const DIAG = 'digestive.course.diagnostics-and-treatment';
const INTEG = 'digestive.course.integration';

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

// ─── Course 4: Digestive emergencies ────────────────────────────────────────
const EMERGENCIES: ModuleCourse = {
  id: EMERG,
  system: 'digestive',
  title: 'Digestive emergencies',
  summary:
    'Seven time-critical problems of the gut, liver and pancreas: how each one threatens life, what the first assessment looks for and which treatment actually stops the process. The lessons give priorities and reasons, not protocols.',
  audience:
    'EMTs, paramedics, nurses, students and physicians who have taken the foundations and assessment courses. Assumes the anatomy of the digestive tract and the basics of shock.',
  level: 'core',
  prerequisites: ['digestive.course.foundations', 'digestive.course.assessment'],
  sources: [UGIB, BAVENO, APPENDICITIS, PANC_ACG, PANC_ATLANTA, CHOLANGITIS, HE, ALF, SSC, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ upper GI bleeding
    {
      id: `${EMERG}.upper-gi-bleeding`,
      title: 'Upper gastrointestinal bleeding and hemorrhagic shock',
      objectives: [
        'Recognize an upper gastrointestinal bleed from the appearance of vomit and stool.',
        'Judge the amount of blood lost from pulse, blood pressure and mental state rather than from the first hemoglobin.',
        'Put the first actions in order: airway, access, blood, then endoscopy.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Where the blood comes from',
          body: [
            'An [[cond.upper-gi-bleeding|upper gastrointestinal bleed]] comes from the [[anat.esophagus|esophagus]], [[anat.stomach|stomach]] or duodenum (the first part of the [[anat.small-intestine|small intestine]]).',
            'The most common cause is a [[cond.peptic-ulcer-disease|peptic ulcer]] that has eroded into a blood vessel. Other causes include [[cond.variceal-bleeding|varices]] (swollen veins in liver disease), a tear at the lower esophagus after forceful vomiting, erosions and cancer.',
            'Ask about the two common ulcer causes: [[drug.nsaids|NSAIDs]] (anti-inflammatory pain relievers, including aspirin) and Helicobacter pylori infection. Ask about blood thinners and about liver disease or heavy alcohol use, which change the plan.',
          ],
        },
        {
          title: 'Reading the bleed',
          body: [
            '[[find.hematemesis|Hematemesis]] is vomiting blood: bright red when fresh, like coffee grounds when stomach acid has darkened it. [[find.melena|Melena]] is black, tarry, foul-smelling stool made of digested blood.',
            'Bright red blood from the rectum ([[find.hematochezia|hematochezia]]) usually means a lower source, but a very brisk upper bleed can pass through fast enough to stay red. Red rectal bleeding with shock is an upper bleed until shown otherwise.',
            'The first [[lab.hemoglobin|hemoglobin]] can be normal. The patient loses whole blood, so the concentration of what remains does not fall until fluid shifts in or is given. Trust the vital signs.',
            'Warning signs of [[cond.hemorrhagic-shock|hemorrhagic shock]]: a rising heart rate, a narrowing pulse pressure, cool skin, dizziness on standing, restlessness or confusion. Blood pressure falls late. Beta-blockers and older age can hide the fast pulse.',
            'Digested blood is a protein load, so [[lab.bun|urea nitrogen]] often rises out of proportion to [[lab.creatinine|creatinine]]: a supporting clue to an upper source.',
          ],
        },
        {
          title: 'First priorities',
          body: [
            'Airway first. A drowsy patient who is vomiting blood can inhale it ([[cond.aspiration|aspiration]]). Position, suction and early senior help; some need a breathing tube before endoscopy.',
            'Two large-bore intravenous lines ([[proc.peripheral-iv-cannulation|cannulation]]), blood for a [[lab.type-and-screen|type and screen]] and [[lab.crossmatch|crossmatch]], a [[panel.cbc|blood count]] and [[panel.coagulation|clotting tests]].',
            'In shock from bleeding, the treatment is blood, not large volumes of salt solution ([[proc.blood-transfusion|transfusion]], [[proc.massive-transfusion|massive transfusion]]). In a stable patient, guidelines advise a restrictive approach: transfusing at a hemoglobin threshold of about 7 g/dL, higher for some patients with heart disease.',
            'A [[drug.proton-pump-inhibitors|proton pump inhibitor]] raises stomach pH so a clot holds better; whether to start it before endoscopy varies between guidelines, and it never replaces endoscopy.',
          ],
        },
        {
          title: 'Stopping the bleeding',
          body: [
            '[[proc.upper-endoscopy|Upper endoscopy]] finds the source and treats it in the same session ([[proc.endoscopic-hemostasis|endoscopic hemostasis]]: clips, heat or injection). Guidelines advise endoscopy within 24 hours of presentation for patients admitted with a bleed, after resuscitation has started.',
            'Resuscitation and endoscopy are a sequence, not a choice: an unstable patient is resuscitated first and scoped as soon as it is safe.',
            'If endoscopy cannot control the bleeding, the options are a repeat endoscopy, blocking the vessel through an artery catheter (embolization) or surgery.',
            'Misconception: "the hemoglobin is normal, so the bleed is small." A normal early value says nothing about the volume lost.',
          ],
        },
      ],
      activity: {
        id: 'tool.gi-bleed-triage',
        prompt:
          'Work through two patients in the trainer. For each, decide how much blood has been lost before you look at the hemoglobin, then watch how the vital signs respond to the order of your actions.',
      },
      checks: [
        check(`${EMERG}.upper-gi-bleeding`, 1, 'Gastrointestinal bleeding', 'interpretation', 2,
          'A 58-year-old vomits a large amount of fresh blood. Heart rate 124/min, blood pressure 92/60 mmHg, cool hands. The first hemoglobin is 13.2 g/dL. What does the hemoglobin tell you?',
          [
            'The bleed is small, because the hemoglobin is in the normal range',
            'The blood must have been swallowed from a nosebleed',
            'Little about the volume lost: the concentration falls only after fluid shifts or is given, so the vital signs are the guide',
            'The laboratory result is wrong and the test must be repeated before any treatment',
          ],
          2,
          'In acute bleeding whole blood is lost, so the concentration of the remaining blood is unchanged at first. Tachycardia, low blood pressure and cool skin show significant loss.',
          ['cond.upper-gi-bleeding', 'cond.hemorrhagic-shock', 'lab.hemoglobin'], [UGIB, TIETZ]),
        check(`${EMERG}.upper-gi-bleeding`, 2, 'Gastrointestinal bleeding', 'decision', 2,
          'A drowsy patient with repeated hematemesis is hypotensive. Which action comes first?',
          [
            'Protect the airway: position, suction and call for help to secure it if needed',
            'Send the patient straight to the endoscopy unit',
            'Give an oral proton pump inhibitor',
            'Wait for the crossmatch before placing intravenous lines',
          ],
          0,
          'A drowsy patient vomiting blood is at high risk of aspiration, and endoscopy in an unprotected airway adds to that risk. Access and blood follow at once; endoscopy comes after resuscitation has started.',
          ['cond.upper-gi-bleeding', 'cond.aspiration', 'proc.upper-endoscopy'], [UGIB]),
        check(`${EMERG}.upper-gi-bleeding`, 3, 'Gastrointestinal bleeding', 'recall', 1,
          'Black, tarry, foul-smelling stool most often points to bleeding from which part of the tract?',
          [
            'The anal canal',
            'The esophagus, stomach or duodenum',
            'The sigmoid colon',
            'The rectum',
          ],
          1,
          'Melena is blood that has been digested on its way through the gut, so the source is usually above the small intestine. Bleeding from the rectum or anal canal is red.',
          ['find.melena', 'find.hematochezia', 'cond.upper-gi-bleeding'], [UGIB]),
      ],
      summary: [
        'Hematemesis and melena point to a source in the esophagus, stomach or duodenum; peptic ulcer is the most common cause.',
        'Judge blood loss from pulse, pressure, skin and mental state; the first hemoglobin can be normal.',
        'Airway, large-bore access and blood come first; endoscopy within 24 hours finds and treats the source.',
      ],
    },

    // 2 ─ variceal bleeding
    {
      id: `${EMERG}.variceal-bleeding`,
      title: 'Variceal bleeding',
      objectives: [
        'Explain why portal hypertension produces varices and why they bleed so heavily.',
        'List the treatments started before endoscopy and the reason for each.',
        'Explain why too much fluid or blood can make variceal bleeding worse.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'A pressure problem',
          body: [
            'Blood from the gut reaches the liver through the portal vein ([[anat.portal-venous-system|portal venous system]]). A scarred liver ([[cond.cirrhosis|cirrhosis]]) resists that flow and pressure rises: [[cond.portal-hypertension|portal hypertension]].',
            'Blood finds detours back to the heart through small veins that join the portal and systemic circulations. At the lower esophagus and upper stomach these veins lie just under the lining and swell into varices.',
            'A varix is a thin-walled vein under high pressure. When it ruptures, bleeding is fast and does not stop easily: [[cond.variceal-bleeding|variceal bleeding]] is among the most dangerous bleeds in medicine.',
            'Suspect it in anyone with hematemesis and known liver disease, heavy alcohol use, [[find.jaundice|jaundice]], [[find.ascites|ascites]] or a large spleen. People with cirrhosis also bleed from ulcers, so endoscopy decides.',
          ],
        },
        {
          title: 'Before endoscopy',
          body: [
            'Airway: these patients vomit large volumes and are often confused. Many need a breathing tube before the procedure ([[proc.endotracheal-intubation|intubation]]).',
            'Blood, carefully. Replace enough to restore perfusion, but with a restrictive hemoglobin target: filling the circulation beyond need raises portal pressure and can restart the bleeding.',
            'A vasoactive drug such as [[drug.octreotide|octreotide]] is started as soon as a variceal bleed is suspected. It narrows the gut arteries, so less blood enters the portal system and the pressure in the varices falls.',
            'Antibiotics. Infection is common after a variceal bleed and makes rebleeding and death more likely; a short preventive course is part of standard care ([[drug.antibiotic-classes|antibiotics]]).',
            'The [[lab.pt-inr|INR]] is a poor guide to bleeding risk in cirrhosis. Consensus guidance advises against giving plasma just to correct the number; the lesson on the liver and clotting explains why.',
          ],
        },
        {
          title: 'Endoscopy and rescue',
          body: [
            'Endoscopy is done after resuscitation, within about 12 hours of presentation in consensus guidance. Rubber bands are placed around the varices ([[proc.endoscopic-hemostasis|band ligation]]), which cuts off their flow.',
            'If bleeding cannot be controlled, a balloon inflated in the stomach and esophagus presses on the varices ([[proc.balloon-tamponade|balloon tamponade]]). It is a bridge of hours, used with a protected airway, not a cure.',
            'The definitive rescue is a [[proc.tips|TIPS]]: a channel made through the liver that lets portal blood bypass it and lowers the pressure. The cost is a higher risk of [[cond.hepatic-encephalopathy|hepatic encephalopathy]].',
          ],
        },
        {
          title: 'After the bleed',
          body: [
            'Blood in the gut is a large protein load, and bacteria turn it into ammonia. Watch for confusion and a flapping tremor ([[find.asterixis|asterixis]]) in the following days.',
            'Kidney injury is common after a bleed in cirrhosis ([[cond.hepatorenal-syndrome|hepatorenal syndrome]], [[cond.acute-kidney-injury|acute kidney injury]]).',
            'To prevent the next bleed, patients usually receive repeated banding and a beta-blocker that lowers portal pressure. That beta-blocker also blunts the pulse response if they bleed again.',
          ],
        },
      ],
      activity: {
        id: 'tool.gi-bleed-triage',
        prompt:
          'Choose a patient with known cirrhosis in the trainer. Note which findings point to a variceal source and how the order of airway protection, access and endoscopy changes the course.',
      },
      checks: [
        check(`${EMERG}.variceal-bleeding`, 1, 'Variceal bleeding', 'recall', 2,
          'Why do varices form at the lower esophagus in cirrhosis?',
          [
            'Stomach acid erodes the esophageal veins',
            'The scarred liver makes too many clotting factors',
            'Alcohol directly weakens the walls of the veins',
            'High pressure in the portal vein diverts blood through small veins that connect to the systemic circulation there',
          ],
          3,
          'Resistance to flow through the scarred liver raises portal pressure, and blood detours through portosystemic connections such as those at the lower esophagus, which swell into varices.',
          ['cond.portal-hypertension', 'anat.portal-venous-system', 'cond.variceal-bleeding'], [BAVENO, OPENSTAX]),
        check(`${EMERG}.variceal-bleeding`, 2, 'Variceal bleeding', 'decision', 3,
          'A patient with a suspected variceal bleed is now perfusing well after two units of red cells. Hemoglobin is 8.1 g/dL. A colleague suggests transfusing to 12 g/dL "to be safe". What is the best reply?',
          [
            'Agree: a higher hemoglobin always protects the patient',
            'Disagree: over-filling the circulation raises portal pressure and can restart the bleeding, so a restrictive target is used',
            'Agree, but give plasma instead of red cells',
            'Disagree: no blood should ever be given in cirrhosis',
          ],
          1,
          'Portal pressure rises with circulating volume, so the aim is adequate perfusion with a restrictive hemoglobin target. Blood is still essential when the patient is in shock.',
          ['cond.variceal-bleeding', 'proc.blood-transfusion', 'cond.portal-hypertension'], [BAVENO, UGIB]),
        check(`${EMERG}.variceal-bleeding`, 3, 'Variceal bleeding', 'recall', 2,
          'Which pair of drug treatments is started early in suspected variceal bleeding, before endoscopy?',
          [
            'A vasoactive drug such as octreotide, and preventive antibiotics',
            'A laxative and an antiemetic',
            'Vitamin K and an NSAID',
            'A beta-blocker and a diuretic',
          ],
          0,
          'The vasoactive drug lowers portal inflow and pressure; antibiotics reduce infection, rebleeding and death. Beta-blockers are for prevention later, not for the acute bleed, when they would lower blood pressure further.',
          ['drug.octreotide', 'cond.variceal-bleeding', 'drug.antibiotic-classes'], [BAVENO]),
      ],
      summary: [
        'Varices are detour veins under high portal pressure; when they rupture the bleed is fast.',
        'Before endoscopy: protect the airway, transfuse with restraint, start a vasoactive drug and antibiotics.',
        'Banding treats the varices; balloon tamponade buys hours and TIPS is the rescue.',
      ],
    },

    // 3 ─ acute abdomen
    {
      id: `${EMERG}.acute-abdomen`,
      title: 'The acute abdomen: appendicitis, perforation and obstruction',
      objectives: [
        'Distinguish the typical stories of appendicitis, perforation and bowel obstruction.',
        'Recognize peritonitis and the signs that obstructed bowel is losing its blood supply.',
        'List what is done for any acute abdomen before the surgeon arrives.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two kinds of pain',
          body: [
            'Gut organs sense stretch and inflammation poorly localized: visceral pain is dull, central and hard to point to ([[find.abdominal-pain|abdominal pain]]).',
            'The lining of the abdominal wall (parietal [[anat.peritoneum|peritoneum]]) has the same kind of nerves as skin. When inflammation reaches it, pain becomes sharp, fixed in one place and worse with movement or coughing.',
            'That shift, from vague central pain to sharp local pain, is the story of many surgical emergencies. Its examination signs are guarding, rigidity and rebound tenderness ([[find.peritonism|peritonism]]).',
          ],
        },
        {
          title: 'Appendicitis',
          body: [
            'Classic [[cond.appendicitis|appendicitis]]: pain starts around the navel, with loss of appetite and nausea, then moves over hours to the right lower abdomen as the peritoneum over the appendix ([[anat.large-intestine|colon and appendix]]) becomes inflamed.',
            'Many patients do not follow the classic story, especially young children, older adults and pregnant patients. Scores, blood tests and imaging ([[proc.abdominal-ultrasound|ultrasound]] or [[proc.abdominal-ct|CT]]) support the decision; guidelines differ on how they are combined.',
            'A patient of childbearing potential with lower abdominal pain needs a pregnancy test ([[lab.hcg|hCG]]): [[cond.ectopic-pregnancy|ectopic pregnancy]] and [[cond.ovarian-torsion|ovarian torsion]] are mimics that must not be missed.',
            'An untreated inflamed appendix can burst, causing an abscess or general peritonitis.',
          ],
        },
        {
          title: 'Perforation',
          body: [
            'A hole in the gut wall spills acid, bile or stool into the abdominal cavity ([[cond.gi-perforation|perforation and peritonitis]]). Common causes are a peptic ulcer, [[cond.diverticulitis|diverticulitis]], appendicitis and obstruction.',
            'The typical story is sudden, severe pain that becomes general. The patient lies still, the abdomen is rigid like a board, and breathing is shallow because movement hurts.',
            'An upright chest X-ray may show air under the diaphragm; CT is more sensitive and usually shows the cause. Older adults and people taking corticosteroids may have few signs.',
            'Peritonitis leads to [[cond.sepsis|sepsis]]. Treatment is resuscitation, antibiotics and control of the source, usually by surgery ([[proc.laparotomy|laparoscopy or laparotomy]]).',
          ],
        },
        {
          title: 'Obstruction',
          body: [
            'In [[cond.bowel-obstruction|bowel obstruction]] contents cannot pass. Four features: cramping pain in waves, vomiting, a swollen abdomen ([[find.abdominal-distension|distension]]) and passing no stool or gas.',
            'In adults who have had abdominal surgery, the usual cause of small bowel obstruction is scar bands (adhesions). Always examine the groins for a trapped hernia ([[anat.abdominal-wall|abdominal wall]]). In the colon, think of cancer and twisting of the bowel (volvulus).',
            'Liters of fluid collect in the blocked bowel and are lost to the circulation, so patients are dry and their electrolytes are disturbed.',
            'Strangulation means the bowel has lost its blood supply. Suspect it when pain becomes constant, or with fever, a fast pulse, peritonism or a rising [[lab.lactate|lactate]]. It needs urgent surgery.',
            '[[cond.paralytic-ileus|Paralytic ileus]] looks similar but the bowel is not blocked, only still: typically after surgery, with little cramping pain.',
          ],
        },
        {
          title: 'Before the surgeon arrives',
          body: [
            'Nothing by mouth, intravenous access and fluids ([[proc.intravenous-fluid-therapy|fluid therapy]]), and repeated observations.',
            'Give pain relief. Adequate analgesia, including opioids, does not hide the diagnosis and makes the examination more reliable.',
            'A vomiting patient with obstruction benefits from a [[proc.nasogastric-tube|nasogastric tube]] to empty the stomach. Suspected perforation or peritonitis needs early antibiotics and the sepsis pathway ([[proc.sepsis-bundle|sepsis bundle]]).',
            'Refer early. Imaging should not delay a surgical opinion in an unstable patient.',
          ],
        },
      ],
      activity: {
        id: 'tool.abdominal-pain-map',
        prompt:
          'Tap the area around the navel, then the right lower region. Compare the organs and causes listed and note which pains are described as visceral and which as parietal.',
      },
      checks: [
        check(`${EMERG}.acute-abdomen`, 1, 'Acute abdomen', 'interpretation', 2,
          'A 22-year-old had dull pain around the navel yesterday. Today the pain is sharp, in the right lower abdomen and worse on coughing. What explains the change?',
          [
            'The pain has moved because the appendix has moved',
            'The second pain is muscular and unrelated to the first',
            'The first pain was imagined; only the second is real',
            'Inflammation has spread from the appendix to the parietal peritoneum, which localizes pain precisely',
          ],
          3,
          'Early appendicitis gives poorly localized visceral pain felt centrally. Once the parietal peritoneum is inflamed, pain is sharp, localized and worse with movement.',
          ['cond.appendicitis', 'find.abdominal-pain', 'find.peritonism'], [APPENDICITIS, OPENSTAX]),
        check(`${EMERG}.acute-abdomen`, 2, 'Acute abdomen', 'safety', 3,
          'A patient with small bowel obstruction from adhesions had cramping pain in waves. The pain is now constant, the pulse is 118/min and the temperature 38.4 °C. What is the main concern?',
          [
            'The obstruction is resolving',
            'The obstructed bowel is losing its blood supply (strangulation) and needs urgent surgical review',
            'The patient needs a stronger laxative',
            'The nasogastric tube is causing throat pain',
          ],
          1,
          'Constant pain, fever and tachycardia in obstruction suggest strangulation. Ischemic bowel can die and perforate, so this is a surgical emergency; laxatives are harmful in obstruction.',
          ['cond.bowel-obstruction', 'cond.mesenteric-ischemia', 'lab.lactate'], [OPENSTAX]),
        check(`${EMERG}.acute-abdomen`, 3, 'Acute abdomen', 'decision', 1,
          'A patient with suspected perforation is in severe pain while waiting for the surgeon. What is the right approach to pain relief?',
          [
            'Give adequate analgesia now; it does not prevent the diagnosis',
            'Withhold all analgesia until the surgeon has examined the patient',
            'Give only oral tablets, because the patient must swallow them slowly',
            'Offer a meal to distract from the pain',
          ],
          0,
          'Analgesia does not mask the signs that matter and withholding it is not justified. The patient takes nothing by mouth, so the intravenous route is used.',
          ['cond.gi-perforation', 'find.abdominal-pain', 'find.peritonism'], [APPENDICITIS]),
      ],
      summary: [
        'Vague central pain that becomes sharp and local means inflammation has reached the parietal peritoneum.',
        'Perforation: sudden pain and a rigid abdomen. Obstruction: cramping pain, vomiting, distension and no stool or gas.',
        'Constant pain, fever, tachycardia or peritonism in obstruction suggests strangulation.',
        'For every acute abdomen: nothing by mouth, fluids, analgesia, a pregnancy test where relevant and early surgical referral.',
      ],
    },

    // 4 ─ acute pancreatitis
    {
      id: `${EMERG}.acute-pancreatitis`,
      title: 'Acute pancreatitis',
      objectives: [
        'State how acute pancreatitis is diagnosed and name its two most common causes.',
        'Explain why patients lose large volumes of fluid without any visible loss.',
        'Recognize the organ failures that define severe disease.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'A gland that digests itself',
          body: [
            'The [[anat.pancreas|pancreas]] makes powerful digestive enzymes in an inactive form ([[phys.pancreatic-exocrine-function|pancreatic enzymes]]). In [[cond.acute-pancreatitis|acute pancreatitis]] they are activated inside the gland and injure it, setting off intense inflammation.',
            'The two most common causes are [[cond.gallstones|gallstones]] (a stone briefly blocks the shared outlet of the bile and pancreatic ducts) and alcohol. Others include very high triglycerides, some drugs and [[proc.ercp|ERCP]].',
            'The pain is typically severe, steady, in the upper abdomen and through to the back, with vomiting. Sitting forward may ease it.',
          ],
        },
        {
          title: 'Making the diagnosis',
          body: [
            'By international consensus, two of three are needed: typical pain; [[lab.lipase|lipase]] (or amylase) at least three times the upper reference limit; typical findings on imaging.',
            'With typical pain and a high lipase, CT is not needed to make the diagnosis. It is kept for doubt or for a patient who fails to improve, because early scans often under-show the damage.',
            'The height of the lipase does not predict severity. A value ten times the limit can go with a mild course.',
            'Every patient needs an [[proc.abdominal-ultrasound|ultrasound]] to look for gallstones and [[panel.liver|liver tests]], because the cause decides what prevents the next attack.',
            'Other emergencies cause the same pain: a perforated ulcer, [[cond.mesenteric-ischemia|mesenteric ischemia]], an [[inferior-stemi|inferior heart attack]] and [[aortic-dissection|aortic dissection]].',
          ],
        },
        {
          title: 'What makes it dangerous',
          body: [
            'Inflamed tissue leaks. Fluid moves out of the blood vessels into the tissue around the pancreas and the abdominal cavity. This loss cannot be seen or measured directly, and it produces [[find.hypovolemia|hypovolemia]].',
            'The inflammation can spread to the whole body: low oxygen from lung injury ([[cond.ards|ARDS]]), [[cond.acute-kidney-injury|kidney injury]] and shock.',
            'Severity is defined by organ failure. Mild: none, and no local complications. Moderately severe: organ failure that resolves within 48 hours, or local complications. Severe: organ failure lasting more than 48 hours.',
            'Later, dead pancreatic tissue (necrosis) can become infected. A patient who worsens after the first week needs imaging.',
            'Calcium can fall ([[cond.hypocalcemia|hypocalcemia]]) and glucose can rise.',
          ],
        },
        {
          title: 'Treatment in outline',
          body: [
            'Fluids, guided by response. Current guidance favors moderate, goal-directed fluid in the first 24 hours with frequent reassessment (pulse, urine output, [[lab.bun|urea nitrogen]]) over very aggressive rates, which cause fluid overload.',
            'Effective pain relief, usually an opioid.',
            'Feed early. In mild disease patients eat as soon as they can tolerate it; a long fast is no longer advised. If they cannot eat, tube feeding is preferred to feeding by vein ([[proc.enteral-nutrition|enteral nutrition]]).',
            'No routine antibiotics: pancreatitis is inflammation, not infection. Antibiotics are for proven or strongly suspected infection.',
            'Treat the cause. Gallstone pancreatitis with [[cond.acute-cholangitis|cholangitis]] needs urgent duct drainage by ERCP; in mild gallstone pancreatitis the gallbladder is usually removed during the same admission ([[proc.cholecystectomy|cholecystectomy]]).',
          ],
        },
      ],
      checks: [
        check(`${EMERG}.acute-pancreatitis`, 1, 'Acute pancreatitis', 'recall', 2,
          'A patient has severe epigastric pain radiating to the back. Lipase is five times the upper reference limit. What else is required to diagnose acute pancreatitis?',
          [
            'A CT scan showing pancreatic swelling',
            'A raised amylase as well as lipase',
            'Nothing: two of the three criteria are already met',
            'A lipase of at least ten times the upper limit',
          ],
          2,
          'Typical pain plus lipase at least three times the upper reference limit meets two of the three consensus criteria. Imaging is for doubt or for failure to improve.',
          ['cond.acute-pancreatitis', 'lab.lipase', 'proc.abdominal-ct'], [PANC_ATLANTA, PANC_ACG]),
        check(`${EMERG}.acute-pancreatitis`, 2, 'Acute pancreatitis', 'interpretation', 2,
          'On day 1 of acute pancreatitis a patient has a fast pulse, low urine output and a rising urea nitrogen, with no vomiting or diarrhea. What is the most likely explanation?',
          [
            'Fluid has leaked from the circulation into inflamed tissue and the abdominal cavity',
            'The patient is drinking too much water',
            'The pancreas has stopped making insulin',
            'The lipase is damaging the kidneys directly',
          ],
          0,
          'Inflammation makes vessels leaky and fluid collects around the pancreas, leaving the circulation depleted. This hidden loss is why fluid therapy and reassessment are central.',
          ['cond.acute-pancreatitis', 'find.hypovolemia', 'proc.intravenous-fluid-therapy'], [PANC_ACG]),
        check(`${EMERG}.acute-pancreatitis`, 3, 'Acute pancreatitis', 'recall', 3,
          'Which feature defines severe acute pancreatitis in the revised Atlanta classification?',
          [
            'Lipase more than ten times the upper reference limit',
            'Pain lasting more than 48 hours',
            'Any fluid collection near the pancreas on CT',
            'Organ failure that persists for more than 48 hours',
          ],
          3,
          'Severity is defined by organ failure and its duration, not by enzyme levels or pain. A fluid collection without persistent organ failure is moderately severe disease.',
          ['cond.acute-pancreatitis', 'cond.ards', 'cond.acute-kidney-injury'], [PANC_ATLANTA]),
      ],
      summary: [
        'Diagnosis needs two of three: typical pain, lipase at least three times the upper limit, typical imaging.',
        'Gallstones and alcohol are the common causes; the lipase level does not predict severity.',
        'Hidden fluid loss and organ failure are the dangers; treatment is measured fluids, analgesia, early feeding and treating the cause.',
      ],
    },

    // 5 ─ cholangitis
    {
      id: `${EMERG}.cholangitis`,
      title: 'Acute cholangitis and biliary sepsis',
      objectives: [
        'Explain how a blocked bile duct becomes a source of sepsis.',
        'Distinguish biliary colic, acute cholecystitis and acute cholangitis.',
        'Explain why drainage of the duct, not antibiotics alone, controls the infection.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Blocked and infected',
          body: [
            'Bile normally flows from the liver through the ducts into the duodenum ([[anat.biliary-tree|biliary tree]]), and that flow keeps the ducts almost free of bacteria.',
            'When the common bile duct is blocked, most often by a gallstone and sometimes by a tumor or a narrowed duct, bile stands still and bacteria from the gut multiply in it.',
            'Pressure in the duct rises and pushes bacteria and their toxins into the blood. [[cond.acute-cholangitis|Acute cholangitis]] can therefore move from a fever to [[cond.septic-shock|septic shock]] within hours.',
          ],
        },
        {
          title: 'Three gallstone problems',
          body: [
            'Biliary colic ([[cond.gallstones|gallstones]]): a stone blocks the gallbladder outlet for a time. Steady upper abdominal pain for up to a few hours, no fever, normal blood tests.',
            '[[cond.acute-cholecystitis|Acute cholecystitis]]: the stone stays stuck and the gallbladder becomes inflamed. Longer pain, fever and right upper abdominal tenderness, but usually little or no jaundice, because the main duct is open.',
            'Cholangitis: the main duct is blocked and infected. The classic triad is fever with shaking chills, [[find.jaundice|jaundice]] and right upper abdominal pain. Adding confusion and low blood pressure marks severe disease.',
            'Many patients do not show the whole triad. Fever with abnormal liver tests in an older or frail patient is enough to look for it.',
          ],
        },
        {
          title: 'Tests',
          body: [
            'Blood tests show inflammation ([[lab.wbc-count|white cells]], [[lab.crp|CRP]]) and a cholestatic pattern: [[lab.alp|alkaline phosphatase]], [[lab.ggt|GGT]] and [[lab.bilirubin|bilirubin]] raised more than the transaminases ([[panel.liver|liver panel]]).',
            'Take [[lab.blood-culture|blood cultures]] and a [[lab.lactate|lactate]], as for any suspected sepsis.',
            '[[proc.abdominal-ultrasound|Ultrasound]] is the first image: it shows widened ducts and gallstones, though stones inside the duct are often hidden. CT or MRI of the ducts may follow.',
          ],
        },
        {
          title: 'Source control',
          body: [
            'Start sepsis care at once: antibiotics, fluids and monitoring ([[proc.sepsis-bundle|sepsis bundle]]).',
            'Antibiotics pass poorly into bile that is not flowing. The infection is controlled when the duct is drained, usually by [[proc.ercp|ERCP]], in which the duct opening is cut, stones are removed or a stent is placed.',
            'How urgently depends on severity: a patient with organ failure or one who does not improve on antibiotics needs drainage urgently. If ERCP is not possible, a drain can be placed through the skin and liver.',
            'Once the patient has recovered, the gallbladder is usually removed to prevent a repeat ([[proc.cholecystectomy|cholecystectomy]]).',
            'Misconception: "jaundice means liver disease, so this is a medical ward problem." Painful jaundice with fever is an obstructed, infected duct until shown otherwise.',
          ],
        },
      ],
      activity: {
        id: 'tool.liver-panel-interpreter',
        prompt:
          'Set alkaline phosphatase, GGT and conjugated bilirubin high with only mildly raised AST and ALT. Read how the tool names the pattern, then reverse the values and compare.',
      },
      checks: [
        check(`${EMERG}.cholangitis`, 1, 'Biliary emergencies', 'interpretation', 2,
          'A 74-year-old has fever with shaking chills, yellow eyes and right upper abdominal pain. Blood pressure is 88/50 mmHg and she is newly confused. Which diagnosis fits best?',
          [
            'Biliary colic',
            'Acute cholangitis with septic shock',
            'Uncomplicated acute cholecystitis',
            'Viral hepatitis',
          ],
          1,
          'Fever, jaundice and right upper abdominal pain form the classic triad of cholangitis; hypotension and confusion mark severe disease. Biliary colic has no fever and cholecystitis rarely causes marked jaundice.',
          ['cond.acute-cholangitis', 'cond.septic-shock', 'find.jaundice'], [CHOLANGITIS, SSC]),
        check(`${EMERG}.cholangitis`, 2, 'Biliary emergencies', 'decision', 2,
          'A patient with cholangitis remains hypotensive after antibiotics and fluids. What controls the source of the infection?',
          [
            'Changing to a different antibiotic and waiting 48 hours',
            'A low-fat diet',
            'Removing the gallbladder at once, leaving the duct alone',
            'Draining the blocked bile duct, usually by ERCP',
          ],
          3,
          'Infected bile under pressure keeps seeding the blood until the duct is decompressed. Antibiotics and fluids support the patient but drainage is the source control; the gallbladder is dealt with later.',
          ['cond.acute-cholangitis', 'proc.ercp', 'proc.sepsis-bundle'], [CHOLANGITIS]),
        check(`${EMERG}.cholangitis`, 3, 'Biliary emergencies', 'interpretation', 2,
          'Which liver test pattern is expected when a stone blocks the common bile duct?',
          [
            'Alkaline phosphatase, GGT and bilirubin raised more than AST and ALT',
            'AST and ALT in the thousands with normal alkaline phosphatase',
            'A low albumin with all enzymes normal',
            'An isolated rise in unconjugated bilirubin',
          ],
          0,
          'Blocked bile flow gives a cholestatic pattern, with conjugated bilirubin rising. Very high transaminases with a normal alkaline phosphatase point to liver cell injury instead.',
          ['lab.alp', 'lab.bilirubin', 'panel.liver', 'tool.liver-panel-interpreter'], [TIETZ, CHOLANGITIS]),
      ],
      summary: [
        'Cholangitis is infection behind a blocked bile duct; pressure drives bacteria into the blood.',
        'Colic: pain only. Cholecystitis: pain and fever. Cholangitis: fever, jaundice and pain, sometimes with shock and confusion.',
        'Antibiotics and fluids buy time; draining the duct controls the source.',
      ],
    },

    // 6 ─ mesenteric ischemia
    {
      id: `${EMERG}.mesenteric-ischemia`,
      title: 'Mesenteric ischemia',
      objectives: [
        'Name the four ways the blood supply of the bowel fails.',
        'Recognize pain out of proportion to the examination as a warning sign.',
        'Explain why a normal lactate does not rule the diagnosis out and why speed matters.',
      ],
      minutes: 9,
      sections: [
        {
          title: 'Bowel without blood',
          body: [
            'Three arteries from the aorta feed the gut; the superior mesenteric artery supplies almost all of the small intestine and the first half of the colon ([[anat.mesenteric-circulation|mesenteric arteries]]).',
            '[[cond.mesenteric-ischemia|Acute mesenteric ischemia]] is a sudden loss of that supply. The inner lining suffers first; within hours the full thickness of the wall can die and perforate.',
            'It is uncommon and easy to miss, and the outcome depends strongly on how early it is treated.',
          ],
        },
        {
          title: 'Four mechanisms',
          body: [
            'Embolus: a clot from the heart lodges in the artery. Think of it in a patient with [[atrial-fibrillation|atrial fibrillation]], especially without blood thinners. The onset is abrupt.',
            'Arterial thrombosis: a clot forms on an artery already narrowed by atherosclerosis. Many of these patients describe weeks of pain after meals, fear of eating and weight loss.',
            'Non-occlusive ischemia: the artery is open but flow is too low, as in shock, heart failure or high doses of vessel-narrowing drugs. It affects patients who are already critically ill.',
            'Venous thrombosis: a clot in the veins draining the gut, linked to clotting disorders ([[cond.thrombophilia|thrombophilia]]), cancer and portal hypertension. The onset is slower.',
          ],
        },
        {
          title: 'The warning sign',
          body: [
            'Early on, the patient has severe, constant pain and may be writhing, yet the abdomen is soft and not very tender: pain out of proportion to the examination.',
            'The reason is the two kinds of pain. Ischemic bowel causes intense visceral pain, but the parietal peritoneum is not yet inflamed. Peritonism appears only when the wall is dying, which is late.',
            'Vomiting, an urgent bowel movement and later bloody stool may occur.',
            '[[lab.lactate|Lactate]] can be normal early. A raised value supports the diagnosis and suggests advanced injury; a normal one does not exclude it.',
            'Ischemic colitis is a different and milder problem: reduced flow to the colon causes cramping pain and bloody diarrhea, and it usually settles with supportive care.',
          ],
        },
        {
          title: 'Acting on suspicion',
          body: [
            'The test is CT with contrast timed for the arteries (CT angiography; see [[proc.abdominal-ct|CT of the abdomen]]). Do not wait for blood results in a patient with a convincing story.',
            'Meanwhile: fluids, oxygen if needed, analgesia, antibiotics and early surgical and vascular review. Anticoagulation is usually started unless there is a reason not to; the specialist team decides.',
            'Treatment restores flow (removing the clot by catheter or surgery) and removes bowel that is already dead ([[proc.laparotomy|laparotomy]]).',
            'Survivors of a large resection may be left with too little bowel to absorb food and need long-term [[proc.parenteral-nutrition|parenteral nutrition]].',
          ],
        },
      ],
      checks: [
        check(`${EMERG}.mesenteric-ischemia`, 1, 'Mesenteric ischemia', 'interpretation', 3,
          'A 79-year-old with atrial fibrillation, not taking a blood thinner, has sudden severe central abdominal pain. He is distressed, but the abdomen is soft with only mild tenderness. Lactate is normal. What should happen next?',
          [
            'Reassure and discharge, because the examination and lactate are normal',
            'Give a laxative for presumed constipation',
            'Urgent CT angiography and surgical review for suspected mesenteric ischemia',
            'Repeat the lactate in 12 hours and decide then',
          ],
          2,
          'Abrupt severe pain out of proportion to the examination in a patient with a source of emboli is mesenteric ischemia until excluded. Lactate rises late, so a normal value must not delay imaging.',
          ['cond.mesenteric-ischemia', 'lab.lactate', 'proc.abdominal-ct'], [OPENSTAX]),
        check(`${EMERG}.mesenteric-ischemia`, 2, 'Mesenteric ischemia', 'recall', 2,
          'Why is the abdomen often soft early in acute mesenteric ischemia despite severe pain?',
          [
            'The pain is visceral; the parietal peritoneum is not inflamed until the bowel wall is dying',
            'The pain is not coming from the abdomen',
            'The abdominal muscles are paralyzed',
            'Opioids have already been given',
          ],
          0,
          'Ischemia produces intense visceral pain without local signs. Guarding and rigidity need irritation of the parietal peritoneum, which comes with full-thickness injury and is a late finding.',
          ['cond.mesenteric-ischemia', 'find.peritonism', 'find.abdominal-pain'], [OPENSTAX]),
        check(`${EMERG}.mesenteric-ischemia`, 3, 'Mesenteric ischemia', 'recall', 2,
          'A patient in intensive care with septic shock on high doses of a vasopressor develops abdominal distension and a rising lactate. Which mechanism of bowel ischemia is most likely?',
          [
            'Embolus from the heart',
            'Venous thrombosis',
            'Strangulated hernia',
            'Non-occlusive ischemia from low flow and vessel narrowing',
          ],
          3,
          'In critical illness the mesenteric arteries can be open while flow is too low, worsened by vasoconstricting drugs. An embolus is typical of atrial fibrillation with abrupt pain.',
          ['cond.mesenteric-ischemia', 'cond.septic-shock', 'anat.mesenteric-circulation'], [OPENSTAX]),
      ],
      summary: [
        'Bowel ischemia comes from an embolus, an arterial clot, low flow or a venous clot.',
        'Severe pain with a soft abdomen is the early pattern; peritonism and a high lactate are late.',
        'Suspicion alone justifies urgent CT angiography and surgical review.',
      ],
    },

    // 7 ─ acute liver failure and hepatic encephalopathy
    {
      id: `${EMERG}.liver-failure-and-encephalopathy`,
      title: 'Acute liver failure and hepatic encephalopathy',
      objectives: [
        'Define acute liver failure and name its leading cause in the United States.',
        'Grade hepatic encephalopathy at the bedside and list its common triggers.',
        'Identify the patients who need airway protection and urgent specialist referral.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Two different emergencies',
          body: [
            '[[cond.acute-liver-failure|Acute liver failure]] is rare: a previously healthy liver fails within days to weeks. It is defined by liver injury with impaired clotting ([[lab.pt-inr|INR]] of 1.5 or more) and any degree of [[cond.hepatic-encephalopathy|encephalopathy]], in a person without cirrhosis.',
            'Encephalopathy in [[cond.cirrhosis|cirrhosis]] is common: a long-diseased liver is tipped over by a trigger. It is usually reversible when the trigger is treated.',
            'Both show a brain affected by a failing liver, but the dangers differ. Brain swelling threatens life in acute liver failure and is rare in cirrhosis.',
          ],
        },
        {
          title: 'Acute liver failure',
          body: [
            'In the United States the leading cause is [[drug.acetaminophen|acetaminophen]] overdose, taken at once or as repeated doses above the limit. Others include [[cond.viral-hepatitis|viral hepatitis]], reactions to drugs and supplements, autoimmune disease and loss of blood flow to the liver.',
            'Transaminases ([[lab.ast|AST]], [[lab.alt|ALT]]) are often in the thousands, but the INR and mental state show how much function is lost.',
            'What kills: swelling of the brain ([[cond.raised-intracranial-pressure|raised intracranial pressure]]), low blood sugar because the liver cannot release glucose ([[cond.hypoglycemia|hypoglycemia]]), infection, kidney injury and bleeding.',
            'Early actions: an [[lab.acetaminophen-level|acetaminophen level]] and history for everyone; [[drug.acetylcysteine|acetylcysteine]] without delay when acetaminophen is possible (it is also used in other causes); frequent glucose checks; and early contact with a liver transplant center.',
          ],
        },
        {
          title: 'Encephalopathy in cirrhosis',
          body: [
            'Grades run from subtle to coma: 1, poor attention and a reversed sleep pattern; 2, drowsiness, disorientation and a flapping tremor of the outstretched hands ([[find.asterixis|asterixis]]); 3, very sleepy but rousable, confused; 4, coma.',
            'Always look for the trigger: infection (including [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]]), bleeding into the gut, constipation, dehydration and low potassium (often from diuretics), sedatives and opioids, and a recent [[proc.tips|TIPS]].',
            'Do not assume. Confusion in cirrhosis can also be low glucose, a head injury with bleeding, alcohol withdrawal, [[cond.sepsis|sepsis]] or a drug effect ([[find.delirium|delirium]]).',
            'An [[lab.ammonia|ammonia]] level does not grade the condition or guide treatment; the diagnosis is clinical. A normal level makes the diagnosis less likely.',
          ],
        },
        {
          title: 'Treatment and safety',
          body: [
            'Treat the trigger. That alone resolves most episodes.',
            '[[drug.lactulose|Lactulose]] is a sugar that is not absorbed. Gut bacteria ferment it to acids that trap ammonia in the bowel, and it speeds transit. The dose is adjusted to produce two to three soft stools a day; more than that causes dehydration and can worsen the problem.',
            'An antibiotic that stays in the gut (rifaximin) is added to prevent recurrence.',
            'Grade 3 or 4 means the airway is at risk: the patient may not protect it from vomit or secretions. This needs a monitored bed and an early decision about a breathing tube ([[proc.glasgow-coma-scale|coma scale]], [[proc.endotracheal-intubation|intubation]]).',
            'Avoid sedatives where possible; the failing liver clears them slowly ([[phys.hepatic-drug-metabolism|hepatic drug metabolism]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.liver-panel-interpreter',
        prompt:
          'Load a case with very high AST and ALT, then raise the INR and lower the albumin. Note at which point the tool reports impaired synthetic function and why enzymes alone do not show it.',
      },
      checks: [
        check(`${EMERG}.liver-failure-and-encephalopathy`, 1, 'Liver failure', 'recall', 2,
          'Which combination defines acute liver failure in a person with no previous liver disease?',
          [
            'Jaundice and an enlarged liver',
            'Liver injury with an INR of 1.5 or more and any encephalopathy',
            'ALT above 1000 U/L on one test',
            'Ascites and low albumin',
          ],
          1,
          'The definition rests on lost function: impaired clotting plus altered mental state. Very high enzymes show injury but many such patients recover without failure; ascites and low albumin suggest chronic disease.',
          ['cond.acute-liver-failure', 'lab.pt-inr', 'cond.hepatic-encephalopathy'], [ALF]),
        check(`${EMERG}.liver-failure-and-encephalopathy`, 2, 'Hepatic encephalopathy', 'decision', 2,
          'A patient with cirrhosis is admitted drowsy and disoriented with asterixis. He has had no bowel movement for four days and has a temperature of 38.2 °C with ascites. Besides starting lactulose, what matters most?',
          [
            'Measuring ammonia every six hours to adjust the lactulose',
            'Giving a sedative so that he rests',
            'Restricting all dietary protein for a week',
            'Searching for and treating the trigger, including sampling the ascitic fluid for infection',
          ],
          3,
          'Most episodes have a trigger, here probably constipation and possibly spontaneous bacterial peritonitis, which needs a diagnostic paracentesis. Ammonia levels do not guide dosing, and sedatives worsen encephalopathy.',
          ['cond.hepatic-encephalopathy', 'cond.spontaneous-bacterial-peritonitis', 'proc.paracentesis', 'drug.lactulose'], [HE, ASCITES]),
        check(`${EMERG}.liver-failure-and-encephalopathy`, 3, 'Liver failure', 'safety', 2,
          'A patient with acute liver failure from acetaminophen becomes sweaty and less responsive. Which bedside test must be done immediately?',
          [
            'Capillary glucose',
            'Repeat acetaminophen level',
            'Serum albumin',
            'Abdominal ultrasound',
          ],
          0,
          'A failing liver cannot release glucose, so hypoglycemia is common, quickly dangerous and immediately treatable. It also mimics worsening encephalopathy.',
          ['cond.acute-liver-failure', 'cond.hypoglycemia', 'proc.capillary-glucose-testing'], [ALF]),
      ],
      summary: [
        'Acute liver failure: injury plus an INR of 1.5 or more and encephalopathy in a previously healthy liver; think acetaminophen, give acetylcysteine early and call a transplant center.',
        'Encephalopathy in cirrhosis almost always has a trigger; find it and treat it, and use lactulose to two to three soft stools a day.',
        'Check glucose in every confused patient with liver disease, and protect the airway at grade 3 or 4.',
      ],
    },
  ],
};

// ─── Course 5: Digestive diagnostics and treatment ──────────────────────────
const DIAGNOSTICS: ModuleCourse = {
  id: DIAG,
  system: 'digestive',
  title: 'Digestive diagnostics and treatment',
  summary:
    'What the common digestive procedures, tubes, drugs and feeding methods do, what can go wrong with each and what the person at the bedside must check. The lessons explain purpose and safety; they do not replace supervised training.',
  audience:
    'Nurses, paramedics, students and junior physicians who care for patients before and after these procedures. Assumes the foundations course.',
  level: 'core',
  prerequisites: ['digestive.course.foundations'],
  sources: [UGIB, ASCITES, GERD, CHOLANGITIS, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ endoscopy
    {
      id: `${DIAG}.endoscopy`,
      title: 'Endoscopy, colonoscopy and ERCP',
      objectives: [
        'State what each of the three procedures can see and treat.',
        'Explain the preparation each one needs and why.',
        'Recognize the warning signs of bleeding, perforation and pancreatitis afterwards.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Three procedures, three territories',
          body: [
            'An endoscope is a flexible tube with a camera and a working channel for instruments. The same tool looks, takes samples and treats.',
            '[[proc.upper-endoscopy|Upper endoscopy]] passes through the mouth to see the [[anat.esophagus|esophagus]], [[anat.stomach|stomach]] and duodenum. Uses: bleeding, [[find.dysphagia|difficulty swallowing]], suspected ulcers or cancer, and biopsies for [[cond.celiac-disease|celiac disease]].',
            '[[proc.colonoscopy|Colonoscopy]] passes through the anus to see the whole colon and often the end of the small intestine. Uses: bleeding, a change in bowel habit, [[cond.inflammatory-bowel-disease|inflammatory bowel disease]], and finding and removing polyps before they become [[cond.colorectal-cancer|cancer]].',
            '[[proc.ercp|ERCP]] uses a side-viewing scope in the duodenum to enter the bile and pancreatic ducts with a wire, with X-ray guidance. Today it is used for treatment (removing stones, placing stents), because scans can make the diagnosis without its risks.',
          ],
        },
        {
          title: 'Preparation',
          body: [
            'Upper endoscopy and ERCP need an empty stomach, to give a clear view and to lower the risk of inhaling stomach contents ([[cond.aspiration|aspiration]]). Fasting times follow local policy.',
            'Colonoscopy needs a clean colon. The bowel preparation, a strong [[drug.laxatives|laxative]] solution, matters as much as the procedure: a poor preparation hides polyps. It causes large fluid shifts, so frail patients and those with kidney or heart disease need extra care.',
            'Tell the team about blood thinners, antiplatelet drugs, diabetes medicines and implanted heart devices. Whether a blood thinner is stopped depends on the procedure and the reason for the drug; the patient should not decide alone.',
            'Consent covers the purpose, the alternatives and the specific risks below.',
          ],
        },
        {
          title: 'Sedation',
          body: [
            'Most procedures use sedation, from light to deep, and some need a general anesthetic. A sedated patient can stop breathing adequately or lose airway reflexes.',
            'Monitoring during and after includes [[proc.pulse-oximetry|pulse oximetry]], blood pressure and, for deeper sedation, [[proc.capnography|capnography]], which shows a fall in breathing before the oxygen level drops.',
            'After sedation patients must not drive or sign important documents that day and need an adult to take them home.',
          ],
        },
        {
          title: 'Complications to recognize',
          body: [
            'Perforation: a tear in the wall. Severe or increasing pain, a rigid abdomen, fever, or pain in the neck or chest after upper endoscopy. See [[cond.gi-perforation|perforation]].',
            'Bleeding: mainly after removing a polyp or cutting the bile duct opening. It can appear days later as [[find.melena|black stool]] or red blood.',
            'Pancreatitis after ERCP: the most common serious problem of that procedure. New upper abdominal pain and vomiting in the hours afterwards need a [[lab.lipase|lipase]] and review ([[cond.acute-pancreatitis|acute pancreatitis]]).',
            'Mild bloating and a sore throat are expected. Pain that worsens instead of easing is not.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.endoscopy`, 1, 'Endoscopy', 'recall', 1,
          'A stone is blocking the common bile duct and the patient has cholangitis. Which procedure can remove the stone?',
          [
            'Colonoscopy',
            'Diagnostic upper endoscopy with a forward-viewing scope',
            'ERCP',
            'Abdominal ultrasound',
          ],
          2,
          'ERCP reaches the bile duct through its opening in the duodenum and can cut the opening, extract stones and place stents. Ultrasound shows the problem but cannot treat it.',
          ['proc.ercp', 'cond.acute-cholangitis', 'anat.biliary-tree'], [CHOLANGITIS]),
        check(`${DIAG}.endoscopy`, 2, 'Endoscopy', 'safety', 2,
          'Four hours after an ERCP a patient has new severe epigastric pain going through to the back and is vomiting. What is the most likely complication?',
          [
            'Acute pancreatitis',
            'A sore throat from the scope',
            'Normal bloating from the air used',
            'Sedation wearing off',
          ],
          0,
          'Pancreatitis is the most common serious complication of ERCP and shows as new upper abdominal pain within hours. Perforation is also possible, so the patient needs prompt review, not reassurance.',
          ['proc.ercp', 'cond.acute-pancreatitis', 'lab.lipase'], [OPENSTAX]),
        check(`${DIAG}.endoscopy`, 3, 'Endoscopy', 'recall', 1,
          'Why does the quality of the bowel preparation matter so much for colonoscopy?',
          [
            'It sedates the patient',
            'It prevents perforation',
            'It replaces the need for biopsies',
            'Stool left in the colon hides polyps and other lesions',
          ],
          3,
          'The examination depends on seeing the whole lining. A poorly cleaned colon leads to missed lesions and repeat procedures.',
          ['proc.colonoscopy', 'cond.colorectal-cancer', 'drug.laxatives'], [OPENSTAX]),
      ],
      summary: [
        'Upper endoscopy covers esophagus to duodenum, colonoscopy the colon, and ERCP the bile and pancreatic ducts.',
        'An empty stomach or a clean colon, a medicine review and sedation monitoring make the procedure safe.',
        'Worsening pain, fever, bleeding or vomiting afterwards needs urgent review.',
      ],
    },

    // 2 ─ nasogastric tubes
    {
      id: `${DIAG}.nasogastric-tubes`,
      title: 'Nasogastric tubes: placement and checking position',
      objectives: [
        'State the two main purposes of a nasogastric tube and how the tubes differ.',
        'Describe insertion in outline and the situations that call for caution.',
        'Explain how tube position is confirmed and why listening for air is not acceptable.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two jobs',
          body: [
            'A [[proc.nasogastric-tube|nasogastric tube]] runs from the nostril through the throat and [[anat.esophagus|esophagus]] into the [[anat.stomach|stomach]].',
            'Draining: a wide, stiffer tube empties the stomach of fluid and air in [[cond.bowel-obstruction|bowel obstruction]] or [[cond.paralytic-ileus|ileus]]. It relieves vomiting and lowers the risk of aspiration.',
            'Feeding: a fine, soft tube delivers liquid feed and medicines to a patient who cannot swallow safely but has a working gut ([[proc.enteral-nutrition|enteral feeding]]).',
            'The two are not interchangeable: wide tubes are uncomfortable and damage the nose over time; fine tubes block easily and drain poorly.',
          ],
        },
        {
          title: 'Insertion in outline',
          body: [
            'Explain the procedure and agree a signal to stop. Sit the patient upright.',
            'Estimate the length: tip of the nose to the earlobe, then to the lower end of the breastbone. Note the mark.',
            'Lubricate the tip and pass it along the floor of the nose, straight back, not upward. When the tube reaches the throat, the patient tucks the chin and swallows (sips of water if safe) while the tube advances. See [[phys.swallowing|swallowing]].',
            'Stop and withdraw if the patient coughs persistently, cannot speak, or turns blue: the tube may be in the airway.',
            'Caution or another route is needed with a suspected fracture of the base of the skull or severe facial injury (the tube can enter the skull), recent surgery on the nose, throat, esophagus or stomach, and known narrowing. Recent variceal bleeding calls for a senior decision.',
          ],
        },
        {
          title: 'Is it in the stomach?',
          body: [
            'A tube can lie coiled in the throat, in the esophagus or in a lung, and a drowsy patient may not cough. Feed or medicine delivered into a lung causes severe injury or death. This is a recognized, preventable error.',
            'Many policies use the acidity of fluid drawn back from the tube: stomach fluid is strongly acidic, and a pH at or below the cut-off in local policy (commonly 5.5) supports stomach placement. Acid-suppressing drugs and recent feed can raise the pH and make the test inconclusive.',
            'When the test cannot confirm the position, a chest X-ray read by a trained person is the reference: the tube must follow the esophagus down the midline, cross the diaphragm and end below it ([[proc.chest-radiography|chest radiography]]). In many hospitals an X-ray is the first-line check.',
            'Do not rely on pushing air down the tube and listening over the stomach. The sound is transmitted from the lung or esophagus as well and has been linked to fatal errors.',
            'Bubbling the tube end under water and the look of the fluid are not reliable either.',
          ],
        },
        {
          title: 'Keeping it safe',
          body: [
            'Record the length at the nostril and secure the tube. Recheck the length before each use, after vomiting, coughing fits or retching, and if the patient pulls at it.',
            'Feed with the head of the bed raised to reduce reflux and [[cond.aspiration|aspiration]].',
            'Flush with water before and after feed or medicines to prevent blockage.',
            'For a draining tube, record the volume and appearance of what comes out; large losses need fluid and electrolyte replacement ([[proc.fluid-balance-monitoring|fluid balance]]).',
            'Check the skin of the nostril for pressure damage.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.nasogastric-tubes`, 1, 'Nasogastric tubes', 'safety', 2,
          'A fine feeding tube has just been placed in a drowsy patient taking a proton pump inhibitor. Fluid drawn back has a pH of 6.5. What should happen before feeding?',
          [
            'Push air down the tube and listen over the stomach; if a whoosh is heard, start the feed',
            'Start the feed slowly and watch for coughing',
            'Confirm the position another way, such as a chest X-ray read by a trained person',
            'Advance the tube another 10 cm and start the feed',
          ],
          2,
          'A pH above the cut-off does not confirm stomach placement, and acid suppression makes this common. An X-ray is the reference check; listening for air is unreliable, and a drowsy patient may not cough with a tube in the lung.',
          ['proc.nasogastric-tube', 'proc.chest-radiography', 'drug.proton-pump-inhibitors'], [OPENSTAX]),
        check(`${DIAG}.nasogastric-tubes`, 2, 'Nasogastric tubes', 'recall', 1,
          'Which patient needs a wide draining nasogastric tube and not a fine feeding tube?',
          [
            'A patient with small bowel obstruction who is vomiting repeatedly',
            'A patient with an unsafe swallow after a stroke who needs nutrition',
            'A patient who needs a liquid medicine twice a day',
            'A patient who is eating normally',
          ],
          0,
          'Decompression needs a wide tube that can carry fluid and air out of the stomach. Fine tubes are for feeding and block or collapse when used for drainage.',
          ['proc.nasogastric-tube', 'cond.bowel-obstruction', 'proc.enteral-nutrition'], [OPENSTAX]),
        check(`${DIAG}.nasogastric-tubes`, 3, 'Nasogastric tubes', 'safety', 2,
          'In which patient is passing a tube through the nose most dangerous?',
          [
            'A patient with constipation',
            'A patient with a suspected fracture of the base of the skull after a fall',
            'A patient with diabetes',
            'A patient with a previous appendectomy',
          ],
          1,
          'With a fracture of the skull base or severe facial injury a nasal tube can pass into the skull. The mouth is used instead, by someone experienced.',
          ['proc.nasogastric-tube', 'anat.oral-cavity'], [OPENSTAX]),
      ],
      summary: [
        'Wide tubes drain the stomach; fine tubes feed. Choose by purpose.',
        'Position is confirmed by the pH of aspirated fluid or by X-ray, according to local policy, never by listening for air.',
        'Recheck the tube length before every use and after vomiting or coughing.',
      ],
    },

    // 3 ─ paracentesis
    {
      id: `${DIAG}.paracentesis`,
      title: 'Paracentesis and ascitic fluid',
      objectives: [
        'State when ascitic fluid should be sampled.',
        'Interpret the two key results: the albumin gradient and the neutrophil count.',
        'Describe the main risks of removing a large volume and how they are reduced.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Fluid in the abdomen',
          body: [
            '[[find.ascites|Ascites]] is free fluid in the abdominal cavity. The most common cause is [[cond.cirrhosis|cirrhosis]] with [[cond.portal-hypertension|portal hypertension]]; cancer, heart failure, tuberculosis and pancreatic disease are others.',
            '[[proc.paracentesis|Paracentesis]] is drawing that fluid off through a needle or soft catheter. A diagnostic tap takes a small sample; a therapeutic tap drains liters to relieve a tense, uncomfortable abdomen or breathlessness.',
          ],
        },
        {
          title: 'Who needs a diagnostic tap',
          body: [
            'Anyone with ascites found for the first time, to learn the cause.',
            'Anyone with cirrhosis and ascites who is admitted to hospital or who deteriorates: fever, abdominal pain, confusion, a gut bleed or worsening kidney function. Practice guidance advises sampling promptly and without waiting for symptoms of infection.',
            'The reason is [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]]: infection of the fluid without a hole in the gut. It can be nearly silent, it is common in admitted patients and it triggers kidney failure and [[cond.hepatic-encephalopathy|encephalopathy]].',
          ],
        },
        {
          title: 'Reading the fluid',
          body: [
            'Neutrophil count: 250 cells per microliter or more means spontaneous bacterial peritonitis is presumed and antibiotics start without waiting for culture ([[lab.ascitic-fluid-analysis|ascitic fluid analysis]]).',
            'Culture: fluid is put into blood culture bottles at the bedside, which finds bacteria more often than sending fluid in a plain tube.',
            'The serum-ascites albumin gradient is the blood [[lab.albumin|albumin]] minus the fluid albumin, measured on the same day. A gradient of 1.1 g/dL or more points to portal hypertension (cirrhosis, heart failure). A lower gradient points to causes such as cancer of the peritoneum, tuberculosis or pancreatic ascites.',
            'Total protein, and tests chosen by the suspected cause, add detail. Fluid with many organisms or signs of bowel contents suggests a perforation, a surgical problem.',
          ],
        },
        {
          title: 'Doing it safely',
          body: [
            'The usual site is the lower abdomen to one side, most often the left, away from scars and from the vessels that run along the edge of the central abdominal muscle ([[anat.abdominal-wall|abdominal wall]]). Ultrasound to find a deep pocket and mark the site makes it safer.',
            'An abnormal INR or low platelet count is expected in cirrhosis and is not by itself a reason to give plasma or platelets first; guidance advises against routine correction ([[lab.pt-inr|INR]]).',
            'Complications are uncommon: a persistent leak from the site, bleeding into the abdominal wall, infection and, rarely, puncture of the bowel.',
            'Removing a large volume shifts the circulation and can drop blood pressure and injure the kidneys hours to days later. Albumin is infused when a large volume (more than about 5 liters) is removed, per local protocol.',
            'After the procedure: observations, the volume drained, a dressing over the site, and a check for leakage.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.paracentesis`, 1, 'Ascites', 'interpretation', 2,
          'A patient with cirrhosis and ascites is admitted with mild confusion and no abdominal pain. Ascitic fluid shows 410 neutrophils per microliter. What does this mean?',
          [
            'A normal result; no action is needed',
            'The sample is contaminated with blood',
            'The ascites is caused by heart failure',
            'Spontaneous bacterial peritonitis is presumed and antibiotics should start now',
          ],
          3,
          'A neutrophil count of 250 cells per microliter or more defines presumed spontaneous bacterial peritonitis, even without pain or fever. Treatment does not wait for the culture.',
          ['cond.spontaneous-bacterial-peritonitis', 'lab.ascitic-fluid-analysis', 'proc.paracentesis'], [ASCITES]),
        check(`${DIAG}.paracentesis`, 2, 'Ascites', 'interpretation', 2,
          'Serum albumin is 2.9 g/dL and ascitic fluid albumin is 1.2 g/dL. What does the gradient suggest?',
          [
            'A gradient of 1.7 g/dL: portal hypertension is the likely cause',
            'A gradient of 1.7 g/dL: cancer of the peritoneum is the likely cause',
            'A gradient of 4.1 g/dL: the fluid is infected',
            'The gradient cannot be calculated from these values',
          ],
          0,
          'The gradient is serum minus fluid albumin: 2.9 − 1.2 = 1.7 g/dL. A value of 1.1 g/dL or more indicates portal hypertension; it says nothing about infection.',
          ['find.ascites', 'lab.albumin', 'cond.portal-hypertension'], [ASCITES]),
        check(`${DIAG}.paracentesis`, 3, 'Ascites', 'decision', 3,
          'A patient with cirrhosis needs a diagnostic paracentesis. The INR is 1.9. What does practice guidance advise?',
          [
            'Cancel the procedure until the INR is normal',
            'Proceed without routine plasma; the INR does not predict bleeding from this procedure in cirrhosis',
            'Give vitamin K and wait a week',
            'Give four units of plasma first in every case',
          ],
          1,
          'In cirrhosis the INR reflects reduced factor production but not the overall balance of clotting, and bleeding after paracentesis is uncommon. Delaying the tap risks missing an infection.',
          ['proc.paracentesis', 'lab.pt-inr', 'cond.cirrhosis'], [ASCITES]),
      ],
      summary: [
        'Sample the fluid in new ascites and in every admitted or deteriorating patient with cirrhosis and ascites.',
        'Neutrophils of 250 per microliter or more: treat as spontaneous bacterial peritonitis. Albumin gradient of 1.1 g/dL or more: portal hypertension.',
        'Large-volume drainage needs albumin and observation; an abnormal INR alone does not need correcting first.',
      ],
    },

    // 4 ─ drugs
    {
      id: `${DIAG}.acid-antiemetics-laxatives`,
      title: 'Acid suppression, antiemetics and laxatives',
      objectives: [
        'Explain how proton pump inhibitors and H2-receptor antagonists reduce acid and how they differ.',
        'Match an antiemetic class to the cause of vomiting and name its main side effect.',
        'Choose a type of laxative for a common situation and recognize when laxatives are unsafe.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Reducing acid',
          body: [
            'Cells in the stomach lining pump acid into the stomach in response to three signals: histamine, gastrin and nerve signals ([[phys.gastric-secretion|gastric secretion]]).',
            '[[drug.proton-pump-inhibitors|Proton pump inhibitors]] block the pump itself, the last step, whatever the signal. They are the strongest acid reducers. They work on active pumps, so they are taken 30 to 60 minutes before a meal.',
            '[[drug.h2-receptor-antagonists|H2-receptor antagonists]] block only the histamine signal. They act faster but are weaker, and their effect fades with daily use.',
            'Uses: [[cond.gerd|reflux disease]], healing [[cond.peptic-ulcer-disease|peptic ulcers]], protecting the stomach in people who must take [[drug.nsaids|NSAIDs]], and after treatment of a bleeding ulcer.',
            'Long-term proton pump inhibitor use has been associated in observational studies with gut infections such as [[cond.c-difficile-infection|C. difficile]], low magnesium and low vitamin B12. The evidence for cause is limited; the practical rule is a clear reason, the lowest dose that works and regular review.',
          ],
        },
        {
          title: 'Antiemetics: match the drug to the cause',
          body: [
            'Vomiting is coordinated in the brainstem, which receives signals from the gut, from a zone that samples the blood for toxins and drugs, from the balance organs and from higher centers ([[phys.vomiting-reflex|vomiting reflex]]). Each input uses different chemical messengers, so [[drug.antiemetics|antiemetics]] are chosen by cause.',
            'Serotonin blockers such as [[ondansetron|ondansetron]]: for gut causes, chemotherapy and after surgery. Main cautions: constipation and lengthening of the QT interval on the ECG.',
            'Dopamine blockers such as metoclopramide and prochlorperazine: for drug and metabolic causes. They can cause sudden muscle spasms of the face and neck and restlessness, more often in young adults. Metoclopramide also speeds stomach emptying, so it is avoided in bowel obstruction.',
            'Antihistamines: for motion sickness and inner ear causes. They sedate.',
            'An antiemetic treats a symptom. Persistent [[find.nausea-and-vomiting|vomiting]] needs a cause: obstruction, raised pressure in the skull, pregnancy, ketoacidosis, a heart attack.',
          ],
        },
        {
          title: 'Laxatives',
          body: [
            '[[drug.laxatives|Laxatives]] come in four working types.',
            'Bulk-forming fiber holds water in the stool. It needs a good fluid intake and takes days.',
            'Osmotic laxatives (polyethylene glycol, [[drug.lactulose|lactulose]]) draw water into the bowel.',
            'Stimulants (senna, bisacodyl) make the bowel wall contract. Softeners help stool mix with water.',
            'Opioids slow the gut for as long as they are taken. Start a stimulant, with or without an osmotic laxative, when a regular opioid starts; fiber alone does not help and can worsen it.',
          ],
        },
        {
          title: 'When not to treat the symptom',
          body: [
            'Do not give laxatives to a patient who may have [[cond.bowel-obstruction|bowel obstruction]]: vomiting, a swollen abdomen, cramping pain, no gas passed.',
            'New [[find.constipation|constipation]] in an older adult, blood in the stool, weight loss or [[cond.iron-deficiency-anemia|iron deficiency anemia]] needs investigation for [[cond.colorectal-cancer|colorectal cancer]], not just a laxative.',
            'Acid suppression can relieve the symptoms of a stomach cancer for a time. Difficulty swallowing, weight loss, bleeding or persistent vomiting call for [[proc.upper-endoscopy|endoscopy]].',
            'Doses and choices for individual patients come from the drug label and local protocol.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.acid-antiemetics-laxatives`, 1, 'Digestive drugs', 'recall', 1,
          'Why are proton pump inhibitors stronger acid reducers than H2-receptor antagonists?',
          [
            'They neutralize acid already in the stomach',
            'They block the acid pump, the final step, so every stimulus to acid secretion is affected',
            'They block histamine more completely',
            'They coat the stomach lining',
          ],
          1,
          'Histamine, gastrin and nerve signals all act through the proton pump. Blocking the pump reduces acid whatever the stimulus; blocking histamine receptors leaves the other signals active.',
          ['drug.proton-pump-inhibitors', 'drug.h2-receptor-antagonists', 'phys.gastric-secretion'], [GERD, OPENSTAX]),
        check(`${DIAG}.acid-antiemetics-laxatives`, 2, 'Digestive drugs', 'safety', 2,
          'A 19-year-old given metoclopramide for vomiting develops a painful twisting of the neck and upward deviation of the eyes. What is this?',
          [
            'An acute muscle reaction (dystonia) to a dopamine-blocking drug',
            'A seizure caused by dehydration',
            'Meningitis',
            'An expected effect that means the drug is working',
          ],
          0,
          'Dopamine blockers can cause acute dystonia, especially in young adults. It is frightening but treatable; the drug is stopped and noted as a reaction.',
          ['drug.antiemetics', 'phys.vomiting-reflex'], [OPENSTAX]),
        check(`${DIAG}.acid-antiemetics-laxatives`, 3, 'Digestive drugs', 'decision', 2,
          'A patient starting a regular opioid for cancer pain asks about preventing constipation. Which plan fits best?',
          [
            'Wait until constipation develops, then act',
            'Fiber supplement alone',
            'Stop drinking in the evening',
            'A stimulant laxative from the start, adding an osmotic laxative if needed',
          ],
          3,
          'Opioid constipation is predictable and does not wear off, so prevention starts with the opioid. Fiber alone adds bulk to a slow bowel and can make things worse.',
          ['drug.laxatives', 'find.constipation', 'phys.gi-motility'], [OPENSTAX]),
      ],
      summary: [
        'Proton pump inhibitors block the final step of acid secretion; H2-receptor antagonists block one signal.',
        'Choose an antiemetic by the cause of the vomiting, and keep looking for that cause.',
        'Prevent opioid constipation with a stimulant laxative; never give laxatives in suspected obstruction.',
      ],
    },

    // 5 ─ nutrition support
    {
      id: `${DIAG}.nutrition-support`,
      title: 'Enteral and parenteral nutrition',
      objectives: [
        'Explain why feeding through the gut is preferred when the gut works.',
        'List the main risks of tube feeding and of feeding by vein.',
        'Explain refeeding syndrome and how it is prevented.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Who needs support',
          body: [
            'A person who cannot eat enough for more than a few days loses muscle, heals slowly and resists infection poorly ([[phys.nutrition-and-energy-balance|nutrition and energy balance]]). The need is assessed from weight change, intake and illness, not from appearance: a person with obesity can be malnourished.',
            'The first steps are simple: help with meals, food the patient can manage, and oral supplements. Tubes and lines come when these are not enough or not safe.',
          ],
        },
        {
          title: 'Through the gut',
          body: [
            '[[proc.enteral-nutrition|Enteral feeding]] delivers liquid feed into the stomach or small intestine. If the gut works, use it: it is cheaper and safer than feeding by vein, and food in the gut helps keep its lining and defenses intact.',
            'Routes: a fine [[proc.nasogastric-tube|nasogastric tube]] for weeks; a tube passed beyond the stomach when the stomach empties poorly; a tube placed through the abdominal wall into the stomach (gastrostomy) for longer needs.',
            'Risks: feed entering the lungs ([[cond.aspiration|aspiration]]), reduced by confirming tube position and raising the head of the bed; diarrhea; a blocked or displaced tube; and skin problems around a gastrostomy.',
            'A gastrostomy tube that falls out needs prompt attention: the track can close within hours, and a new track that is replaced blindly can let feed into the abdominal cavity.',
          ],
        },
        {
          title: 'Through a vein',
          body: [
            '[[proc.parenteral-nutrition|Parenteral nutrition]] gives glucose, amino acids, fat, electrolytes, vitamins and trace elements directly into the blood. It is for a gut that cannot be used or cannot absorb enough: prolonged obstruction or ileus, very short bowel, some leaks between bowel and skin.',
            'The solution is concentrated and irritates small veins, so it usually runs through a central line ([[proc.central-line-care|central line care]]).',
            'Risks: infection of the line reaching the blood, high blood glucose ([[find.hyperglycemia|hyperglycemia]]), electrolyte disturbance, and liver test abnormalities with long use.',
            'It is prescribed and adjusted by a specialist team using regular blood tests, and the line used for it is handled with strict sterile technique.',
          ],
        },
        {
          title: 'Refeeding syndrome',
          body: [
            'During starvation the body runs on fat and has little insulin. Stores of phosphate, potassium and magnesium inside cells run down, though blood levels can look normal.',
            'When feeding restarts, by any route, insulin rises and drives glucose into cells together with phosphate, potassium and magnesium. Blood levels can fall sharply within days ([[cond.hypophosphatemia|low phosphate]], [[cond.hypokalemia|low potassium]], [[cond.hypomagnesemia|low magnesium]]).',
            'The results can be heart rhythm problems, muscle weakness including the breathing muscles, fluid retention and confusion. Thiamine (vitamin B1) is used up as well.',
            'People at risk: very little intake for many days, marked weight loss, alcohol dependence, eating disorders, cancer.',
            'Prevention: identify the risk, give thiamine, start feed at a reduced rate and build up, and check and replace electrolytes daily at first, per local protocol.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.nutrition-support`, 1, 'Nutrition support', 'decision', 1,
          'A patient cannot swallow safely after a stroke. The stomach and bowel work normally. Which route of feeding is preferred?',
          [
            'Parenteral nutrition through a central line',
            'No feeding for two weeks',
            'Enteral feeding through a tube',
            'Intravenous glucose solution alone',
          ],
          2,
          'When the gut works it is used: enteral feeding avoids line infections and metabolic complications and supports the gut lining. Glucose solution alone does not provide nutrition.',
          ['proc.enteral-nutrition', 'proc.parenteral-nutrition', 'proc.nasogastric-tube'], [OPENSTAX]),
        check(`${DIAG}.nutrition-support`, 2, 'Nutrition support', 'interpretation', 3,
          'A man with alcohol dependence who has eaten almost nothing for two weeks is started on full-rate tube feeding. Two days later he is weak and has an irregular pulse. Which blood result best fits refeeding syndrome?',
          [
            'High phosphate, high potassium and high magnesium',
            'Low phosphate, low potassium and low magnesium',
            'High sodium only',
            'Low glucose with normal electrolytes',
          ],
          1,
          'The insulin surge on refeeding moves phosphate, potassium and magnesium into depleted cells, so blood levels fall. Prevention is a slow start with thiamine and electrolyte checks.',
          ['cond.hypophosphatemia', 'cond.hypokalemia', 'cond.hypomagnesemia', 'proc.enteral-nutrition'], [OPENSTAX]),
        check(`${DIAG}.nutrition-support`, 3, 'Nutrition support', 'safety', 2,
          'A patient on parenteral nutrition through a central line develops a temperature of 38.9 °C and shaking chills. What must be considered first?',
          [
            'An infection of the line that has reached the blood',
            'A reaction to too much protein',
            'Refeeding syndrome',
            'A normal response to feeding',
          ],
          0,
          'Nutrient solutions support bacterial and fungal growth, and line infection is a leading risk of parenteral nutrition. Fever in such a patient needs blood cultures and urgent review.',
          ['proc.parenteral-nutrition', 'proc.central-line-care', 'lab.blood-culture', 'cond.sepsis'], [SSC]),
      ],
      summary: [
        'If the gut works, feed through it; feeding by vein is for a gut that cannot be used.',
        'Tube feeding risks aspiration and tube misplacement; parenteral nutrition risks line infection and high glucose.',
        'After starvation, restart feeding slowly with thiamine and daily phosphate, potassium and magnesium checks.',
      ],
    },

    // 6 ─ surgery and stomas
    {
      id: `${DIAG}.surgery-and-stomas`,
      title: 'Abdominal surgery and stoma care in outline',
      objectives: [
        'Compare keyhole and open abdominal surgery.',
        'Recognize the main complications in the days after an abdominal operation.',
        'Distinguish a colostomy from an ileostomy and recognize an unhealthy stoma.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Two ways in',
          body: [
            'Laparoscopy (keyhole surgery) uses a camera and instruments through small cuts, with the abdomen inflated with carbon dioxide. Laparotomy is one larger cut that opens the abdomen. See [[proc.laparotomy|laparoscopy and laparotomy]].',
            'Keyhole surgery generally means less pain, fewer wound problems and a faster return to activity. Open surgery is used when speed, access or safety demands it: major bleeding, widespread peritonitis, dense scarring.',
            'A keyhole operation may be converted to open during the procedure. This is a safety decision, not a failure.',
            'Common operations: removing the appendix or the gallbladder ([[proc.cholecystectomy|cholecystectomy]]), repairing hernias, and removing a length of bowel and joining the ends. The join is called an anastomosis.',
          ],
        },
        {
          title: 'The days after',
          body: [
            'The bowel is slow after handling and opioids: some days of [[cond.paralytic-ileus|ileus]] are expected after open surgery. Vomiting and distension that persist or return raise the question of obstruction or a deeper problem.',
            'A leak from a bowel join typically shows within the first week or two: fever, a fast pulse, worsening pain, sometimes only a patient who "is not progressing". A fast pulse without explanation after bowel surgery deserves a senior review.',
            'Other problems: bleeding, wound infection ([[find.wound-infection-signs|signs]]), collapse of parts of the lung from shallow breathing ([[cond.atelectasis|atelectasis]]), and clots in the leg veins ([[cond.deep-vein-thrombosis|deep vein thrombosis]], [[proc.vte-prophylaxis|prevention]]).',
            'Modern recovery programs share a few ideas: good pain control that spares opioids, getting out of bed early, drinking and eating early, and removing tubes and drains as soon as they are not needed.',
          ],
        },
        {
          title: 'What a stoma is',
          body: [
            'A stoma is an opening made by bringing bowel through the abdominal wall to the skin, so stool leaves into a bag. It may be temporary, to protect a join downstream, or permanent. See [[proc.ostomy-care|ostomy care]].',
            'A colostomy is made from the colon ([[anat.large-intestine|large intestine]]), usually on the left side. It lies nearly flush with the skin and passes formed stool.',
            'An ileostomy is made from the end of the [[anat.small-intestine|small intestine]], usually on the right. It is formed as a short spout so that the liquid, enzyme-rich output falls into the bag and not onto the skin.',
            'The colon normally absorbs water and salt. An ileostomy bypasses it, so output is liquid and high in sodium; a high output causes dehydration, low sodium and [[cond.acute-kidney-injury|kidney injury]] ([[phys.intestinal-fluid-transport|fluid transport]]).',
          ],
        },
        {
          title: 'Looking at a stoma',
          body: [
            'A healthy stoma is pink to red and moist, like the inside of the cheek. It has no pain nerves and bleeds a little when cleaned.',
            'A dusky, purple or black stoma is losing its blood supply. This is urgent, especially in the first days.',
            'Other problems: the stoma sinking below the skin, bowel protruding further out, a hernia beside it, and narrowing of the opening.',
            'Skin damage around the stoma almost always comes from output touching the skin. The opening of the appliance should fit closely around the stoma.',
            'Record output volume. A sudden stop with pain and distension suggests a blockage; a sharp rise needs fluid and electrolyte review.',
            'A stoma changes body image, work, intimacy and diet. Specialist stoma nurses teach self-care and support the adjustment.',
          ],
        },
      ],
      checks: [
        check(`${DIAG}.surgery-and-stomas`, 1, 'Surgery and stomas', 'safety', 2,
          'On the first day after surgery a nurse sees that a new stoma has turned dark purple. What does this suggest?',
          [
            'Normal bruising that needs no action',
            'A reaction to the adhesive of the bag',
            'The stoma is starting to work',
            'The stoma is losing its blood supply and needs urgent surgical review',
          ],
          3,
          'A healthy stoma is pink-red and moist. Dusky, purple or black color means poor blood flow, which can progress to death of the bowel end.',
          ['proc.ostomy-care', 'anat.mesenteric-circulation'], [OPENSTAX]),
        check(`${DIAG}.surgery-and-stomas`, 2, 'Surgery and stomas', 'interpretation', 2,
          'A patient with a new ileostomy has had a very high liquid output for three days and now feels dizzy on standing. Which complication is most likely?',
          [
            'Dehydration with sodium loss',
            'Fluid overload',
            'Constipation',
            'An allergic reaction',
          ],
          0,
          'An ileostomy bypasses the colon, which normally reabsorbs water and salt. High output therefore causes dehydration, sodium depletion and a risk of kidney injury.',
          ['proc.ostomy-care', 'phys.intestinal-fluid-transport', 'cond.acute-kidney-injury', 'find.hypovolemia'], [OPENSTAX]),
        check(`${DIAG}.surgery-and-stomas`, 3, 'Surgery and stomas', 'decision', 3,
          'Five days after removal of part of the colon with a join, a patient has a pulse of 115/min, a temperature of 38.3 °C and increasing abdominal pain. What is the most important concern?',
          [
            'Expected discomfort after surgery',
            'A leak from the bowel join, which needs urgent senior review',
            'Constipation from opioids',
            'Anxiety about going home',
          ],
          1,
          'Fever, tachycardia and worsening pain several days after a bowel join suggest an anastomotic leak with peritonitis. Early recognition changes the outcome.',
          ['proc.laparotomy', 'cond.gi-perforation', 'cond.sepsis'], [OPENSTAX]),
      ],
      summary: [
        'Keyhole surgery speeds recovery; open surgery is chosen when access or safety requires it.',
        'After bowel surgery, unexplained tachycardia, fever or worsening pain suggests a leak until excluded.',
        'A healthy stoma is pink-red and moist; a dark stoma is an emergency, and a high-output ileostomy causes dehydration and sodium loss.',
      ],
    },
  ],
};

// ─── Course 6: The gut, the liver and the rest of the body ──────────────────
const INTEGRATION: ModuleCourse = {
  id: INTEG,
  system: 'digestive',
  title: 'The gut, the liver and the rest of the body',
  summary:
    'How disease of the gut and liver reaches the blood, the brain, the kidneys and metabolism, and how disease elsewhere can present as abdominal pain. Each lesson follows one chain of cause and effect across systems.',
  audience:
    'Learners who have taken the digestive foundations course and want to connect it with the renal, nervous, endocrine and blood modules. Useful for nurses, paramedics, students and physicians.',
  level: 'advanced',
  prerequisites: ['digestive.course.foundations', 'digestive.course.common-conditions'],
  sources: [OPENSTAX, TIETZ, ASCITES, HE, BAVENO, ALF, DKA],
  review: 'draft',
  lessons: [
    // 1 ─ fluid and electrolytes
    {
      id: `${INTEG}.fluid-and-electrolyte-loss`,
      title: 'Fluid and electrolyte loss from the gut',
      objectives: [
        'Describe how much fluid the gut handles each day and where it is reabsorbed.',
        'Predict the acid-base and potassium changes of vomiting and of diarrhea.',
        'Explain why oral rehydration solution contains both sodium and glucose.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'A large daily turnover',
          body: [
            'About 9 liters of fluid enter the gut each day: roughly 2 liters drunk and eaten, and the rest secreted as saliva, stomach juice, bile, pancreatic juice and intestinal fluid.',
            'Nearly all of it is reabsorbed, most in the small intestine and most of the remainder in the colon. Only about 100 to 200 mL leaves in the stool ([[phys.intestinal-fluid-transport|intestinal fluid transport]]).',
            'So the gut does not need to leak much to cause trouble: failing to reabsorb its own secretions is enough. The fluids lost are rich in electrolytes, and what is lost depends on the level of the gut.',
          ],
        },
        {
          title: 'Vomiting: losing acid',
          body: [
            'Stomach juice contains hydrochloric acid. Repeated [[find.nausea-and-vomiting|vomiting]], or drainage through a nasogastric tube, removes hydrogen and chloride ions.',
            'The blood becomes alkaline with a low chloride: [[find.metabolic-alkalosis|metabolic alkalosis]].',
            'Potassium falls too, but mostly through the kidneys. Volume loss raises the hormone aldosterone, which holds on to sodium and gives up potassium in exchange ([[phys.potassium-balance|potassium balance]], [[cond.hypokalemia|hypokalemia]]).',
            'The kidney cannot correct the alkalosis while the body is short of volume and chloride. Replacing salt solution and potassium lets it do so.',
          ],
        },
        {
          title: 'Diarrhea: losing bicarbonate',
          body: [
            'Fluid below the stomach is alkaline: pancreatic and intestinal secretions are rich in bicarbonate. [[find.diarrhea|Diarrhea]] and high stoma output lose bicarbonate, sodium and potassium.',
            'The result is a [[find.metabolic-acidosis|metabolic acidosis]] with a normal [[lab.anion-gap|anion gap]], because chloride rises as bicarbonate falls, together with low potassium.',
            'Severe watery diarrhea, as in cholera or [[cond.c-difficile-infection|C. difficile infection]], can cause shock within hours to days ([[cond.gastroenteritis|gastroenteritis]]).',
            'Low potassium and low magnesium irritate the heart: check them in anyone with heavy losses, especially before giving drugs that lengthen the QT interval ([[torsades-de-pointes|torsades de pointes]]).',
          ],
        },
        {
          title: 'Fluid lost inside the body',
          body: [
            'In [[cond.bowel-obstruction|bowel obstruction]], liters of secretions sit in distended bowel. In [[cond.acute-pancreatitis|pancreatitis]] and peritonitis, fluid leaks into inflamed tissue.',
            'This fluid is still inside the body, so weight does not fall, but it is lost to the circulation. The signs are those of [[find.hypovolemia|hypovolemia]]: fast pulse, low urine output, dizziness on standing, dry mouth ([[proc.volume-status-assessment|volume assessment]]).',
            'The kidneys are the first organ to show it: [[cond.prerenal-azotemia|prerenal azotemia]] can progress to [[cond.acute-kidney-injury|acute kidney injury]].',
          ],
        },
        {
          title: 'Replacing it',
          body: [
            'Glucose and sodium are carried into intestinal cells together by one transporter, and water follows. This coupled transport keeps working in most diarrheal illness.',
            '[[drug.oral-rehydration-solution|Oral rehydration solution]] uses it: a measured mix of sodium and glucose in water is absorbed even while diarrhea continues. Plain water, or drinks very high in sugar, do this poorly.',
            'Intravenous fluid is for shock, for persistent vomiting, for obstruction and for patients too drowsy to drink ([[proc.intravenous-fluid-therapy|fluid therapy]]). Potassium is replaced once urine output is established.',
          ],
        },
      ],
      activity: {
        id: 'tool.fluid-sodium-lab',
        prompt:
          'Model a loss of salt-rich fluid and then replace it first with water alone and then with a salt solution. Compare what happens to the sodium concentration and to the volume outside the cells.',
      },
      checks: [
        check(`${INTEG}.fluid-and-electrolyte-loss`, 1, 'Fluids and electrolytes', 'interpretation', 2,
          'A patient with a blocked stomach outlet has vomited for four days. Which blood gas and electrolyte pattern is expected?',
          [
            'Metabolic acidosis with high potassium',
            'Respiratory alkalosis with normal electrolytes',
            'Metabolic alkalosis with low chloride and low potassium',
            'Metabolic acidosis with a high anion gap',
          ],
          2,
          'Vomiting removes hydrochloric acid, giving a low-chloride metabolic alkalosis. Volume loss raises aldosterone, and potassium is lost in the urine.',
          ['find.metabolic-alkalosis', 'cond.hypokalemia', 'find.nausea-and-vomiting', 'lab.chloride'], [OPENSTAX, TIETZ]),
        check(`${INTEG}.fluid-and-electrolyte-loss`, 2, 'Fluids and electrolytes', 'interpretation', 2,
          'A patient with three days of profuse watery diarrhea has a bicarbonate of 14 mmol/L, a raised chloride and a normal anion gap. What explains the acidosis?',
          [
            'Loss of bicarbonate-rich fluid in the stool',
            'Lactic acid from shock',
            'Ketones from starvation',
            'Retention of carbon dioxide',
          ],
          0,
          'Intestinal and pancreatic secretions are rich in bicarbonate. Losing them gives an acidosis in which chloride rises, so the anion gap stays normal; lactic acid and ketones would widen the gap.',
          ['find.metabolic-acidosis', 'lab.anion-gap', 'find.diarrhea', 'lab.bicarbonate'], [TIETZ]),
        check(`${INTEG}.fluid-and-electrolyte-loss`, 3, 'Fluids and electrolytes', 'recall', 1,
          'Why does oral rehydration solution contain glucose as well as salt?',
          [
            'To make it taste better',
            'To provide enough calories to replace meals',
            'To kill the bacteria causing diarrhea',
            'Sodium and glucose are absorbed together by a shared transporter, and water follows them',
          ],
          3,
          'The sodium-glucose transporter of the small intestine keeps working during most diarrheal illness, so the right mix pulls water into the body. The glucose content is too low to be a meaningful source of energy.',
          ['drug.oral-rehydration-solution', 'phys.intestinal-fluid-transport', 'cond.gastroenteritis'], [OPENSTAX]),
      ],
      summary: [
        'The gut handles about 9 liters a day and reabsorbs nearly all of it.',
        'Vomiting loses acid: metabolic alkalosis, low chloride, low potassium. Diarrhea loses bicarbonate: normal anion gap acidosis, low potassium.',
        'Fluid trapped in bowel or inflamed tissue is lost to the circulation; oral rehydration works through sodium-glucose transport.',
      ],
    },

    // 2 ─ liver and clotting
    {
      id: `${INTEG}.liver-and-clotting`,
      title: 'The liver and clotting',
      objectives: [
        'Explain why the INR is a test of the liver\'s synthetic function.',
        'Distinguish vitamin K deficiency from liver failure as a cause of a raised INR.',
        'Explain why a raised INR in cirrhosis does not mean the patient is protected from clots or certain to bleed.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The factory',
          body: [
            'The liver makes most of the proteins of the [[phys.coagulation-cascade|clotting cascade]] ([[anat.coagulation-factors|coagulation factors]]), as well as fibrinogen. See [[phys.liver-metabolism|liver synthetic functions]].',
            'It also makes the natural brakes on clotting, such as protein C, protein S and antithrombin ([[phys.natural-anticoagulants|natural anticoagulants]]).',
            'Some clotting factors last only hours in the blood. When liver cells stop producing, the [[lab.pt-inr|prothrombin time and INR]] lengthen within a day. [[lab.albumin|Albumin]], another liver product, lasts about three weeks, so it falls slowly.',
            'The INR is therefore a fast gauge of what the liver can make right now, and it is part of the definition of [[cond.acute-liver-failure|acute liver failure]].',
          ],
        },
        {
          title: 'Vitamin K',
          body: [
            'Four clotting factors (II, VII, IX and X) need vitamin K to become active. Vitamin K dissolves in fat, and absorbing fat needs bile ([[phys.bile-and-enterohepatic-circulation|bile]]).',
            'When bile does not reach the gut, as with a blocked bile duct, vitamin K is poorly absorbed and the INR rises although the liver cells are healthy. Poor diet and long antibiotic courses add to this.',
            'The test of the difference: giving [[drug.vitamin-k|vitamin K]] by injection corrects the INR within about a day in deficiency. In liver failure it does little, because the cells cannot make the factors.',
            '[[warfarin|Warfarin]] works by blocking the recycling of vitamin K, which is why the same test monitors it.',
          ],
        },
        {
          title: 'A fragile balance in cirrhosis',
          body: [
            'In [[cond.cirrhosis|cirrhosis]] the clotting factors fall, but so do the brakes. The INR measures only the first.',
            'Platelets are often low ([[find.thrombocytopenia|thrombocytopenia]]), mainly because an enlarged spleen holds them and the liver makes less of the hormone that stimulates their production.',
            'The net result is a balance that is reset, not simply shifted toward bleeding, and it tips easily either way. Patients with cirrhosis and a raised INR still develop clots, in the portal vein and in the legs ([[cond.deep-vein-thrombosis|deep vein thrombosis]]).',
            'Misconception: "a high INR means the blood is naturally thinned." It does not protect against clots, and it predicts bleeding poorly.',
          ],
        },
        {
          title: 'What this means in practice',
          body: [
            'The major bleeds of cirrhosis are driven by pressure, not by clotting tests: [[cond.variceal-bleeding|varices]] bleed because portal pressure is high.',
            'Giving plasma to "correct" an INR before a low-risk procedure such as [[proc.paracentesis|paracentesis]] adds volume, raises portal pressure and has not been shown to prevent bleeding; guidance advises against doing it routinely ([[drug.plasma-and-cryoprecipitate|plasma]]).',
            'In active major bleeding the approach differs: blood components are guided by the clinical picture, fibrinogen, platelet count and, where available, whole-blood clotting tests ([[lab.viscoelastic-testing|viscoelastic testing]]).',
            'A rising INR in a patient with liver disease is a warning about the liver first. Ask what has changed: infection, a new drug, alcohol, a blocked duct.',
          ],
        },
      ],
      activity: {
        id: 'tool.coagulation-cascade-lab',
        prompt:
          'Remove the vitamin K-dependent factors in the cascade and see which screening test lengthens first. Then consider why the test cannot show a loss of the natural anticoagulants.',
      },
      checks: [
        check(`${INTEG}.liver-and-clotting`, 1, 'Liver and clotting', 'interpretation', 3,
          'A patient with a stone blocking the bile duct for three weeks has an INR of 2.0. After vitamin K by injection, the INR next day is 1.1. What does this show?',
          [
            'The liver cells have failed',
            'The laboratory made an error',
            'The raised INR was due to poor vitamin K absorption, not to failure of the liver cells',
            'The patient was taking warfarin secretly',
          ],
          2,
          'Without bile in the gut, fat-soluble vitamin K is not absorbed. Prompt correction with injected vitamin K shows the liver can make the factors once it has the vitamin; in liver failure the INR would stay high.',
          ['lab.pt-inr', 'drug.vitamin-k', 'phys.bile-and-enterohepatic-circulation', 'cond.gallstones'], [TIETZ]),
        check(`${INTEG}.liver-and-clotting`, 2, 'Liver and clotting', 'recall', 2,
          'Why does the INR change faster than albumin when the liver suddenly fails?',
          [
            'Albumin is made in the kidneys',
            'Some clotting factors last only hours in the blood, while albumin lasts about three weeks',
            'The INR is measured more accurately',
            'Albumin is not affected by liver disease',
          ],
          1,
          'A test reflects new production only as fast as the old protein disappears. Short-lived clotting factors show a production failure within a day; albumin takes weeks to fall.',
          ['lab.pt-inr', 'lab.albumin', 'phys.liver-metabolism'], [TIETZ]),
        check(`${INTEG}.liver-and-clotting`, 3, 'Liver and clotting', 'safety', 3,
          'A patient with cirrhosis and an INR of 1.8 is immobile in hospital and develops a swollen, painful calf. A colleague says a clot is impossible because the blood is "already thin". What is correct?',
          [
            'A deep vein thrombosis is possible and should be investigated; the INR does not measure the loss of natural anticoagulants',
            'The colleague is right; no test is needed',
            'The swelling must be caused by low albumin alone',
            'Plasma should be given to lower the INR',
          ],
          0,
          'Cirrhosis lowers both clotting factors and natural anticoagulants. The INR reflects only the factors, so it overstates bleeding tendency and gives no protection from thrombosis.',
          ['cond.cirrhosis', 'cond.deep-vein-thrombosis', 'phys.natural-anticoagulants', 'lab.pt-inr'], [ASCITES, BAVENO]),
      ],
      summary: [
        'The INR tracks short-lived clotting factors made by the liver, so it shows synthetic failure early.',
        'A raised INR that corrects with vitamin K means deficiency, often from blocked bile flow; one that does not means failing liver cells.',
        'In cirrhosis, clotting and its brakes fall together: the INR predicts bleeding poorly and does not prevent clots.',
      ],
    },

    // 3 ─ liver and brain
    {
      id: `${INTEG}.liver-and-brain`,
      title: 'The liver and the brain: ammonia and encephalopathy',
      objectives: [
        'Trace ammonia from its sources to its removal by the liver.',
        'Explain how each common trigger of encephalopathy raises the ammonia load or the brain\'s sensitivity.',
        'Explain how lactulose works and why protein restriction is not advised.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Where ammonia comes from and goes',
          body: [
            'Ammonia is a waste product of protein. Much of it forms in the gut, where bacteria break down protein and urea and where intestinal cells use the amino acid glutamine.',
            'It travels in the portal vein straight to the liver ([[phys.portal-blood-flow|portal blood flow]]), which converts it to urea. Urea is harmless and leaves in the urine ([[phys.liver-metabolism|liver metabolism]]).',
            'In [[cond.cirrhosis|cirrhosis]] two things fail together: fewer working liver cells, and detour veins that carry portal blood around the liver ([[cond.portal-hypertension|portal hypertension]]). Ammonia reaches the general circulation and the brain.',
            'Muscle is the backup: it takes up ammonia and stores it as glutamine. Patients who have lost muscle have less reserve.',
          ],
        },
        {
          title: 'What it does to the brain',
          body: [
            'Support cells of the brain called astrocytes clear ammonia by turning it into glutamine. Glutamine draws water in, the cells swell and signaling between nerve cells is disturbed.',
            'In cirrhosis the change is slow and the brain partly adapts: the result is [[cond.hepatic-encephalopathy|hepatic encephalopathy]], from poor concentration to coma ([[phys.consciousness-and-arousal|consciousness and arousal]]).',
            'In [[cond.acute-liver-failure|acute liver failure]] ammonia rises fast, there is no time to adapt, and the brain can swell dangerously ([[phys.intracranial-pressure|intracranial pressure]]).',
            'Ammonia is not the whole story. Inflammation and infection make the brain more sensitive to it, one reason the [[lab.ammonia|blood level]] matches the symptoms poorly.',
          ],
        },
        {
          title: 'Why the triggers work',
          body: [
            'Bleeding into the gut: blood is protein. A [[cond.upper-gi-bleeding|gut bleed]] delivers a large protein load to the bacteria.',
            'Constipation: more time for bacteria to produce ammonia and for the bowel to absorb it.',
            'Low potassium and dehydration, often from diuretics or vomiting: the kidneys make more ammonia when potassium is low ([[cond.hypokalemia|hypokalemia]]).',
            'Infection: adds inflammation. Look for [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]], urine and chest infections.',
            'Sedatives and opioids act directly on a brain that is already sensitive. A [[proc.tips|TIPS]] adds a large new detour around the liver.',
          ],
        },
        {
          title: 'How treatment follows',
          body: [
            '[[drug.lactulose|Lactulose]] reaches the colon unabsorbed. Bacteria ferment it to acids; in acid conditions ammonia picks up a hydrogen ion and becomes ammonium, which is charged and cannot cross back into the blood. It also speeds transit.',
            'Rifaximin, an antibiotic that stays in the gut, reduces the ammonia-producing bacteria and is added to prevent recurrence.',
            'Do not restrict protein. Older practice did, but it leads to muscle loss and removes the backup route for ammonia. Guidance advises a normal to high protein intake spread through the day, with a late-evening snack.',
            'Correct potassium, treat infection, stop sedatives and treat any bleed: removing the trigger is the main treatment.',
            'Confusion in liver disease has other causes: low glucose, bleeding inside the skull after a fall, alcohol withdrawal and thiamine deficiency ([[find.delirium|delirium]]). Check a glucose every time.',
          ],
        },
      ],
      checks: [
        check(`${INTEG}.liver-and-brain`, 1, 'Hepatic encephalopathy', 'recall', 2,
          'How does lactulose lower the amount of ammonia reaching the blood?',
          [
            'It binds ammonia in the blood',
            'It makes the liver convert more ammonia to urea',
            'It blocks ammonia receptors in the brain',
            'Bacteria ferment it to acids, which convert ammonia to ammonium that stays in the bowel, and it speeds transit',
          ],
          3,
          'Lactulose acts inside the colon: acidification traps ammonia as charged ammonium, and faster transit leaves less time for production and absorption.',
          ['drug.lactulose', 'cond.hepatic-encephalopathy', 'lab.ammonia'], [HE]),
        check(`${INTEG}.liver-and-brain`, 2, 'Hepatic encephalopathy', 'interpretation', 2,
          'A patient with cirrhosis becomes confused two days after an upper gastrointestinal bleed. Why is a gut bleed a trigger for encephalopathy?',
          [
            'Blood in the gut is a large protein load that bacteria convert to ammonia',
            'Blood loss lowers the ammonia level',
            'Iron from the blood is toxic to the brain',
            'Endoscopy damages the liver',
          ],
          0,
          'Blood is rich in protein, and gut bacteria break it down to ammonia that the diseased, bypassed liver cannot clear. Sedation for endoscopy and infection can add to the effect.',
          ['cond.hepatic-encephalopathy', 'cond.upper-gi-bleeding', 'cond.variceal-bleeding'], [HE]),
        check(`${INTEG}.liver-and-brain`, 3, 'Hepatic encephalopathy', 'decision', 2,
          'A relative asks whether a patient with recurrent hepatic encephalopathy should stop eating protein. What is the best answer?',
          [
            'Yes, all protein should be avoided permanently',
            'No: protein restriction causes muscle loss, and muscle helps remove ammonia; adequate protein is advised',
            'Yes, but only animal protein matters',
            'Protein makes no difference either way, so it does not matter',
          ],
          1,
          'Muscle takes up ammonia, so losing muscle removes a safety route and worsens outcomes. Practice guidance advises against long-term protein restriction.',
          ['cond.hepatic-encephalopathy', 'phys.nutrition-and-energy-balance', 'cond.cirrhosis'], [HE]),
      ],
      summary: [
        'Ammonia from the gut is normally cleared by the liver; in cirrhosis it bypasses and outlasts the liver and reaches the brain.',
        'Triggers raise the ammonia load (bleeding, constipation, low potassium) or the brain\'s sensitivity (infection, sedatives).',
        'Lactulose traps ammonia in the bowel; protein is not restricted, because muscle is the backup route.',
      ],
    },

    // 4 ─ liver and kidney
    {
      id: `${INTEG}.liver-and-kidney`,
      title: 'The liver and the kidney',
      objectives: [
        'Explain how cirrhosis makes the kidneys retain salt and water.',
        'Describe hepatorenal syndrome as a functional kidney failure and list its triggers.',
        'Name the drugs and events that put the kidneys of a patient with cirrhosis at risk.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A full body with an empty circulation',
          body: [
            'In advanced [[cond.cirrhosis|cirrhosis]] with [[cond.portal-hypertension|portal hypertension]], the arteries of the gut widen. Blood pools there, and the pressure sensors of the circulation register too little volume.',
            'The body responds as it would to bleeding: the renin and aldosterone system, the sympathetic nerves and antidiuretic hormone all switch on ([[phys.sodium-balance|sodium balance]]).',
            'The kidneys hold on to sodium and water. The extra fluid does not stay in the vessels; it collects as [[find.ascites|ascites]] and leg swelling ([[find.edema|edema]]).',
            'The patient is overloaded with fluid in total, yet the arterial circulation is underfilled. This paradox explains most of what follows.',
            'Because water is retained more than sodium, the blood sodium concentration falls: dilutional [[cond.hyponatremia|hyponatremia]], a marker of advanced disease.',
          ],
        },
        {
          title: 'Hepatorenal syndrome',
          body: [
            'The same signals that retain salt also narrow the arteries of the kidney. If this becomes extreme, filtration falls sharply: [[cond.hepatorenal-syndrome|hepatorenal syndrome]].',
            'The kidneys themselves are structurally normal. The urine shows little protein or blood, and the same kidneys would work in a person with a healthy liver. It is a failure of blood supply, not of kidney tissue ([[phys.renal-autoregulation|renal autoregulation]]).',
            'It is a diagnosis made after excluding other causes of [[cond.acute-kidney-injury|acute kidney injury]]: true volume loss, damaging drugs, obstruction and intrinsic kidney disease.',
            'Triggers: infection, above all [[cond.spontaneous-bacterial-peritonitis|spontaneous bacterial peritonitis]]; a gut bleed; removal of a large volume of ascites without albumin; over-use of diuretics; vomiting or diarrhea.',
          ],
        },
        {
          title: 'Reading the creatinine',
          body: [
            '[[lab.creatinine|Creatinine]] comes from muscle. Patients with cirrhosis often have little muscle, so their creatinine is low to begin with.',
            'A value in the laboratory reference interval can therefore hide a large loss of kidney function, and estimated filtration rates overstate it ([[lab.egfr|eGFR]]).',
            'What matters is the change from the patient\'s own baseline. A rise that looks small deserves action.',
          ],
        },
        {
          title: 'Protecting the kidneys',
          body: [
            'Avoid [[drug.nsaids|NSAIDs]] in cirrhosis with ascites. These kidneys depend on prostaglandins to keep their arteries open, and NSAIDs remove them.',
            'Take care with diuretics, contrast dye, certain antibiotics and anything that lowers blood pressure.',
            'When creatinine rises: stop diuretics and harmful drugs, look for infection (including a diagnostic [[proc.paracentesis|paracentesis]]) and bleeding, and restore volume, typically with albumin, per local protocol.',
            'If hepatorenal syndrome is confirmed, specialists add a drug that narrows the gut arteries together with albumin, to move blood back toward the kidneys. Dialysis may be a bridge ([[proc.continuous-renal-replacement-therapy|renal replacement therapy]]).',
            'The lasting treatment is a new liver. Kidney function usually recovers after a liver transplant, which confirms that the kidneys were not the origin of the problem.',
          ],
        },
      ],
      checks: [
        check(`${INTEG}.liver-and-kidney`, 1, 'Liver and kidney', 'recall', 2,
          'Why do the kidneys retain sodium and water in advanced cirrhosis?',
          [
            'The kidneys are scarred by the same process as the liver',
            'The liver stops producing urine-forming hormones',
            'Widened gut arteries make the circulation seem underfilled, switching on salt- and water-retaining hormones',
            'Patients with cirrhosis eat too much salt',
          ],
          2,
          'Pooling of blood in the widened gut circulation lowers the effective arterial volume. The body responds with aldosterone, sympathetic activity and antidiuretic hormone, although total body fluid is already high.',
          ['cond.cirrhosis', 'find.ascites', 'phys.sodium-balance', 'cond.portal-hypertension'], [ASCITES]),
        check(`${INTEG}.liver-and-kidney`, 2, 'Liver and kidney', 'safety', 2,
          'A patient with cirrhosis and ascites has knee pain and asks for ibuprofen. Why is this a poor choice?',
          [
            'It is not absorbed in liver disease',
            'It causes hepatic encephalopathy directly',
            'It raises the blood sugar',
            'NSAIDs block the prostaglandins that keep kidney blood flow going and can cause kidney failure; they also raise bleeding risk',
          ],
          3,
          'In cirrhosis with ascites the kidneys are under strong vasoconstricting signals and rely on prostaglandins to stay perfused. NSAIDs can precipitate acute kidney injury and also promote gut bleeding.',
          ['drug.nsaids', 'cond.hepatorenal-syndrome', 'cond.acute-kidney-injury'], [ASCITES]),
        check(`${INTEG}.liver-and-kidney`, 3, 'Liver and kidney', 'interpretation', 3,
          'A thin patient with cirrhosis had a creatinine of 0.5 mg/dL last month. Today it is 1.0 mg/dL, still inside the laboratory reference interval. How should this be read?',
          [
            'Creatinine has doubled from baseline: this is acute kidney injury and needs action',
            'Normal; no action is needed',
            'The first result must have been an error',
            'It shows improved muscle mass',
          ],
          0,
          'Low muscle mass gives a low baseline creatinine, so a value in the reference interval can represent a major fall in filtration. Kidney injury is judged by the change from baseline.',
          ['lab.creatinine', 'cond.acute-kidney-injury', 'cond.hepatorenal-syndrome', 'lab.egfr'], [ASCITES, TIETZ]),
      ],
      summary: [
        'Cirrhosis underfills the arterial circulation, so the kidneys retain salt and water and their own arteries narrow.',
        'Hepatorenal syndrome is kidney failure with structurally normal kidneys, usually set off by infection, bleeding or fluid shifts.',
        'Judge creatinine against the patient\'s baseline, and keep NSAIDs away from patients with ascites.',
      ],
    },

    // 5 ─ non-abdominal causes
    {
      id: `${INTEG}.pain-that-is-not-abdominal`,
      title: 'Abdominal pain that is not abdominal',
      objectives: [
        'List the dangerous causes of abdominal pain that arise outside the digestive tract.',
        'Explain why organs in the chest and pelvis can cause pain felt in the abdomen.',
        'Name the simple tests that catch these causes early.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Why pain misleads',
          body: [
            'Pain from internal organs travels in nerves that enter the spinal cord at the same levels as nerves from the body wall. The brain cannot always tell the source and assigns the pain to the wrong place: referred pain ([[phys.pain-pathways|pain pathways]]).',
            'The lower surface of the heart and the base of the lungs sit on the diaphragm, directly above the stomach and liver. The pelvis and the back wall of the abdomen share nerve levels with the bowel.',
            'So a normal abdominal examination in a patient with significant [[find.abdominal-pain|abdominal pain]] is a finding, not a reassurance. It should widen the search.',
          ],
        },
        {
          title: 'From the chest',
          body: [
            'Heart attack, especially of the lower wall ([[inferior-stemi|inferior myocardial infarction]]): upper abdominal discomfort, nausea, vomiting and sweating, easily taken for indigestion. Older adults, women and people with diabetes more often present this way.',
            'Pneumonia of a lower lobe and [[pulmonary-embolism|pulmonary embolism]]: pain in the upper abdomen that is worse on breathing in, often with a fast breathing rate ([[cond.pneumonia|pneumonia]]).',
            'A tear in the wall of the aorta ([[aortic-dissection|aortic dissection]]) or a leaking swelling of the abdominal aorta (aneurysm): sudden severe pain in the abdomen, back or flank, sometimes with collapse. A leaking aneurysm in an older adult is often first mistaken for a [[cond.kidney-stones|kidney stone]].',
          ],
        },
        {
          title: 'From metabolism',
          body: [
            '[[cond.diabetic-ketoacidosis|Diabetic ketoacidosis]] commonly causes abdominal pain and vomiting, sometimes with a tender abdomen. Clues: thirst, passing much urine, deep fast breathing ([[find.kussmaul-breathing|Kussmaul breathing]]). The pain usually settles as the acidosis is treated; if it does not, look for an abdominal cause that triggered it.',
            '[[cond.adrenal-crisis|Adrenal crisis]]: abdominal pain and vomiting with low blood pressure out of proportion to the findings.',
            'A high blood calcium and some poisonings also cause abdominal pain.',
          ],
        },
        {
          title: 'From the pelvis, the urinary tract and the skin',
          body: [
            '[[cond.ectopic-pregnancy|Ectopic pregnancy]]: lower abdominal pain, sometimes with vaginal bleeding or shoulder-tip pain, in anyone who could be pregnant. A ruptured ectopic pregnancy causes fatal internal bleeding.',
            'Twisting of an ovary or a testis cuts off its blood supply ([[cond.ovarian-torsion|ovarian torsion]], [[cond.testicular-torsion|testicular torsion]]). A boy or young man may report only lower abdominal pain and vomiting; the examination must include the scrotum.',
            'Kidney stones and kidney infection ([[cond.pyelonephritis|pyelonephritis]]): pain in the flank that may travel to the groin ([[find.flank-pain|flank pain]]).',
            '[[cond.shingles|Shingles]]: burning pain in a band on one side of the trunk can come days before the rash.',
          ],
        },
        {
          title: 'A short safety net',
          body: [
            'An ECG for adults with upper abdominal pain, especially with risk factors for heart disease, sweating or breathlessness.',
            'A glucose, with ketones if it is high or the patient has diabetes ([[lab.glucose|glucose]], [[lab.ketones|ketones]]).',
            'A pregnancy test for everyone who could be pregnant ([[lab.hcg|hCG]]).',
            'A full set of observations including breathing rate and oxygen saturation, and an examination that goes beyond the abdomen: chest, groins, genitalia, back and skin.',
            'A patient over about 60 with sudden abdominal or back pain and low blood pressure has a vascular emergency until shown otherwise.',
          ],
        },
      ],
      activity: {
        id: 'tool.abdominal-pain-map',
        prompt:
          'Use the quiz mode and look for vignettes where the answer lies outside the abdomen. For each, name the one bedside test that would have caught it.',
      },
      checks: [
        check(`${INTEG}.pain-that-is-not-abdominal`, 1, 'Mimics of abdominal disease', 'decision', 2,
          'A 67-year-old with diabetes has one hour of epigastric discomfort, nausea and sweating. The abdomen is soft and not tender. Which test should be done first?',
          [
            'Abdominal ultrasound',
            '12-lead ECG',
            'Stool test for blood',
            'Upper endoscopy next week',
          ],
          1,
          'A heart attack of the lower wall can present as upper abdominal symptoms, particularly in older adults and people with diabetes. An ECG is fast and must not wait for abdominal tests.',
          ['inferior-stemi', 'find.abdominal-pain', 'tool.abdominal-pain-map'], [OPENSTAX]),
        check(`${INTEG}.pain-that-is-not-abdominal`, 2, 'Mimics of abdominal disease', 'interpretation', 2,
          'A 19-year-old with type 1 diabetes has vomiting, general abdominal pain and deep, fast breathing. Glucose is 468 mg/dL. What is the most likely cause of the abdominal pain?',
          [
            'Appendicitis, which needs an operation at once',
            'Constipation',
            'Diabetic ketoacidosis',
            'A peptic ulcer',
          ],
          2,
          'Abdominal pain and vomiting are common in diabetic ketoacidosis, and Kussmaul breathing signals the acidosis. If the pain persists after the acidosis improves, an abdominal trigger is sought.',
          ['cond.diabetic-ketoacidosis', 'find.kussmaul-breathing', 'lab.ketones'], [DKA]),
        check(`${INTEG}.pain-that-is-not-abdominal`, 3, 'Mimics of abdominal disease', 'safety', 1,
          'A 26-year-old woman has lower abdominal pain and feels faint. Which test must not be omitted?',
          [
            'Lipase',
            'Liver panel',
            'Stool culture',
            'Pregnancy test',
          ],
          3,
          'Ectopic pregnancy can rupture and bleed heavily, and the history does not exclude pregnancy reliably. A pregnancy test is required in everyone who could be pregnant.',
          ['cond.ectopic-pregnancy', 'lab.hcg', 'find.abdominal-pain'], [OPENSTAX]),
      ],
      summary: [
        'Chest, metabolic, pelvic, urinary and skin conditions can all present as abdominal pain.',
        'A soft abdomen with significant pain should widen the search, not end it.',
        'ECG, glucose, a pregnancy test and a full set of observations catch most dangerous mimics.',
      ],
    },

    // 6 ─ nutrition, glucose and critical illness
    {
      id: `${INTEG}.nutrition-glucose-critical-illness`,
      title: 'Nutrition, glucose and the critically ill patient',
      objectives: [
        'Explain how the liver keeps blood glucose steady between meals.',
        'Explain why critical illness raises glucose in most patients and lowers it in some.',
        'Describe the role of feeding and of stress ulcer prevention in intensive care.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'The liver as a glucose reserve',
          body: [
            'After a meal, [[phys.insulin-action|insulin]] moves glucose into cells and the liver stores it as glycogen. Between meals the liver releases glucose again, first from glycogen and then by building new glucose from amino acids and other molecules ([[phys.glucose-homeostasis|glucose homeostasis]], [[phys.liver-metabolism|liver metabolism]]).',
            'Liver glycogen lasts roughly a day of fasting. After that, glucose supply depends on new production in the liver, and fat becomes the main fuel ([[phys.ketogenesis|ketogenesis]]).',
            'Hormones from the gut prepare this response before glucose even rises in the blood ([[phys.gut-hormones|gut hormones]]).',
          ],
        },
        {
          title: 'When the reserve fails',
          body: [
            'A liver that cannot store or make glucose leaves the patient exposed to [[cond.hypoglycemia|hypoglycemia]]: in [[cond.acute-liver-failure|acute liver failure]], advanced cirrhosis, severe [[cond.sepsis|sepsis]] and prolonged starvation.',
            'Alcohol blocks the making of new glucose. A person who has been drinking heavily without eating can become hypoglycemic hours later.',
            'Low glucose causes confusion, sweating, seizures and coma, and it is easily mistaken for intoxication or encephalopathy. A fingertip glucose answers the question within a minute ([[proc.capillary-glucose-testing|capillary glucose]]).',
            'In a malnourished or alcohol-dependent patient, thiamine is given together with glucose, because glucose uses up the little thiamine left. Treatment of hypoglycemia is not delayed for it.',
          ],
        },
        {
          title: 'Stress hyperglycemia',
          body: [
            'Severe illness, injury and surgery release cortisol, epinephrine and glucagon. These make the liver pour out glucose and make muscle and fat resist insulin.',
            'Glucose therefore rises in many critically ill patients who do not have diabetes ([[find.hyperglycemia|hyperglycemia]]). Feed, glucose-containing drips and corticosteroids add to it.',
            'Marked hyperglycemia is associated with infection and worse outcomes, but driving glucose down to normal fasting values in intensive care caused dangerous hypoglycemia in trials. Current practice treats persistent high values with an [[proc.insulin-infusion|insulin infusion]] to a moderate target set by local protocol, with frequent checks.',
            'Insulin also moves potassium into cells, so potassium is watched closely.',
          ],
        },
        {
          title: 'Feeding the critically ill',
          body: [
            'Critical illness breaks down muscle for fuel and building blocks. Weeks of this leave weakness that outlasts the illness.',
            'Feeding through the gut is started early when the patient is stable enough, usually by tube ([[proc.enteral-nutrition|enteral nutrition]]). It is held or reduced in uncontrolled shock, when the gut is poorly supplied with blood.',
            '[[proc.parenteral-nutrition|Parenteral nutrition]] is for a gut that cannot be used; the best time to start it is debated.',
            'Patients who were starved before admission are at risk of refeeding syndrome ([[cond.hypophosphatemia|low phosphate]]) when feeding begins.',
            'The gut itself suffers in shock: its motility slows ([[cond.paralytic-ileus|ileus]]) and its blood supply falls ([[cond.mesenteric-ischemia|non-occlusive ischemia]]).',
          ],
        },
        {
          title: 'Stress ulcers',
          body: [
            'In critical illness, poor blood flow weakens the lining of the stomach, and shallow ulcers can form and bleed.',
            'The patients most at risk are those on a breathing machine for more than about two days and those with impaired clotting.',
            'For these patients acid-suppressing drugs are given as prevention ([[drug.proton-pump-inhibitors|proton pump inhibitors]], [[drug.h2-receptor-antagonists|H2-receptor antagonists]]). They are not needed for every hospital patient and should be stopped when the risk has passed.',
          ],
        },
      ],
      activity: {
        id: 'tool.glucose-insulin-lab',
        prompt:
          'Raise the stress hormones in the model and watch glucose and insulin. Then add insulin and note how quickly glucose can fall, and what this implies for how often it must be checked.',
      },
      checks: [
        check(`${INTEG}.nutrition-glucose-critical-illness`, 1, 'Glucose and nutrition', 'safety', 2,
          'A man who drank heavily for two days without eating is brought in confused and sweaty. What is the most important immediate test?',
          [
            'Capillary glucose',
            'Blood alcohol level',
            'Liver panel',
            'Ammonia',
          ],
          0,
          'Alcohol blocks the making of new glucose, and without food the liver stores are empty, so hypoglycemia is likely and immediately treatable. Assuming intoxication is the classic error.',
          ['cond.hypoglycemia', 'proc.capillary-glucose-testing', 'phys.glucose-homeostasis', 'cond.alcohol-related-liver-disease'], [OPENSTAX]),
        check(`${INTEG}.nutrition-glucose-critical-illness`, 2, 'Glucose and nutrition', 'recall', 2,
          'A patient without diabetes has a glucose of 232 mg/dL on the second day of septic shock. What is the main mechanism?',
          [
            'The pancreas has been destroyed by infection',
            'Undiagnosed type 1 diabetes in every such case',
            'Stress hormones increase glucose release from the liver and cause insulin resistance',
            'The laboratory sample was taken after a meal',
          ],
          2,
          'Cortisol, epinephrine and glucagon raise liver glucose output and blunt the action of insulin. This stress hyperglycemia is common in critical illness and usually resolves with recovery.',
          ['find.hyperglycemia', 'phys.glucose-homeostasis', 'cond.septic-shock', 'phys.insulin-action'], [OPENSTAX]),
        check(`${INTEG}.nutrition-glucose-critical-illness`, 3, 'Glucose and nutrition', 'decision', 2,
          'Which intensive care patient has the strongest reason to receive acid-suppressing drugs to prevent stress ulcers?',
          [
            'A patient admitted overnight for observation who is eating normally',
            'A patient on a breathing machine for five days with impaired clotting',
            'A patient with a broken wrist',
            'Every hospital patient, as a routine',
          ],
          1,
          'Prolonged mechanical ventilation and impaired clotting are the main risk factors for clinically important stress ulcer bleeding. Routine use in low-risk patients adds side effects without benefit.',
          ['drug.proton-pump-inhibitors', 'cond.upper-gi-bleeding', 'proc.mechanical-ventilation'], [SSC]),
      ],
      summary: [
        'The liver stores and makes glucose; when it fails, or alcohol blocks it, hypoglycemia follows.',
        'Stress hormones raise glucose in critical illness; insulin infusions aim for a moderate target with frequent checks.',
        'Feed through the gut early when stable, watch for refeeding syndrome, and give stress ulcer prevention only to patients at high risk.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [EMERGENCIES, DIAGNOSTICS, INTEGRATION];

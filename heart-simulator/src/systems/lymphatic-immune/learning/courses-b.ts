import type { ModuleCourse, Question } from '@/platform/learning/types';

/**
 * Lymphatic and immune courses B (plan courses 4–6): "Immune and infection emergencies" (core),
 * "Preventing and treating infection" (core) and "Immunity and the rest of the body" (advanced).
 * The lessons teach from the module's canonical pages and link to them for detail.
 * Draft: awaiting qualified clinical review.
 */

const OPENSTAX = 'src.openstax-ap2e';
const MICRO = 'src.openstax-microbiology';
const JANEWAY = 'src.janeway-immunobiology';
const SEPSIS3 = 'src.sepsis3-2016';
const SSC = 'src.ssc-2021';
const ANAPH = 'src.anaphylaxis-2020';
const FN = 'src.febrile-neutropenia-idsa-2010';
const ASPLENIA = 'src.asplenia-nejm-2014';
const HAND = 'src.who-hand-hygiene-2009';
const ISOLATION = 'src.isolation-cdc-2007';
const LINES = 'src.catheter-infection-2011';
const STEWARD = 'src.stewardship-idsa-2016';
const HIV_ART = 'src.hiv-art-ias-2024';
const DIC = 'src.dic-isth-2001';
const ARDS = 'src.ards-global-2024';
const AKI = 'src.kdigo-aki-2012';
const ADA = 'src.ada-standards';
const SLE = 'src.sle-criteria-2019';
const VASC = 'src.vasculitis-chcc-2012';

const EMERG = 'lymphatic-immune.course.emergencies';
const PREVENT = 'lymphatic-immune.course.diagnostics-and-treatment';
const BODY = 'lymphatic-immune.course.integration';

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

// ─── Course 4: Immune and infection emergencies ─────────────────────────────
const L_SEPSIS = `${EMERG}.sepsis-and-septic-shock`;
const L_FN = `${EMERG}.febrile-neutropenia`;
const L_ANAPH = `${EMERG}.anaphylaxis-and-angioedema`;
const L_TSS = `${EMERG}.toxic-shock-syndrome`;
const L_ASPLENIC = `${EMERG}.asplenic-fever`;
const L_MALARIA = `${EMERG}.malaria-returning-traveler`;

const emergencies: ModuleCourse = {
  id: EMERG,
  system: 'lymphatic-immune',
  title: 'Immune and infection emergencies',
  summary:
    'The infections and immune reactions that can kill within hours: sepsis, fever without neutrophils or without a spleen, anaphylaxis, toxic shock and malaria. Each lesson teaches how to recognize the emergency early and what must happen first.',
  audience:
    'EMTs, paramedics, nurses, nursing and medical students and emergency clinicians. Assumes the foundations course (innate and adaptive immunity) and basic vital signs; every action is described within typical scope and local protocol.',
  level: 'core',
  prerequisites: ['lymphatic-immune.course.foundations', 'lymphatic-immune.course.assessment'],
  sources: [SEPSIS3, SSC, FN, ANAPH, ASPLENIA, MICRO, JANEWAY],
  review: 'draft',
  lessons: [
    // 1 ─ sepsis and septic shock
    {
      id: L_SEPSIS,
      title: 'Sepsis and septic shock',
      objectives: [
        'Define sepsis and septic shock as organ dysfunction caused by the body\'s response to infection, not by the infection alone.',
        'Recognize the early, often subtle signs of sepsis, including in patients without fever.',
        'List the first-hour priorities and explain the reason for each.',
        'Explain why source control and repeated reassessment matter as much as the first antibiotic dose.',
      ],
      minutes: 14,
      sections: [
        {
          title: 'Infection plus organ failure',
          body: [
            'An infection becomes [[cond.sepsis|sepsis]] when the body\'s response to it starts to damage its own organs. The Sepsis-3 consensus calls it life-threatening organ dysfunction caused by a dysregulated host response to infection.',
            'The organ damage comes mostly from the host: widespread [[phys.inflammation|inflammation]], leaky capillaries, tiny clots and failing energy use in cells ([[phys.host-response-in-sepsis|the dysregulated host response]]).',
            '[[cond.septic-shock|Septic shock]] is the subset with profound circulatory and cellular failure: blood pressure needs vasopressor drugs despite adequate fluid, and [[lab.lactate|lactate]] stays raised.',
            'Common sources in adults are the lungs ([[cond.pneumonia|pneumonia]]), the urinary tract ([[cond.urinary-tract-infection|urinary infection]]), the abdomen and the skin. Often no source is obvious at first.',
          ],
        },
        {
          title: 'Spotting it early',
          body: [
            'Look for organ dysfunction, not just infection: new confusion or drowsiness ([[find.altered-mental-status|altered mental status]]), fast breathing ([[find.tachypnea|tachypnea]]), low blood pressure, mottled skin ([[find.mottling|mottling]]), little urine ([[find.oliguria|oliguria]]) and low oxygen saturation.',
            '[[find.fever|Fever]] is common but not required. Older adults, people on immunosuppressants and people who are very unwell may have a normal or low temperature.',
            'Beta-blockers can hide a fast heart rate; a "normal" blood pressure can be low for someone usually hypertensive.',
            '[[proc.sepsis-screening|Screening tools]] such as the systemic inflammatory response criteria, quick SOFA and early-warning scores prompt a closer look. None is accurate enough to rule sepsis in or out alone; guidelines advise against using quick SOFA as the single screening tool.',
          ],
        },
        {
          title: 'The first hour',
          body: [
            'Call for senior help early and treat sepsis as time-critical. The [[proc.sepsis-bundle|initial sepsis care bundle]] groups the first actions so none is forgotten.',
            'Take [[lab.blood-culture|blood cultures]] before antibiotics when it does not cause a meaningful delay, then give broad antibiotics promptly ([[drug.antibiotic-classes|antibiotic principles]]). For possible septic shock or a high likelihood of sepsis, guidelines aim for within one hour of recognition.',
            'Measure [[lab.lactate|lactate]]; a raised value signals danger and is followed to see if it falls.',
            'Give intravenous [[drug.crystalloids|crystalloid]] fluid for low blood pressure or signs of hypoperfusion, volume per local protocol, reassessing after each bolus for response and for [[find.fluid-overload|fluid overload]].',
            'If blood pressure stays low despite fluid, a vasopressor is started, usually [[norepinephrine]], typically aiming at a mean arterial pressure around 65 mmHg at first.',
          ],
        },
        {
          title: 'Fix the cause, then keep looking',
          body: [
            'Antibiotics cannot sterilize an abscess, an obstructed infected kidney or dead tissue. [[proc.source-control|Source control]] (drainage, removal of an infected device, surgery) should happen as soon as it is practical.',
            'Reassess repeatedly: mental state, breathing, perfusion, urine output and lactate. Deterioration means escalation, usually to critical care.',
            'Prehospital teams cannot give most of this, but they shorten the delay: recognize, give oxygen if saturation is low, obtain IV access where in scope and send a pre-alert so the receiving team is ready.',
            'Misconception: "no fever, no sepsis." Absent fever in a sick patient can be a sign of a worse response, not a reassuring one.',
          ],
        },
      ],
      activity: {
        id: 'tool.sepsis-screening-trainer',
        prompt:
          'Work through the first five synthetic patients. For each, note which screening approach flagged them and which missed them, then choose first-hour priorities. Look especially at the older adult without fever and the patient on a beta-blocker.',
      },
      checks: [
        check(L_SEPSIS, 1, 'Sepsis', 'recall', 1,
          'Which statement best describes sepsis as defined by the Sepsis-3 consensus?',
          [
            'Any infection with a temperature above 38 °C',
            'Bacteria detected in a blood culture',
            'Life-threatening organ dysfunction caused by a dysregulated host response to infection',
            'Infection with a white cell count above the reference interval',
          ],
          2,
          'Sepsis-3 centers on organ dysfunction caused by the host response. Bacteria in the blood (bacteremia) can occur without sepsis, and many septic patients have negative blood cultures.',
          ['cond.sepsis', 'phys.host-response-in-sepsis'], [SEPSIS3]),
        check(L_SEPSIS, 2, 'Sepsis', 'interpretation', 2,
          'An 82-year-old with a urinary catheter is newly confused, breathing 26 times a minute, with blood pressure 96/58 mmHg and a temperature of 36.4 °C. What is the most appropriate interpretation?',
          [
            'Sepsis is unlikely because there is no fever',
            'Possible sepsis with organ dysfunction; escalate and start the sepsis pathway',
            'The confusion is most likely age-related and can be reviewed in the morning',
            'Wait for the white cell count before deciding anything',
          ],
          1,
          'New confusion, fast breathing and low blood pressure suggest organ dysfunction in someone with a likely source. Older adults often have no fever, and waiting for a single result delays time-critical care.',
          ['cond.sepsis', 'proc.sepsis-screening', 'find.altered-mental-status'], [SSC, SEPSIS3]),
        check(L_SEPSIS, 3, 'Sepsis', 'decision', 2,
          'A patient with septic shock has received fluids and antibiotics, but CT shows an obstructed, infected kidney. What is the key next step?',
          [
            'Add a second broad antibiotic and wait 48 hours',
            'Give more fluid until the blood pressure is normal',
            'Repeat the lactate every hour without other action',
            'Arrange urgent source control by decompressing the obstructed kidney',
          ],
          3,
          'An obstructed infected system needs drainage; antibiotics alone cannot clear it. More antibiotics or fluid without source control leaves the cause in place.',
          ['proc.source-control', 'cond.septic-shock', 'cond.obstructive-uropathy'], [SSC]),
      ],
      summary: [
        'Sepsis is organ dysfunction caused by the host response to infection; septic shock adds vasopressor-dependent low blood pressure and a raised lactate.',
        'Fever is not required; look for confusion, fast breathing, low pressure, mottling and low urine output.',
        'First hour: senior help, cultures, prompt antibiotics, lactate, fluid for hypoperfusion, vasopressor if needed, then source control and reassessment.',
      ],
    },

    // 2 ─ febrile neutropenia
    {
      id: L_FN,
      title: 'Febrile neutropenia',
      objectives: [
        'Explain why a patient with very few neutrophils can be gravely infected yet look well.',
        'Recognize febrile neutropenia from the history (recent chemotherapy) before any blood result returns.',
        'Describe why empirical antibiotics are started quickly and what must not be delayed for.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'The missing first responders',
          body: [
            'Neutrophils are the [[anat.phagocytes|phagocytes]] that arrive first at a site of infection, engulf bacteria and fungi, and create pus and much of the visible [[phys.inflammation|inflammation]].',
            'Cancer chemotherapy damages the [[anat.bone-marrow|bone marrow]], and the neutrophil count usually falls lowest roughly one to two weeks after a cycle. Other causes of [[find.neutropenia|neutropenia]] include leukemia, marrow failure and some drugs.',
            'Without neutrophils, bacteria from the patient\'s own gut, skin and mouth can enter the blood quickly. [[cond.febrile-neutropenia|Febrile neutropenia]] can progress to [[cond.septic-shock|septic shock]] within hours.',
          ],
        },
        {
          title: 'Why they look well',
          body: [
            'The usual signs of infection are made by neutrophils. Without them there may be no pus, little redness, a clear chest X-ray in pneumonia and a urinalysis without white cells.',
            'Fever may be the only sign. Guidelines define fever in this setting with a lower threshold than usual and treat a single raised temperature as significant.',
            'Medicines can mask it further: [[drug.acetaminophen|acetaminophen]] lowers the temperature and [[drug.systemic-corticosteroids|corticosteroids]] blunt the whole response.',
            'Misconception: "she is chatting and eating, so it can wait." Appearance is unreliable; the risk lies in the absent defense, not in how ill the patient looks.',
          ],
        },
        {
          title: 'What happens first',
          body: [
            'Act on the history: anyone who had chemotherapy in recent weeks and is febrile or unwell is treated as having febrile neutropenia until the count proves otherwise.',
            'Assess for sepsis, take [[lab.blood-culture|blood cultures]] (from a peripheral vein and from any central line), send a [[panel.cbc|full blood count]] for the [[lab.absolute-neutrophil-count|absolute neutrophil count]], and start empirical broad antibiotics without waiting for the count. Many pathways aim for within about an hour of arrival.',
            'Avoid rectal examination and rectal temperatures, which can introduce bacteria through damaged mucosa.',
            'Look carefully for a source: mouth ulcers, the skin around a central line, the perianal area, the chest. Isolation measures follow local policy.',
            'Afterwards, oncology and infection specialists decide on lower-risk outpatient care for selected patients, antifungal cover for persistent fever and duration; these choices vary between centers.',
          ],
        },
      ],
      activity: {
        id: 'tool.immune-response-timeline',
        prompt:
          'Choose the neutropenia scenario and compare it with a first exposure in a healthy host. Watch the innate-cell trace and the pathogen load in the first 48 hours, and read what the patient would notice at each point.',
      },
      checks: [
        check(L_FN, 1, 'Febrile neutropenia', 'decision', 2,
          'A 54-year-old had chemotherapy nine days ago and now has a temperature of 38.4 °C. She looks well and her observations are otherwise normal. What should happen?',
          [
            'Urgent assessment, cultures and empirical antibiotics without waiting for the blood count',
            'Advise acetaminophen and review if the fever persists for 48 hours',
            'Wait for the neutrophil count, then decide whether antibiotics are needed',
            'Perform a rectal examination to look for a perianal source',
          ],
          0,
          'After recent chemotherapy, fever is treated as febrile neutropenia until proven otherwise, and antibiotics are not delayed for the count. Rectal examination is avoided because it can introduce bacteria.',
          ['cond.febrile-neutropenia', 'lab.absolute-neutrophil-count', 'lab.blood-culture'], [FN]),
        check(L_FN, 2, 'Febrile neutropenia', 'interpretation', 2,
          'Why may a neutropenic patient with pneumonia have few chest signs and an unremarkable chest X-ray at first?',
          [
            'Because chemotherapy cures pneumonia as a side effect',
            'Because the visible inflammatory reaction depends largely on neutrophils, which are absent',
            'Because pneumonia does not occur during neutropenia',
            'Because the lungs are protected by corticosteroids given with chemotherapy',
          ],
          1,
          'Neutrophils produce much of the exudate and pus that cause chest signs and X-ray shadowing, so infection can be present with little to see. Pneumonia is in fact a common source in neutropenia.',
          ['anat.phagocytes', 'find.neutropenia', 'cond.pneumonia'], [FN, JANEWAY]),
        check(L_FN, 3, 'Febrile neutropenia', 'recall', 1,
          'When after a cycle of chemotherapy is the neutrophil count usually at its lowest?',
          [
            'Within the first 12 hours',
            'After about three months',
            'Only after the final cycle of treatment',
            'Roughly one to two weeks after the cycle',
          ],
          3,
          'Mature neutrophils live only days, so the count falls once the damaged marrow stops replacing them, typically around one to two weeks after treatment; exact timing depends on the regimen.',
          ['cond.febrile-neutropenia', 'anat.bone-marrow'], [FN, OPENSTAX]),
      ],
      summary: [
        'Few neutrophils means few signs of infection; fever may be the only clue.',
        'Recent chemotherapy plus fever is an emergency: cultures and prompt empirical antibiotics, never delayed for the count.',
        'Avoid rectal examination; look for mouth, line, skin and perianal sources.',
      ],
    },

    // 3 ─ anaphylaxis and angioedema
    {
      id: L_ANAPH,
      title: 'Anaphylaxis and angioedema',
      objectives: [
        'Recognize anaphylaxis from sudden airway, breathing, circulation, skin or gut features after a likely trigger.',
        'Explain why intramuscular epinephrine is the first treatment and antihistamines are not.',
        'Distinguish allergic angioedema from bradykinin-mediated angioedema, such as with ACE inhibitors.',
        'Explain why patients are observed and given an action plan after recovery.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'What is happening',
          body: [
            '[[cond.anaphylaxis|Anaphylaxis]] is a severe, rapid, whole-body allergic reaction. In the classic form, an allergen cross-links IgE antibodies on [[anat.mast-cells-basophils-eosinophils|mast cells and basophils]], which release histamine and other mediators within minutes ([[phys.hypersensitivity-reactions|type I hypersensitivity]]).',
            'The mediators widen blood vessels, make them leak and tighten airway smooth muscle. The result can be low blood pressure, airway swelling and bronchospasm together.',
            'Common triggers are foods ([[cond.food-allergy|food allergy]]), insect stings and medicines ([[cond.drug-allergy|drug allergy]]). Sometimes no trigger is found.',
          ],
        },
        {
          title: 'Recognizing it',
          body: [
            'Think anaphylaxis when, minutes to a few hours after exposure, there is sudden skin or mucosal change (hives, flushing, lip or tongue swelling) plus breathing or circulation problems.',
            'Airway: hoarse voice, throat tightness, [[find.stridor|stridor]]. Breathing: [[find.wheeze|wheeze]], breathlessness. Circulation: faintness, low blood pressure, collapse. Gut: cramping pain and vomiting.',
            'Skin signs are absent in a minority, and low blood pressure or bronchospasm alone after a known allergen can be anaphylaxis.',
            'Misconception: "only hives, so it is mild." [[find.urticaria|Hives]] on their own are not anaphylaxis, but they may be the first sign of one; watch for airway, breathing and circulation changes.',
          ],
        },
        {
          title: 'Epinephrine first',
          body: [
            'Intramuscular [[epinephrine]] is the first and most important drug. It constricts leaky vessels, opens the airways and reduces further mediator release.',
            'The usual adult dose is 0.5 mg (0.5 mL of a 1 mg/mL solution) into the outer thigh, repeated after about 5 minutes if there is no improvement; some protocols and autoinjectors use 0.3 mg. Follow local protocol.',
            'An [[dev.epinephrine-autoinjector|epinephrine autoinjector]] lets patients and bystanders give it. Lay the person flat with legs raised (or sitting up if breathing is worse lying down), give oxygen and IV fluid as scope allows.',
            '[[drug.antihistamines|Antihistamines]] such as [[diphenhydramine]] relieve itch and hives but do not reverse airway swelling or shock; they must never delay epinephrine. Corticosteroids are not a first-line emergency treatment.',
          ],
        },
        {
          title: 'Angioedema without hives',
          body: [
            '[[cond.angioedema|Angioedema]] is swelling of the deeper skin and mucosa: lips, tongue, face, throat and bowel wall.',
            'Allergic (histamine) angioedema usually comes with hives and itch and responds to epinephrine.',
            'Bradykinin-mediated angioedema, caused by ACE inhibitors such as [[lisinopril]] or by hereditary C1-inhibitor deficiency, has no hives and no itch and responds poorly to epinephrine, antihistamines and steroids. It can start after years on the same drug.',
            'Either kind can close the airway. Tongue or throat swelling, voice change or drooling needs early senior and airway help.',
          ],
        },
        {
          title: 'After the emergency',
          body: [
            'Symptoms can return hours later without new exposure (a biphasic reaction), so patients are observed for a period set by local policy, longer after severe reactions.',
            'Before discharge: an epinephrine autoinjector prescription and training, a written action plan, trigger avoidance advice and referral for [[proc.allergy-testing|allergy testing]].',
          ],
        },
      ],
      checks: [
        check(L_ANAPH, 1, 'Anaphylaxis', 'decision', 1,
          'Ten minutes after a peanut snack, an adult has hives, a hoarse voice, wheeze and feels faint. What is the first treatment?',
          [
            'Oral antihistamine and observation',
            'Nebulized albuterol only',
            'Intramuscular epinephrine into the outer thigh',
            'Intravenous corticosteroid',
          ],
          2,
          'Skin signs with airway, breathing and circulation features after a likely allergen are anaphylaxis, and intramuscular epinephrine comes first. Antihistamines and steroids do not reverse airway swelling or shock.',
          ['cond.anaphylaxis', 'epinephrine', 'dev.epinephrine-autoinjector'], [ANAPH]),
        check(L_ANAPH, 2, 'Angioedema', 'interpretation', 2,
          'A 66-year-old who has taken lisinopril for four years has a swollen tongue and lips but no hives or itch. What is the most likely mechanism?',
          [
            'Bradykinin-mediated angioedema linked to the ACE inhibitor',
            'IgE-mediated food allergy',
            'Contact dermatitis from toothpaste',
            'Infection of the tongue',
          ],
          0,
          'ACE inhibitors reduce bradykinin breakdown, and the angioedema can begin after years of use. The absence of hives and itch points away from histamine, which is why antihistamines may not help; airway watchfulness is essential.',
          ['cond.angioedema', 'lisinopril', 'drug.antihistamines'], [ANAPH, JANEWAY]),
        check(L_ANAPH, 3, 'Anaphylaxis', 'safety', 2,
          'A patient\'s anaphylaxis resolved fully after one dose of epinephrine. Why are they not discharged immediately?',
          [
            'Because epinephrine always needs a second dose',
            'Because symptoms can recur hours later without re-exposure, and they need an autoinjector, plan and referral',
            'Because antihistamines must be given for 24 hours before discharge',
            'Because allergy testing must be done the same day',
          ],
          1,
          'A biphasic reaction can occur hours later, so a period of observation is usual. Discharge needs an autoinjector with training, an action plan and allergy referral; testing is done later, not during recovery.',
          ['cond.anaphylaxis', 'dev.epinephrine-autoinjector', 'proc.allergy-testing'], [ANAPH]),
      ],
      summary: [
        'Anaphylaxis: sudden skin or mucosal signs plus airway, breathing or circulation problems after a trigger.',
        'Intramuscular epinephrine first, repeated if needed; antihistamines are for skin symptoms only.',
        'Angioedema without hives suggests bradykinin (ACE inhibitors, hereditary); it responds poorly to allergy drugs but threatens the airway.',
      ],
    },

    // 4 ─ toxic shock syndrome
    {
      id: L_TSS,
      title: 'Toxic shock syndrome',
      objectives: [
        'Explain how bacterial superantigens trigger a massive, non-specific T-cell activation.',
        'Recognize the pattern of fever, rash, low blood pressure and multi-organ involvement.',
        'Describe why finding and removing the source is central to treatment.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'A toxin that switches on too many T cells',
          body: [
            'Normally an antigen fits only the few [[anat.lymphocytes|T cells]] whose receptor matches it ([[phys.antigen-presentation|antigen presentation]]).',
            'Some toxins of Staphylococcus aureus and Streptococcus pyogenes (group A streptococcus) are superantigens: they clamp the outside of the MHC class II molecule to the T-cell receptor, bypassing that specificity and activating a very large fraction of all T cells at once.',
            'The activated cells release a flood of [[phys.cytokines|cytokines]], causing fever, vascular leak and shock. The same kind of cytokine storm is seen in [[cond.cytokine-release-syndrome|cytokine release syndrome]].',
          ],
        },
        {
          title: 'Who gets it and how it looks',
          body: [
            'Staphylococcal [[cond.toxic-shock-syndrome|toxic shock syndrome]] is linked to retained tampons, nasal packing, surgical wounds and burns; the infection site itself may look minor.',
            'Streptococcal toxic shock often accompanies invasive soft-tissue infection such as [[cond.necrotizing-soft-tissue-infection|necrotizing infection]], with pain out of proportion to what can be seen.',
            'Typical features: high fever, low blood pressure, a diffuse red rash like sunburn, vomiting or diarrhea, confusion and muscle aches. Peeling of the palms and soles follows one to two weeks later.',
            'Organ involvement can include [[cond.acute-kidney-injury|acute kidney injury]], liver dysfunction, low platelets and [[cond.ards|acute respiratory distress syndrome]].',
          ],
        },
        {
          title: 'Treatment priorities',
          body: [
            'Treat as [[cond.septic-shock|septic shock]]: senior help, cultures, fluids, vasopressors as needed and early critical care input.',
            'Remove the source at once: take out a tampon or packing, open and drain an infected wound, and call surgeons early for suspected necrotizing infection ([[proc.source-control|source control]]).',
            'Antibiotic regimens usually include a drug that suppresses bacterial protein synthesis to reduce toxin production; choice is specialist and local.',
            '[[drug.intravenous-immunoglobulin|Intravenous immunoglobulin]], which can neutralize toxin, is used in some severe cases, mainly streptococcal; practice varies.',
          ],
        },
      ],
      checks: [
        check(L_TSS, 1, 'Toxic shock syndrome', 'recall', 2,
          'Why does a superantigen cause a far larger immune response than an ordinary antigen?',
          [
            'It is presented on MHC class I to cytotoxic T cells only',
            'It is destroyed by complement before T cells can see it',
            'It binds B cells directly and causes IgE release',
            'It links MHC class II and T-cell receptors outside the normal antigen groove, activating a large fraction of T cells regardless of specificity',
          ],
          3,
          'Ordinary antigens activate only the rare T cells with a matching receptor; superantigens bypass that specificity, so a huge cytokine release follows. IgE release is the mechanism of anaphylaxis, not of toxic shock.',
          ['cond.toxic-shock-syndrome', 'phys.antigen-presentation', 'phys.cytokines'], [JANEWAY, MICRO]),
        check(L_TSS, 2, 'Toxic shock syndrome', 'decision', 2,
          'A 19-year-old has fever, a sunburn-like rash, vomiting and blood pressure 84/50 mmHg. She is using a tampon. Besides resuscitation, what is an immediate priority?',
          [
            'Remove the tampon as the likely toxin source',
            'Give an antihistamine for the rash',
            'Arrange a skin biopsy before any treatment',
            'Wait for blood cultures before giving antibiotics',
          ],
          0,
          'Removing the source stops further toxin production and is part of source control. The rash is toxin-mediated, not allergic, and treatment is not delayed for cultures or biopsy.',
          ['cond.toxic-shock-syndrome', 'proc.source-control', 'cond.septic-shock'], [MICRO, SSC]),
        check(L_TSS, 3, 'Toxic shock syndrome', 'interpretation', 3,
          'Two weeks after recovering from toxic shock, a patient notices the skin peeling on her palms and soles. What does this mean?',
          [
            'A new allergic reaction to the antibiotics',
            'An expected late feature of toxic shock syndrome',
            'Relapse of the infection needing a second course of treatment',
            'A fungal skin infection',
          ],
          1,
          'Desquamation of the palms and soles one to two weeks after onset is a recognized feature of toxic shock syndrome. It alone does not indicate relapse, although new fever or rash would need review.',
          ['cond.toxic-shock-syndrome', 'find.rash-morphology'], [MICRO]),
      ],
      summary: [
        'Superantigens activate a large fraction of T cells at once, causing a cytokine storm.',
        'Fever, diffuse red rash, low blood pressure and multi-organ involvement; later peeling of palms and soles.',
        'Resuscitate as septic shock and remove the source immediately (tampon, packing, wound, necrotic tissue).',
      ],
    },

    // 5 ─ asplenic fever
    {
      id: L_ASPLENIC,
      title: 'The patient without a spleen and fever',
      objectives: [
        'Explain why the spleen matters most against encapsulated bacteria.',
        'Identify who is asplenic or functionally asplenic, including without surgery.',
        'Recognize overwhelming post-splenectomy infection as a fever emergency needing immediate antibiotics.',
        'Describe the prevention measures: vaccines, standby antibiotics and alert cards.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'A filter for the blood',
          body: [
            'The [[anat.spleen|spleen]] filters the blood. Its macrophages remove bacteria and old cells, and its specialized B cells make rapid antibody against sugar coats (polysaccharide capsules).',
            'Encapsulated bacteria resist being engulfed until antibody and [[phys.complement-system|complement]] coat them. Without a spleen, that clearance is slow, so they can multiply freely in the blood.',
            'The classic organisms are Streptococcus pneumoniae, Neisseria meningitidis and Haemophilus influenzae type b. Dog-bite organisms and malaria can also be more severe.',
          ],
        },
        {
          title: 'Who is at risk',
          body: [
            'People who had a [[proc.splenectomy|splenectomy]], for example after [[cond.splenic-injury|splenic injury]] or for blood disorders such as [[cond.immune-thrombocytopenia|immune thrombocytopenia]].',
            'People with a spleen that no longer works (functional asplenia), most notably [[cond.sickle-cell-disease|sickle cell disease]], where repeated infarction scars the spleen from childhood.',
            'The risk is lifelong, though greatest in the first years after removal and in children. Many patients do not volunteer that they have no spleen; ask, and look for an abdominal scar or alert card.',
            '[[cond.asplenia|Asplenia]] is one of several [[cond.secondary-immunodeficiency|acquired immune deficiencies]].',
          ],
        },
        {
          title: 'Overwhelming infection',
          body: [
            'Overwhelming post-splenectomy infection can progress from a flu-like illness to [[cond.septic-shock|septic shock]], [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] and purple skin bleeding ([[find.petechiae-and-purpura|purpura]]) within hours.',
            'Treat fever in an asplenic patient as an emergency: immediate assessment, [[lab.blood-culture|blood cultures]] if they do not delay treatment, and broad intravenous antibiotics given without waiting for results.',
            'Patients holding standby (emergency) antibiotics are told to take them at the first sign of fever and seek care at once; this does not replace hospital assessment.',
            'Misconception: "it was removed years ago, so the risk has passed." It has not; the danger is lifelong.',
          ],
        },
        {
          title: 'Prevention',
          body: [
            '[[proc.vaccination|Vaccination]] against pneumococcus, meningococcus and Haemophilus influenzae type b, plus yearly influenza, ideally at least two weeks before a planned splenectomy; schedules follow national guidance ([[drug.vaccines|vaccine types]]).',
            'Some patients take long-term preventive antibiotics, especially children and in the first years after removal; practice varies.',
            'Education is a treatment: carrying an alert card, telling every clinician, seeking care early for fever, bite care and malaria precautions for travel.',
          ],
        },
      ],
      activity: {
        id: 'tool.immune-response-timeline',
        prompt:
          'Run the absent-spleen scenario beside a first exposure in a healthy host. Compare how fast the pathogen load rises in the first day and how late the antibody response arrives relative to it.',
      },
      checks: [
        check(L_ASPLENIC, 1, 'Asplenia', 'recall', 1,
          'Which group of organisms is the main threat after splenectomy?',
          [
            'Viruses that cause the common cold',
            'Fungi such as Candida',
            'Encapsulated bacteria such as Streptococcus pneumoniae',
            'Intestinal worms',
          ],
          2,
          'The spleen clears encapsulated bacteria by antibody, complement and macrophages. Without it, pneumococcus, meningococcus and Haemophilus can multiply rapidly in the blood.',
          ['cond.asplenia', 'anat.spleen', 'phys.complement-system'], [ASPLENIA, JANEWAY]),
        check(L_ASPLENIC, 2, 'Asplenia', 'decision', 2,
          'A 40-year-old who had a splenectomy after a car crash 15 years ago has had fever and aches for 6 hours. He looks fairly well. What is the right approach?',
          [
            'Reassure; the risk ended a few years after the operation',
            'Advise rest and fluids and to return if worse tomorrow',
            'Prescribe oral antibiotics after a viral swab result is available',
            'Treat as a possible emergency: urgent assessment and prompt intravenous antibiotics',
          ],
          3,
          'Overwhelming post-splenectomy infection can progress within hours and the risk is lifelong. Looking well early does not exclude it, so antibiotics are not delayed.',
          ['cond.asplenia', 'proc.splenectomy', 'cond.septic-shock'], [ASPLENIA]),
        check(L_ASPLENIC, 3, 'Asplenia', 'interpretation', 2,
          'A young adult with sickle cell disease has never had surgery on the spleen. Why might they be treated as asplenic?',
          [
            'Repeated infarction usually leaves the spleen non-functioning (functional asplenia)',
            'Sickle cell disease removes the need for a spleen',
            'Sickle cells produce antibodies that replace splenic function',
            'They are not; only surgical removal causes asplenia',
          ],
          0,
          'In sickle cell disease, repeated blockage of splenic vessels scars the organ early in life, leaving a functional asplenia with the same infection risk as surgical removal.',
          ['cond.sickle-cell-disease', 'cond.asplenia', 'anat.spleen'], [ASPLENIA]),
      ],
      summary: [
        'The spleen clears encapsulated bacteria; without it they spread fast in the blood.',
        'Fever in an asplenic or functionally asplenic patient is an emergency needing prompt antibiotics.',
        'Prevention: vaccines, standby antibiotics where advised, alert cards and education.',
      ],
    },

    // 6 ─ malaria
    {
      id: L_MALARIA,
      title: 'Malaria in the returning traveler',
      objectives: [
        'Explain the life cycle of malaria parasites in the liver and red cells and how it causes fever and organ damage.',
        'Recognize that fever after travel to an endemic area is malaria until proven otherwise.',
        'Describe how malaria is tested for and which features mark severe malaria.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'The parasite in the body',
          body: [
            '[[cond.malaria|Malaria]] is caused by Plasmodium parasites spread by mosquito bites. The parasites first multiply silently in the liver, then invade [[anat.red-blood-cells|red blood cells]].',
            'Red cells burst in cycles, releasing parasites and debris that trigger [[phys.cytokines|cytokines]], [[find.fever|fever]] and [[find.rigors|rigors]]. The [[anat.spleen|spleen]] enlarges as it filters damaged cells ([[find.splenomegaly|splenomegaly]]).',
            'Plasmodium falciparum causes most severe disease: infected cells stick to small-vessel walls in the brain, kidneys and other organs, blocking flow.',
            'Plasmodium vivax and ovale can rest in the liver and cause relapses months later.',
          ],
        },
        {
          title: 'Think of it every time',
          body: [
            'Fever in anyone who has visited a malaria-endemic area is malaria until excluded. Falciparum usually appears within weeks to a few months of return, but other species can appear much later.',
            'Symptoms are non-specific: fever, headache, aches, vomiting, diarrhea or cough. It is often misdiagnosed as influenza or gastroenteritis.',
            'Prophylactic tablets reduce risk but do not exclude malaria, especially if doses were missed. Always ask "where have you been?" in the history of any febrile patient, and see the [[find.fever-of-unknown-origin|approach to an unexplained fever]] when the cause stays unclear.',
          ],
        },
        {
          title: 'Testing',
          body: [
            'The diagnosis is made on blood: thick and thin [[lab.blood-smear|blood films]] read by an experienced microscopist, often with a rapid antigen test.',
            'One negative test does not exclude malaria; tests are repeated, usually over the following days, while suspicion remains.',
            'Other results often show [[find.thrombocytopenia|low platelets]], anemia, raised bilirubin and sometimes low glucose. The film also estimates the percentage of infected red cells.',
          ],
        },
        {
          title: 'Severe malaria',
          body: [
            'Features of severe malaria include impaired consciousness or seizures, breathing difficulty or [[cond.ards|acute respiratory distress syndrome]], shock, [[cond.acute-kidney-injury|acute kidney injury]], severe anemia, low blood glucose, acidosis, jaundice, bleeding or a high proportion of infected cells.',
            'Severe malaria is treated with intravenous antimalarial therapy, typically an artemisinin derivative, in a monitored setting ([[drug.antimalarials|antimalarial drugs]]). Uncomplicated malaria may be treated orally; specialist advice is usual.',
            'Check glucose repeatedly: both the disease and some treatments can cause [[cond.hypoglycemia|hypoglycemia]].',
            'Pregnant travelers, young children and people without a working spleen are at higher risk of severe disease.',
          ],
        },
      ],
      activity: {
        id: 'tool.cbc-smear-trainer',
        prompt:
          'Open the blood smear view and look at normal red cells first. Then use it to explain to a colleague why a thick film finds parasites and a thin film identifies the species and the percentage of infected cells.',
      },
      checks: [
        check(L_MALARIA, 1, 'Malaria', 'decision', 1,
          'A man returned from West Africa three weeks ago with fever, headache and vomiting. He took his malaria tablets most days. What should happen first?',
          [
            'Treat as gastroenteritis; he took prophylaxis',
            'Urgent malaria testing with blood films and a rapid test',
            'A single blood film; if negative, malaria is excluded',
            'Send him home and test only if fever lasts a week',
          ],
          1,
          'Fever after travel to an endemic area is malaria until excluded, and prophylaxis does not exclude it. One negative test is not enough; testing is repeated while suspicion remains.',
          ['cond.malaria', 'lab.blood-smear', 'find.fever'], [MICRO]),
        check(L_MALARIA, 2, 'Malaria', 'recall', 2,
          'Why is Plasmodium falciparum the species most likely to cause severe organ damage?',
          [
            'It infects only white cells',
            'It stays in the liver and never enters the blood',
            'It causes no fever, so it is missed',
            'Infected red cells stick to small-vessel walls, blocking flow in the brain, kidneys and other organs',
          ],
          3,
          'Sequestration of falciparum-infected red cells in small vessels underlies cerebral malaria and other organ damage. The liver-resting stage that causes late relapse is a feature of vivax and ovale.',
          ['cond.malaria', 'anat.red-blood-cells'], [MICRO]),
        check(L_MALARIA, 3, 'Malaria', 'safety', 2,
          'A patient with severe falciparum malaria becomes drowsy and sweaty during treatment. Which bedside check is most urgent?',
          [
            'Capillary blood glucose',
            'Peak expiratory flow',
            'Visual acuity',
            'Urine pregnancy test only',
          ],
          0,
          'Hypoglycemia is common in severe malaria and some treatments, and it causes drowsiness and sweating; it is quick to check and to treat. Other causes, such as cerebral malaria, are considered alongside.',
          ['cond.malaria', 'cond.hypoglycemia', 'proc.capillary-glucose-testing'], [MICRO]),
      ],
      summary: [
        'Fever after travel to a malaria-endemic area is malaria until excluded, even after prophylaxis.',
        'Diagnose with blood films and rapid tests, repeated if negative while suspicion remains.',
        'Severe malaria (falciparum) affects brain, lungs, kidneys and blood; it needs intravenous treatment and repeated glucose checks.',
      ],
    },
  ],
};

// ─── Course 5: Preventing and treating infection ────────────────────────────
const L_HANDS = `${PREVENT}.hand-hygiene-asepsis-ppe`;
const L_ISOL = `${PREVENT}.isolation-precautions`;
const L_ABX = `${PREVENT}.antibiotics-and-stewardship`;
const L_VACC = `${PREVENT}.vaccines-and-pep`;
const L_IMMSUP = `${PREVENT}.immunosuppressants-and-biologics`;
const L_SOURCE = `${PREVENT}.source-control-and-line-care`;

const prevention: ModuleCourse = {
  id: PREVENT,
  system: 'lymphatic-immune',
  title: 'Preventing and treating infection',
  summary:
    'How health care stops infections spreading and treats them well: clean hands and technique, isolation, antibiotics used wisely, vaccines and post-exposure prophylaxis, the drugs that suppress immunity, and removing the source.',
  audience:
    'Nursing and medical students, nurses, EMTs, paramedics and anyone working in clinical areas. Assumes the foundations course; drug content explains classes and principles, not doses or regimens.',
  level: 'core',
  prerequisites: ['lymphatic-immune.course.foundations'],
  sources: [HAND, ISOLATION, STEWARD, LINES, HIV_ART, SSC, MICRO, JANEWAY],
  review: 'draft',
  lessons: [
    // 1 ─ hand hygiene, asepsis, PPE
    {
      id: L_HANDS,
      title: 'Hand hygiene, aseptic technique and protective equipment',
      objectives: [
        'Name the five moments for hand hygiene and choose between alcohol rub and soap and water.',
        'Explain the principle of aseptic technique: protecting key parts and key sites from contamination.',
        'Put on and take off personal protective equipment in an order that protects the wearer.',
      ],
      minutes: 11,
      sections: [
        {
          title: 'Hands carry most of it',
          body: [
            'Health-care workers\' hands are the commonest route by which organisms move between patients. [[proc.hand-hygiene|Hand hygiene]] is the single most important prevention measure.',
            'The WHO five moments: before touching a patient; before a clean or aseptic procedure; after body-fluid exposure risk; after touching a patient; after touching the patient\'s surroundings.',
            'Alcohol-based hand rub is preferred for most moments: it is faster, gentler on skin and more effective against most organisms.',
            'Use soap and water when hands are visibly soiled and when spore-forming organisms such as [[cond.c-difficile-infection|Clostridioides difficile]] are suspected, because alcohol does not kill spores.',
            'Gloves do not replace hand hygiene; hands are cleaned before putting gloves on and after taking them off.',
          ],
        },
        {
          title: 'Aseptic technique',
          body: [
            '[[proc.aseptic-technique|Aseptic technique]] prevents organisms reaching a vulnerable site during a procedure, such as cannulation, catheterization or a wound dressing.',
            'Identify the key parts (the parts of equipment that must stay sterile, such as a needle or a catheter tip) and key sites (the wound or insertion point), and never let anything non-sterile touch them.',
            'Skin is prepared with an antiseptic and allowed to dry; examples include [[proc.peripheral-iv-cannulation|peripheral cannulation]] and [[proc.urinary-catheterization|urinary catheterization]].',
          ],
        },
        {
          title: 'Personal protective equipment',
          body: [
            '[[dev.personal-protective-equipment|Personal protective equipment]] (gloves, gowns or aprons, masks or respirators, eye protection) is chosen by the task and the expected exposure, as in [[proc.isolation-precautions|transmission-based precautions]].',
            'A common order for putting on: gown, then mask or respirator, then eye protection, then gloves.',
            'Taking off is the riskiest moment because the outside is contaminated. A common order: gloves, eye protection, gown, then mask or respirator last, after leaving the room, with hand hygiene between steps. Follow local policy.',
            'Misconception: "wearing gloves keeps my hands clean." Gloves have tiny defects and hands are contaminated while removing them.',
          ],
        },
      ],
      checks: [
        check(L_HANDS, 1, 'Infection prevention', 'decision', 1,
          'A nurse leaves the room of a patient with Clostridioides difficile diarrhea after removing gloves. What hand hygiene is best?',
          [
            'Alcohol-based hand rub',
            'No hand hygiene is needed because gloves were worn',
            'Soap and water handwashing',
            'An antiseptic wipe on the gloves before removing them is sufficient',
          ],
          2,
          'Alcohol does not kill Clostridioides difficile spores, so soap and water with friction removes them mechanically. Gloves reduce but do not prevent hand contamination.',
          ['proc.hand-hygiene', 'cond.c-difficile-infection'], [HAND]),
        check(L_HANDS, 2, 'Infection prevention', 'recall', 1,
          'Which of the following is one of the WHO five moments for hand hygiene?',
          [
            'Before entering the hospital building',
            'Before a clean or aseptic procedure',
            'Only after touching a patient who is known to be infected',
            'Once at the start and once at the end of a shift',
          ],
          1,
          'The five moments are before patient contact, before a clean or aseptic procedure, after body-fluid exposure risk, after patient contact and after touching patient surroundings; they apply to every patient, not only those known to be infected.',
          ['proc.hand-hygiene'], [HAND]),
        check(L_HANDS, 3, 'Infection prevention', 'safety', 2,
          'When taking off personal protective equipment, which item is usually removed last?',
          [
            'Mask or respirator, after leaving the room',
            'Gloves',
            'Gown',
            'Eye protection',
          ],
          0,
          'Gloves, the most contaminated item, usually come off first; the mask or respirator is removed last by its straps, typically outside the room, with hand hygiene between steps. Local policy may vary the order.',
          ['dev.personal-protective-equipment', 'proc.isolation-precautions'], [ISOLATION]),
      ],
      summary: [
        'Hand hygiene at the five moments; alcohol rub usually, soap and water for soiled hands and spores.',
        'Aseptic technique protects key parts and key sites from anything non-sterile.',
        'Put protective equipment on in order and take it off carefully, with mask or respirator last.',
      ],
    },

    // 2 ─ isolation precautions
    {
      id: L_ISOL,
      title: 'Isolation precautions',
      objectives: [
        'Explain standard precautions and why they apply to every patient.',
        'Match contact, droplet and airborne precautions to the way an organism spreads.',
        'Give examples of infections needing each type of precaution.',
      ],
      minutes: 10,
      sections: [
        {
          title: 'Standard precautions for everyone',
          body: [
            'Many infections are not yet known when a patient arrives. Standard precautions treat all blood, body fluids, non-intact skin and mucous membranes as potentially infectious.',
            'They include [[proc.hand-hygiene|hand hygiene]], [[dev.personal-protective-equipment|protective equipment]] chosen by expected exposure, safe sharps handling, cleaning of equipment and the environment, and respiratory hygiene (covering coughs).',
          ],
        },
        {
          title: 'Precautions follow the route',
          body: [
            '[[proc.isolation-precautions|Transmission-based precautions]] are added when an infection is suspected or known, matched to how it spreads.',
            'Contact: spread by touch, directly or via surfaces. Gloves and gown, dedicated equipment, a single room where possible. Examples: [[cond.c-difficile-infection|Clostridioides difficile]] and many [[cond.multidrug-resistant-organisms|multidrug-resistant organisms]].',
            'Droplet: large respiratory droplets that travel a short distance. Surgical mask within close range, single room. Examples: [[cond.influenza|influenza]] and meningococcal disease.',
            'Airborne: tiny particles that stay suspended and travel on air currents. A fit-tested respirator (such as an N95) and an airborne infection isolation room with negative pressure. Examples: [[cond.tuberculosis|pulmonary tuberculosis]], measles and chickenpox.',
          ],
        },
        {
          title: 'In practice',
          body: [
            'Start precautions on suspicion, not on confirmation; a cough with fever and weight loss needs airborne precautions while tuberculosis is tested for.',
            'Some infections need more than one type; for respiratory viruses such as [[cond.covid-19|COVID-19]], recommendations have changed over time and differ between countries, so follow current local guidance.',
            'Aerosol-generating procedures can raise exposure risk and often need a higher level of respiratory protection.',
            'Isolation has costs: patients may be seen less often and feel lonely. Keep care and monitoring at the same standard.',
            'Prehospital crews apply the same principles in the vehicle and inform the receiving unit before arrival.',
          ],
        },
      ],
      checks: [
        check(L_ISOL, 1, 'Isolation precautions', 'decision', 2,
          'A patient with three months of cough, night sweats and weight loss is admitted. What precautions are appropriate while tuberculosis is being tested for?',
          [
            'Standard precautions only until the result is positive',
            'Contact precautions with gloves and gown',
            'Droplet precautions with a surgical mask',
            'Airborne precautions: a negative-pressure room and fit-tested respirators',
          ],
          3,
          'Pulmonary tuberculosis spreads by airborne particles, and precautions start on suspicion. A surgical mask is designed for droplets and does not give the wearer airborne protection.',
          ['proc.isolation-precautions', 'cond.tuberculosis', 'dev.personal-protective-equipment'], [ISOLATION]),
        check(L_ISOL, 2, 'Isolation precautions', 'recall', 1,
          'Why are standard precautions used for every patient rather than only for those known to be infected?',
          [
            'Because many infections are not yet recognized when care begins',
            'Because every patient has a resistant organism',
            'Because they replace the need for hand hygiene',
            'Because they are required only by law, not for safety',
          ],
          0,
          'Infection status is often unknown, so treating all blood and body fluids as potentially infectious protects patients and staff. Standard precautions include hand hygiene rather than replacing it.',
          ['proc.isolation-precautions', 'proc.hand-hygiene'], [ISOLATION]),
        check(L_ISOL, 3, 'Isolation precautions', 'interpretation', 2,
          'Which pairing of organism and precaution type is correct?',
          [
            'Measles: contact precautions only',
            'Influenza: droplet precautions',
            'Clostridioides difficile: airborne precautions',
            'Tuberculosis: standard precautions only',
          ],
          1,
          'Influenza spreads mainly by droplets at close range. Measles and tuberculosis need airborne precautions; Clostridioides difficile spreads by contact with spores on hands and surfaces.',
          ['proc.isolation-precautions', 'cond.influenza'], [ISOLATION]),
      ],
      summary: [
        'Standard precautions apply to every patient; transmission-based precautions are added on suspicion.',
        'Contact (touch), droplet (close range) and airborne (suspended particles) each need different protection.',
        'Airborne infections such as tuberculosis and measles need a negative-pressure room and a fit-tested respirator.',
      ],
    },

    // 3 ─ antibiotics and stewardship
    {
      id: L_ABX,
      title: 'Antibiotic classes and stewardship',
      objectives: [
        'Group common antibiotics by the bacterial target they act on.',
        'Explain how antibiotic use selects for resistant bacteria.',
        'Describe the main stewardship actions: cultures first, review at 48–72 hours, narrowing, switching and stopping.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Hitting what bacteria have and we lack',
          body: [
            'Antibiotics work by attacking structures or processes that bacteria have and human cells do not, or have in a different form ([[drug.antibiotic-classes|antibiotic classes and principles]]).',
            'Cell wall: beta-lactams (penicillins, cephalosporins, carbapenems) and glycopeptides such as vancomycin.',
            'Protein-making machinery (the bacterial ribosome): aminoglycosides, macrolides, tetracyclines and clindamycin.',
            'DNA and its building blocks: fluoroquinolones (DNA copying), metronidazole (mainly anaerobes) and trimethoprim with sulfonamides (folate synthesis).',
            'Antibiotics do nothing against viruses; treating a viral cold with them adds side effects and resistance without benefit.',
          ],
        },
        {
          title: 'How resistance grows',
          body: [
            'Bacteria divide quickly and vary. When an antibiotic kills the susceptible ones, any resistant survivors grow into the space left ([[phys.antimicrobial-resistance|how antimicrobial resistance develops]]).',
            'Resistance genes can also pass between bacteria on mobile DNA. Every course of antibiotics, needed or not, selects resistance in the patient\'s own gut and skin bacteria.',
            'The result is [[cond.multidrug-resistant-organisms|multidrug-resistant organisms]], fewer working drugs and side effects such as [[cond.c-difficile-infection|Clostridioides difficile infection]].',
          ],
        },
        {
          title: 'Stewardship: the right drug, only as long as needed',
          body: [
            '[[proc.antimicrobial-stewardship|Antimicrobial stewardship]] means programs and habits that keep antibiotics effective while treating patients well.',
            'Take cultures before starting when that does not dangerously delay treatment, so the result can guide later choices.',
            'Start empirically when needed, but review at 48–72 hours (an "antibiotic time-out"): is there infection, what did cultures show, can the drug be narrowed, switched from intravenous to oral, or stopped?',
            'Use the shortest effective duration and document the indication and planned stop date.',
            'Stewardship does not mean withholding antibiotics in [[cond.sepsis|sepsis]]: prompt broad treatment there is followed by deliberate narrowing.',
          ],
        },
        {
          title: 'Allergy labels',
          body: [
            'Many patients labeled "penicillin allergic" can safely take penicillins when the history is assessed. An unverified label pushes clinicians toward broader, less effective or more toxic alternatives.',
            'Clarify what happened, when and how severe; [[cond.drug-allergy|drug allergy]] evaluation can remove incorrect labels.',
          ],
        },
      ],
      checks: [
        check(L_ABX, 1, 'Antibiotics', 'recall', 1,
          'Which antibiotic group acts mainly on the bacterial cell wall?',
          [
            'Macrolides',
            'Aminoglycosides',
            'Fluoroquinolones',
            'Beta-lactams such as penicillins and cephalosporins',
          ],
          3,
          'Beta-lactams block cell-wall building; human cells have no cell wall. Macrolides and aminoglycosides act on the bacterial ribosome, and fluoroquinolones on DNA copying.',
          ['drug.antibiotic-classes'], [MICRO]),
        check(L_ABX, 2, 'Antimicrobial stewardship', 'decision', 2,
          'A patient started on broad intravenous antibiotics for presumed pneumonia is improving on day 3, and the sputum culture grew a fully susceptible organism. What is the best stewardship action?',
          [
            'Narrow the antibiotic to match the organism and consider switching to oral',
            'Continue the broad intravenous drug for the full course to be safe',
            'Add a second antibiotic to prevent resistance',
            'Stop all antibiotics immediately because the patient is better',
          ],
          0,
          'Reviewing at 48–72 hours and narrowing to the culture result is central to stewardship. Continuing broad therapy selects resistance; stopping abruptly may undertreat a confirmed infection.',
          ['proc.antimicrobial-stewardship', 'drug.antibiotic-classes', 'cond.pneumonia'], [STEWARD]),
        check(L_ABX, 3, 'Antimicrobial resistance', 'interpretation', 2,
          'How does an antibiotic course select for resistance in a patient\'s own bacteria?',
          [
            'The antibiotic changes human cells so they shelter bacteria',
            'It kills susceptible bacteria, so resistant survivors multiply in the space left',
            'It causes every bacterium to become resistant immediately',
            'Resistance only develops when the full course is not completed',
          ],
          1,
          'Antibiotics do not create resistance on demand; they remove susceptible competitors so resistant variants expand. Exposure itself selects resistance, which is why unnecessary courses and durations are avoided.',
          ['phys.antimicrobial-resistance', 'cond.multidrug-resistant-organisms'], [STEWARD, MICRO]),
      ],
      summary: [
        'Antibiotic classes target the cell wall, ribosome or DNA and folate pathways of bacteria; they do not treat viruses.',
        'Every course selects resistance; the right drug for the shortest effective time limits it.',
        'Stewardship: cultures first, review at 48–72 hours, narrow, switch to oral, stop, and check allergy labels.',
      ],
    },

    // 4 ─ vaccines and post-exposure prophylaxis
    {
      id: L_VACC,
      title: 'Vaccines and post-exposure prophylaxis',
      objectives: [
        'Compare the main vaccine types and what each presents to the immune system.',
        'Explain why live vaccines are generally avoided in significant immunosuppression and pregnancy.',
        'Describe post-exposure prophylaxis and why timing matters, using tetanus, rabies, hepatitis B and HIV as examples.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Teaching the immune system in advance',
          body: [
            'A vaccine gives the immune system a safe look at a pathogen\'s antigens so that it builds [[phys.immune-memory|memory]] without the disease. A later real exposure then meets a faster, larger [[phys.antibody-response|antibody response]].',
            'Main [[drug.vaccines|vaccine types]]: live attenuated (weakened organism that still replicates), inactivated (killed organism), subunit and conjugate (selected proteins or sugars, with sugars linked to a protein so T cells can help), toxoid (inactivated toxin) and mRNA (instructions for the body\'s own cells to make one protein).',
            'Live vaccines give strong, lasting immunity but can cause disease in people with weak T-cell immunity; they are generally avoided in significant immunosuppression and in pregnancy.',
            'Herd protection: when enough people are immune, transmission chains break and those who cannot be vaccinated are shielded.',
          ],
        },
        {
          title: 'Giving vaccines safely',
          body: [
            '[[proc.vaccination|Vaccine administration]] includes checking eligibility, contraindications and previous reactions, the correct route (most are [[proc.intramuscular-injection|intramuscular]]) and recording the product and batch.',
            'Anyone giving vaccines must be able to recognize and treat [[cond.anaphylaxis|anaphylaxis]], which is rare. Fainting after injection is more common and is why people are seated.',
            'Schedules, intervals and eligibility come from national immunization programs and change; this platform does not give them.',
          ],
        },
        {
          title: 'Post-exposure prophylaxis',
          body: [
            '[[proc.post-exposure-prophylaxis|Post-exposure prophylaxis]] is treatment given after an exposure to stop infection taking hold. It works best when started early.',
            'Tetanus: wound cleaning plus a vaccine booster, and tetanus immune globulin for tetanus-prone wounds in people not fully vaccinated ([[cond.tetanus|tetanus]]).',
            'Rabies: thorough wound washing, then vaccine and, for those never vaccinated, rabies immune globulin; it is effective before symptoms but not after.',
            'Hepatitis B: vaccine, with hepatitis B immune globulin in some situations ([[cond.viral-hepatitis|viral hepatitis]]).',
            'HIV: a course of [[drug.antiretroviral-therapy|antiretroviral drugs]] started as soon as possible, ideally within hours and no later than 72 hours after exposure, usually for 28 days, with [[proc.hiv-testing|HIV testing]] and follow-up ([[cond.hiv|HIV infection]]).',
          ],
        },
        {
          title: 'Active and passive protection',
          body: [
            'Vaccines give active immunity: the person\'s own memory cells, slow to start but long-lasting.',
            'Immune globulins and [[drug.intravenous-immunoglobulin|immunoglobulin]] give passive immunity: ready-made antibodies that act immediately but fade over weeks to months, leaving no memory.',
            'This is why post-exposure prophylaxis often combines both: antibodies to cover the gap while the vaccine builds memory.',
          ],
        },
      ],
      activity: {
        id: 'tool.antibody-vaccine-lab',
        prompt:
          'Place a primary dose and a booster, then add a passive antibody event. Compare the IgG traces: which rises faster, which lasts longer, and which leaves memory cells behind? Then compare a live and a subunit vaccine in the vaccine-type panel.',
      },
      checks: [
        check(L_VACC, 1, 'Vaccines', 'recall', 1,
          'Which vaccine type contains a weakened organism that can still replicate, and is therefore generally avoided in significant immunosuppression?',
          [
            'Toxoid',
            'Inactivated',
            'Live attenuated',
            'Subunit',
          ],
          2,
          'Live attenuated vaccines replicate, so they can cause illness in people with weak T-cell immunity. Toxoid, inactivated and subunit vaccines cannot replicate.',
          ['drug.vaccines', 'proc.vaccination'], [JANEWAY, MICRO]),
        check(L_VACC, 2, 'Post-exposure prophylaxis', 'decision', 2,
          'A health-care worker has a needlestick from a patient with untreated HIV. When should HIV post-exposure prophylaxis start?',
          [
            'Only if the worker\'s HIV test turns positive',
            'As soon as possible, ideally within hours and no later than 72 hours',
            'After six weeks, once antibody testing is reliable',
            'It is not needed after needlestick injuries',
          ],
          1,
          'Post-exposure prophylaxis works by stopping infection before it is established, so it is started as early as possible and is not recommended after 72 hours. Waiting for a positive test misses the window.',
          ['proc.post-exposure-prophylaxis', 'drug.antiretroviral-therapy', 'cond.hiv'], [HIV_ART]),
        check(L_VACC, 3, 'Vaccines', 'interpretation', 2,
          'Why is rabies immune globulin given together with rabies vaccine after a bite in someone never vaccinated?',
          [
            'The immune globulin gives immediate antibodies while the vaccine builds the person\'s own lasting immunity',
            'The immune globulin makes the vaccine replicate faster',
            'The vaccine alone works immediately, so the immune globulin is only for comfort',
            'The immune globulin replaces the need for wound washing',
          ],
          0,
          'Passive antibody acts at once but fades; active immunity from the vaccine takes time but lasts. Wound washing remains an essential first step.',
          ['proc.post-exposure-prophylaxis', 'phys.immune-memory', 'drug.intravenous-immunoglobulin'], [JANEWAY]),
      ],
      summary: [
        'Vaccine types differ in what they present; live vaccines are generally avoided in significant immunosuppression and pregnancy.',
        'Post-exposure prophylaxis must start early; HIV prophylaxis within 72 hours, ideally within hours.',
        'Vaccines give active, lasting immunity; immune globulins give immediate, temporary passive protection.',
      ],
    },

    // 5 ─ immunosuppressants and biologics
    {
      id: L_IMMSUP,
      title: 'Immunosuppressants and biologic therapies',
      objectives: [
        'Name the main groups of immunosuppressant drugs and the part of the immune response each targets.',
        'Explain the infection risks these drugs cause and why the signs of infection may be muted.',
        'Describe the screening done before biologic therapy and the safety points for patients taking these drugs.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Turning the immune system down on purpose',
          body: [
            '[[drug.immunosuppressants|Immunosuppressant drugs]] are used to prevent [[cond.transplant-rejection|transplant rejection]] and to control autoimmune and inflammatory diseases such as [[cond.systemic-lupus-erythematosus|lupus]], [[cond.rheumatoid-arthritis|rheumatoid arthritis]] and [[cond.inflammatory-bowel-disease|inflammatory bowel disease]].',
            '[[drug.systemic-corticosteroids|Corticosteroids]] act broadly, reducing cytokine production and the movement of white cells.',
            'Calcineurin inhibitors (tacrolimus, ciclosporin) block T-cell activation signals; blood levels are monitored and kidney toxicity and drug interactions are common concerns.',
            'Antimetabolites (mycophenolate, azathioprine, methotrexate) slow the dividing of lymphocytes and can also lower blood counts.',
          ],
        },
        {
          title: 'Biologic therapies',
          body: [
            '[[drug.monoclonal-antibodies|Monoclonal antibodies and other biologics]] block one target: a cytokine such as tumor necrosis factor, a cell marker such as CD20 on B cells, or a receptor.',
            'Each target has its own risks. Blocking tumor necrosis factor can reactivate latent [[cond.tuberculosis|tuberculosis]]; depleting B cells can reactivate hepatitis B and lower antibody levels.',
            'Before starting, patients are usually screened for latent tuberculosis and hepatitis B, and vaccinations are brought up to date, because live vaccines are generally avoided once treatment begins.',
          ],
        },
        {
          title: 'Infection in the suppressed patient',
          body: [
            'These drugs cause [[cond.secondary-immunodeficiency|acquired immunodeficiency]]. Common bacterial infections become more frequent and [[find.opportunistic-infections|opportunistic infections]] become possible.',
            'Signs can be muted: fever may be low or absent and inflammation less visible, especially on corticosteroids. Have a low threshold to assess and investigate.',
            'Long-term corticosteroids suppress the body\'s own cortisol; stopping them suddenly or failing to increase them during serious illness can cause [[cond.adrenal-insufficiency|adrenal insufficiency]].',
            'Do not stop a transplant patient\'s immunosuppressant on your own judgment during illness; seek advice from the treating team.',
          ],
        },
      ],
      checks: [
        check(L_IMMSUP, 1, 'Immunosuppressants', 'safety', 2,
          'Before a patient starts an anti-tumor necrosis factor biologic, which screening test is particularly important?',
          [
            'Allergy skin testing to penicillin',
            'Serum calcium',
            'Thyroid function tests',
            'Screening for latent tuberculosis',
          ],
          3,
          'Tumor necrosis factor helps keep tuberculosis contained in granulomas, so blocking it can reactivate latent infection. Hepatitis B screening is also usual before many biologics.',
          ['drug.monoclonal-antibodies', 'cond.tuberculosis'], [JANEWAY]),
        check(L_IMMSUP, 2, 'Immunosuppressants', 'interpretation', 2,
          'A patient on long-term prednisone has a temperature of 37.6 °C, feels unwell and has a cough. Why should this be taken seriously?',
          [
            'Corticosteroids blunt fever and inflammation, so a modest temperature may hide significant infection',
            'Corticosteroids cause fever, so infection is unlikely',
            'Corticosteroids prevent all bacterial infections',
            'A temperature below 38 °C excludes infection',
          ],
          0,
          'Steroids suppress the inflammatory response, so signs of infection are muted and opportunistic infection is possible. A low threshold for assessment is appropriate.',
          ['drug.systemic-corticosteroids', 'cond.secondary-immunodeficiency'], [JANEWAY]),
        check(L_IMMSUP, 3, 'Immunosuppressants', 'safety', 3,
          'A kidney transplant recipient on tacrolimus is vomiting and cannot keep tablets down. What is the safest action?',
          [
            'Stop all immunosuppressants until the vomiting settles',
            'Seek urgent advice from the transplant team about how to maintain immunosuppression',
            'Double the next dose to make up for missed tablets',
            'Replace tacrolimus with an over-the-counter anti-inflammatory',
          ],
          1,
          'Missed immunosuppressant doses risk rejection, and doubling risks toxicity; the transplant team guides alternatives and level monitoring. Many anti-inflammatory drugs can also harm the transplanted kidney.',
          ['drug.immunosuppressants', 'cond.transplant-rejection', 'proc.kidney-transplant'], [JANEWAY]),
      ],
      summary: [
        'Immunosuppressants include corticosteroids, calcineurin inhibitors, antimetabolites and targeted biologics.',
        'They raise infection risk, including opportunistic and reactivated infections, and blunt its signs.',
        'Screen for tuberculosis and hepatitis B before biologics, update vaccines first, and involve the prescribing team before changing therapy.',
      ],
    },

    // 6 ─ source control and line care
    {
      id: L_SOURCE,
      title: 'Source control and line care',
      objectives: [
        'Explain why some infections need drainage, removal or surgery in addition to antibiotics.',
        'List the elements of a central line insertion and maintenance bundle and the reason for each.',
        'Recognize a possible catheter-related bloodstream infection and the first steps.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'When antibiotics cannot reach',
          body: [
            'Antibiotics need blood flow to reach bacteria. Pus in an abscess, dead tissue, an obstructed organ or a colonized device sit beyond the reach of an effective antibiotic concentration.',
            '[[proc.source-control|Source control]] removes or drains the focus: draining a [[cond.skin-abscess|skin abscess]], relieving obstruction in [[cond.acute-cholangitis|cholangitis]] or an [[cond.obstructive-uropathy|obstructed infected kidney]], removing an infected catheter, or surgery for [[cond.necrotizing-soft-tissue-infection|necrotizing infection]].',
            'In [[cond.sepsis|sepsis]], guidelines advise identifying a source needing control quickly and performing it as soon as medically and logistically practical.',
            'The least invasive effective method is usually chosen first, such as image-guided drainage before open surgery.',
          ],
        },
        {
          title: 'Central lines: a direct route into the blood',
          body: [
            'A central venous catheter sits in a large vein near the heart. Its skin site and its hubs are pathways for skin bacteria into the bloodstream ([[proc.central-line-care|central venous catheter insertion and care]]).',
            'Insertion bundle: [[proc.hand-hygiene|hand hygiene]], full sterile barrier precautions (cap, mask, sterile gown, gloves and a large drape), chlorhexidine-alcohol skin preparation, choosing the best site (the femoral vein is generally avoided in adults when possible) and ultrasound guidance.',
            'Maintenance bundle: [[proc.aseptic-technique|aseptic technique]] for every access, scrubbing hubs before use, keeping dressings clean, dry and intact, and reviewing every day whether the line is still needed.',
            'The best prevention is removing a line as soon as it is no longer needed.',
          ],
        },
        {
          title: 'When a line may be infected',
          body: [
            'Suspect a catheter-related bloodstream infection with fever or [[find.rigors|rigors]] in a patient with a line, especially when symptoms start on flushing or infusing, or the site is red or discharging.',
            'Take paired [[lab.blood-culture|blood cultures]] (from the line and from a peripheral vein) before antibiotics when possible, and escalate for review.',
            'Whether to remove the line depends on the organism, the patient\'s condition and how essential the line is; removal is usual with sepsis, a tunnel or pocket infection, or certain organisms. Decisions are made with the senior team.',
          ],
        },
      ],
      checks: [
        check(L_SOURCE, 1, 'Source control', 'interpretation', 2,
          'Why do patients with a large abscess often fail to improve on antibiotics alone?',
          [
            'Abscesses are always caused by viruses',
            'Antibiotics are inactivated by fever',
            'Pus has no blood supply, so effective antibiotic concentrations do not reach the bacteria inside',
            'Antibiotics cannot enter the skin',
          ],
          2,
          'Abscess contents lack blood flow and contain many bacteria and debris, so drainage is needed. This is the principle behind source control in general.',
          ['proc.source-control', 'cond.skin-abscess'], [SSC, MICRO]),
        check(L_SOURCE, 2, 'Central line care', 'recall', 1,
          'Which action is part of the central line insertion bundle?',
          [
            'Chlorhexidine-alcohol skin preparation and full sterile barrier precautions',
            'Routine replacement of the line every three days',
            'Applying antibiotic ointment to every insertion site',
            'Choosing the femoral vein first in adults',
          ],
          0,
          'Maximal sterile barriers and chlorhexidine-alcohol skin preparation reduce contamination at insertion. Routine scheduled replacement is not recommended, and the femoral site is generally avoided in adults when another is suitable.',
          ['proc.central-line-care', 'proc.aseptic-technique'], [LINES]),
        check(L_SOURCE, 3, 'Central line care', 'decision', 2,
          'A patient develops rigors a few minutes after their central line is flushed. What is the most appropriate first response?',
          [
            'Continue using the line and recheck tomorrow',
            'Pull the line out immediately and discard it without cultures',
            'Give acetaminophen and document a reaction to the flush',
            'Assess for sepsis, take paired blood cultures from the line and a peripheral vein, and escalate',
          ],
          3,
          'Rigors on flushing suggest bacteria released from a colonized catheter. Paired cultures help confirm the line as the source and guide antibiotics; the decision to remove it is made with the senior team.',
          ['proc.central-line-care', 'lab.blood-culture', 'find.rigors'], [LINES]),
      ],
      summary: [
        'Antibiotics cannot sterilize pus, dead tissue, obstruction or infected devices; source control removes them.',
        'Central line bundles: hand hygiene, sterile barriers, chlorhexidine-alcohol, good site choice, careful access and daily review of need.',
        'Rigors on flushing suggest line infection: assess for sepsis, take paired cultures and escalate.',
      ],
    },
  ],
};

// ─── Course 6: Immunity and the rest of the body ────────────────────────────
const L_CIRC = `${BODY}.sepsis-and-the-circulation`;
const L_ORGANS = `${BODY}.sepsis-lungs-kidneys-brain`;
const L_CLOT = `${BODY}.infection-and-clotting`;
const L_AUTO = `${BODY}.autoimmunity-across-organ-systems`;
const L_TX = `${BODY}.transplantation-and-complications`;
const L_HOST = `${BODY}.diabetes-age-pregnancy`;

const integration: ModuleCourse = {
  id: BODY,
  system: 'lymphatic-immune',
  title: 'Immunity and the rest of the body',
  summary:
    'How immune responses reach every organ: sepsis acting on the circulation, lungs, kidneys, brain and clotting; autoimmunity across systems; transplantation; and how diabetes, age and pregnancy change defense.',
  audience:
    'Medical and nursing students, paramedics, emergency and critical care clinicians. Assumes the foundations and emergencies courses and basic cardiovascular and respiratory physiology.',
  level: 'advanced',
  prerequisites: ['lymphatic-immune.course.foundations', 'lymphatic-immune.course.emergencies'],
  sources: [SEPSIS3, SSC, ARDS, AKI, DIC, SLE, VASC, ADA, JANEWAY, OPENSTAX],
  review: 'draft',
  lessons: [
    // 1 ─ sepsis and the circulation
    {
      id: L_CIRC,
      title: 'Sepsis and the circulation',
      objectives: [
        'Explain the three main circulatory problems in sepsis: vasodilation, capillary leak and heart depression.',
        'Interpret lactate in sepsis without equating it simply with oxygen lack.',
        'Explain why fluids help some patients and harm others, and when vasopressors are added.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'A distributive shock',
          body: [
            'In [[cond.septic-shock|septic shock]], inflammatory mediators and nitric oxide relax the smooth muscle of arterioles. Vascular resistance falls, so blood pressure falls even if the heart pumps more.',
            'Veins dilate too, pooling blood and reducing return to the heart. Damaged [[anat.vascular-endothelium|endothelium]] leaks fluid into tissues, lowering circulating volume ([[phys.host-response-in-sepsis|the host response in sepsis]]).',
            'Early on, the skin may be warm and the pulse bounding ("warm shock"). This is different from [[cardiogenic-shock|cardiogenic shock]] and [[cond.hemorrhagic-shock|hemorrhagic shock]], where the skin is usually cool from the start.',
          ],
        },
        {
          title: 'The heart is involved too',
          body: [
            'Cytokines can temporarily weaken the heart muscle (septic cardiomyopathy), usually reversible if the patient survives.',
            'Some patients present cold and mottled with a low cardiac output, especially late or with pre-existing heart disease. Bedside ultrasound and trends guide the team.',
            'Fast heart rhythms such as [[atrial-fibrillation|atrial fibrillation]] are common in sepsis and can reduce output further.',
          ],
        },
        {
          title: 'Lactate and perfusion',
          body: [
            '[[lab.lactate|Lactate]] rises in sepsis partly because tissues are underperfused, but also because stress hormones speed up glycolysis and the liver clears lactate less well.',
            'A raised lactate therefore signals danger and is used to follow response, but it is not a direct measure of oxygen delivery. Capillary refill ([[proc.capillary-refill-test|capillary refill test]]), mental state and urine output are followed alongside it.',
          ],
        },
        {
          title: 'Fluids and vasopressors',
          body: [
            'Intravenous [[drug.crystalloids|crystalloid]] fluid restores volume lost to leak and pooling, and is the first step for hypoperfusion ([[proc.intravenous-fluid-therapy|intravenous fluid therapy]]).',
            'But leaky vessels let much of it escape into tissues, including the lungs. Fluid is given in assessed boluses, stopping when the patient no longer responds or shows [[find.fluid-overload|fluid overload]].',
            'If pressure stays low, a vasopressor restores vascular tone. [[norepinephrine|Norepinephrine]] is usually first; [[vasopressin]] may be added. These are given with continuous monitoring, usually in critical care.',
            'Misconception: "more fluid is always safer in sepsis." Excess fluid can worsen breathing, swelling and kidney function.',
          ],
        },
      ],
      activity: {
        id: 'tool.sepsis-screening-trainer',
        prompt:
          'Find a synthetic patient with low blood pressure and a raised lactate. Before choosing priorities, write down which signs suggest vasodilation and which suggest a failing heart, then check the feedback.',
      },
      checks: [
        check(L_CIRC, 1, 'Sepsis and the circulation', 'recall', 2,
          'What is the main reason blood pressure falls in early septic shock?',
          [
            'Blood loss from the gut',
            'Arteriolar dilation that lowers vascular resistance, with capillary leak',
            'Complete failure of the heart muscle in every patient',
            'Blockage of the large arteries by clot',
          ],
          1,
          'Septic shock is mainly a distributive shock: vessels dilate and leak. The heart can be depressed too, but not in every patient, and it is not the main mechanism early on.',
          ['cond.septic-shock', 'phys.host-response-in-sepsis', 'anat.vascular-endothelium'], [SSC, JANEWAY]),
        check(L_CIRC, 2, 'Sepsis and the circulation', 'interpretation', 3,
          'Why is a raised lactate in sepsis not proof that the tissues lack oxygen?',
          [
            'Because lactate is only produced by the kidneys',
            'Because lactate falls during infection',
            'Because stress hormones increase lactate production and the liver clears it less well, as well as poor perfusion',
            'Because lactate is measured only in venous blood',
          ],
          2,
          'Lactate in sepsis has several causes; it marks risk and is useful for following response but is not a direct oxygen-delivery measure. It is read with capillary refill, mental state and urine output.',
          ['lab.lactate', 'cond.septic-shock'], [SSC, SEPSIS3]),
        check(L_CIRC, 3, 'Sepsis and the circulation', 'decision', 3,
          'After several fluid boluses, a septic patient\'s blood pressure is still low, crackles have appeared at both lung bases and oxygen saturation is falling. What is the most appropriate direction?',
          [
            'Start or escalate a vasopressor such as norepinephrine with critical care involvement',
            'Give another large fluid bolus as quickly as possible',
            'Stop all monitoring as the patient is too unwell',
            'Give a diuretic and stop antibiotics',
          ],
          0,
          'Persistent hypotension despite fluid, now with signs of fluid overload, calls for vascular tone support rather than more fluid. Diuresis and stopping antibiotics would not treat the shock.',
          ['norepinephrine', 'find.fluid-overload', 'drug.crystalloids'], [SSC]),
      ],
      summary: [
        'Septic shock is mainly distributive: dilated, leaky vessels; the heart may also be depressed.',
        'Lactate marks danger and response but has several causes in sepsis.',
        'Fluids in assessed boluses for hypoperfusion; vasopressors (norepinephrine first) when pressure stays low.',
      ],
    },

    // 2 ─ sepsis and the lungs, kidneys and brain
    {
      id: L_ORGANS,
      title: 'Sepsis and the lungs, kidneys and brain',
      objectives: [
        'Explain how the same host response injures the lungs, kidneys and brain.',
        'Recognize acute respiratory distress syndrome, acute kidney injury and delirium as signs of sepsis-related organ dysfunction.',
        'Relate the organ systems scored in sepsis definitions to bedside observations.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'One response, many organs',
          body: [
            'The Sepsis-3 definition measures organ dysfunction with the SOFA score, which covers breathing, clotting, the liver, the circulation, the brain and the kidneys ([[cond.sepsis|sepsis]]).',
            'The mechanisms are shared: leaky capillaries, microscopic clots, low perfusion and cells that cannot use energy normally ([[phys.host-response-in-sepsis|the dysregulated host response]]). Which organ fails first varies between patients.',
          ],
        },
        {
          title: 'The lungs',
          body: [
            'Inflamed, leaky lung capillaries flood the air sacs with protein-rich fluid. This is [[cond.ards|acute respiratory distress syndrome]] (ARDS), and sepsis is one of its commonest causes.',
            'The patient breathes fast with falling oxygen levels despite supplemental oxygen ([[find.hypoxemia|hypoxemia]]); imaging shows shadowing in both lungs not explained by heart failure.',
            'Care includes [[drug.oxygen|oxygen]] and, when needed, [[proc.mechanical-ventilation|mechanical ventilation]] with protective, lower tidal volumes. Careful fluid balance matters because leaky lungs flood easily.',
          ],
        },
        {
          title: 'The kidneys',
          body: [
            'Sepsis is a leading cause of [[cond.acute-kidney-injury|acute kidney injury]]. Low perfusion contributes, but inflammation and microvascular changes inside the kidney can injure it even when blood flow is preserved.',
            'Watch the urine output ([[find.oliguria|oliguria]]) and [[lab.creatinine|creatinine]]; creatinine rises later than the injury itself.',
            'Review drugs that harm the kidneys or need dose changes, and avoid unnecessary nephrotoxins. Some patients need temporary dialysis.',
          ],
        },
        {
          title: 'The brain',
          body: [
            'Sepsis-associated encephalopathy shows as [[find.delirium|delirium]]: fluctuating attention, confusion, drowsiness or agitation. It may be the first sign, especially in older adults ([[find.altered-mental-status|altered mental status]]).',
            'Exclude other causes that need specific treatment: low glucose, low oxygen, [[cond.meningitis|meningitis]], drugs and electrolyte disturbances.',
            'Survivors can have lasting problems with memory, concentration, mood and strength; recovery continues long after discharge.',
          ],
        },
      ],
      activity: {
        id: 'tool.oxygen-delivery',
        prompt:
          'Reduce the arterial oxygen saturation and then the cardiac output, and see how each affects oxygen delivery. Relate this to a septic patient with both ARDS and a failing circulation.',
      },
      checks: [
        check(L_ORGANS, 1, 'Sepsis and organ dysfunction', 'interpretation', 2,
          'A septic patient breathing 15 L/min oxygen still has low saturations, and imaging shows shadowing in both lungs with normal heart function. What is the most likely cause?',
          [
            'Acute respiratory distress syndrome caused by sepsis',
            'Asthma',
            'Upper airway obstruction',
            'Cardiogenic pulmonary edema',
          ],
          0,
          'Sepsis is a common cause of ARDS, in which leaky capillaries flood the alveoli. Normal heart function makes cardiogenic edema less likely as the explanation.',
          ['cond.ards', 'cond.sepsis', 'find.hypoxemia'], [ARDS]),
        check(L_ORGANS, 2, 'Sepsis and organ dysfunction', 'recall', 2,
          'Which observation is often the earliest sign that sepsis is affecting the kidneys?',
          [
            'A rise in blood glucose',
            'A rash on the abdomen',
            'Pain over both kidneys',
            'A fall in urine output',
          ],
          3,
          'Urine output falls early, while creatinine rises later than the injury. Monitoring output hourly in a sick patient detects kidney involvement sooner.',
          ['cond.acute-kidney-injury', 'find.oliguria', 'lab.creatinine'], [AKI]),
        check(L_ORGANS, 3, 'Sepsis and organ dysfunction', 'safety', 2,
          'A patient with suspected sepsis becomes newly drowsy and confused. Which check should happen immediately alongside the sepsis assessment?',
          [
            'A sleep study',
            'Capillary blood glucose',
            'Allergy skin testing',
            'A memory questionnaire next week',
          ],
          1,
          'Delirium in sepsis is common, but low glucose is a quick-to-find, quick-to-treat cause of confusion that must be excluded. Low oxygen, drugs and meningitis are considered too.',
          ['find.delirium', 'proc.capillary-glucose-testing', 'cond.hypoglycemia'], [SEPSIS3]),
      ],
      summary: [
        'Sepsis injures organs through shared mechanisms: leak, microthrombi, low perfusion and cellular dysfunction.',
        'Lungs: ARDS. Kidneys: falling urine output then rising creatinine. Brain: delirium.',
        'Look for treatable causes of each organ\'s failure as well as treating the sepsis.',
      ],
    },

    // 3 ─ infection and clotting
    {
      id: L_CLOT,
      title: 'Infection and clotting',
      objectives: [
        'Explain how inflammation switches on clotting (immunothrombosis).',
        'Describe disseminated intravascular coagulation and its typical laboratory pattern.',
        'Recognize purpura fulminans and low platelets in infection as danger signs.',
      ],
      minutes: 12,
      sections: [
        {
          title: 'Clotting as a defense',
          body: [
            'Clotting and immunity evolved together. Clots can trap microbes and stop them spreading; this is called immunothrombosis.',
            'Inflamed monocytes and endothelium express tissue factor, which starts the [[phys.coagulation-cascade|coagulation cascade]]. Neutrophils release sticky webs of DNA (neutrophil extracellular traps) that catch bacteria and also activate [[anat.platelets|platelets]].',
            'At the same time, sepsis lowers the body\'s [[phys.natural-anticoagulants|natural anticoagulants]] such as protein C and antithrombin, and reduces clot breakdown.',
          ],
        },
        {
          title: 'When it spreads: DIC',
          body: [
            'In [[cond.disseminated-intravascular-coagulation|disseminated intravascular coagulation]] (DIC), clotting is activated throughout the small vessels. Microclots block blood flow to organs.',
            'Clotting factors and platelets are consumed, so the same patient can also bleed: from cannula sites, wounds, gums and the gut.',
            'Typical results: falling [[lab.platelet-count|platelet count]], prolonged [[lab.pt-inr|prothrombin time]], falling [[lab.fibrinogen|fibrinogen]] and high [[lab.d-dimer|D-dimer]]. The trend matters more than one value, and scoring systems combine them.',
            'Treatment is treating the cause (the infection) with support: blood products for bleeding or procedures, guided by specialists ([[drug.plasma-and-cryoprecipitate|plasma and cryoprecipitate]], [[drug.platelet-concentrate|platelets]]).',
          ],
        },
        {
          title: 'Purpura and low platelets',
          body: [
            'Purpura fulminans is rapidly spreading purple skin bleeding and skin death from clotting in skin vessels. It can occur in meningococcal sepsis and in [[cond.asplenia|asplenic patients]] with pneumococcal infection.',
            'A non-blanching rash ([[find.petechiae-and-purpura|petechiae or purpura]]) with fever is an emergency until proven otherwise.',
            '[[find.thrombocytopenia|Low platelets]] in a septic patient is a marker of severity. Other causes are considered too, including [[cond.heparin-induced-thrombocytopenia|heparin-induced thrombocytopenia]] and [[cond.thrombotic-thrombocytopenic-purpura|thrombotic thrombocytopenic purpura]], which are managed very differently.',
          ],
        },
      ],
      activity: {
        id: 'tool.coagulation-cascade-lab',
        prompt:
          'Trigger the cascade with tissue factor, then reduce the natural anticoagulants and the fibrinogen and platelet supply. Watch how clotting tests change and explain how one patient can both clot and bleed.',
      },
      checks: [
        check(L_CLOT, 1, 'Infection and clotting', 'interpretation', 2,
          'A patient with severe sepsis has a platelet count that has fallen from normal to well below the reference interval, a prolonged prothrombin time, low fibrinogen and a very high D-dimer. What pattern is this?',
          [
            'Iron deficiency',
            'A normal response to antibiotics',
            'Disseminated intravascular coagulation',
            'Isolated vitamin C deficiency',
          ],
          2,
          'Consumption of platelets and clotting factors with widespread fibrin formation and breakdown is the pattern of DIC. The trend over time and the clinical setting are as important as the values.',
          ['cond.disseminated-intravascular-coagulation', 'lab.d-dimer', 'lab.fibrinogen'], [DIC]),
        check(L_CLOT, 2, 'Infection and clotting', 'recall', 2,
          'How does inflammation in sepsis promote clotting?',
          [
            'By increasing protein C and antithrombin',
            'By removing all platelets from the circulation immediately',
            'By speeding up clot breakdown so clots cannot form',
            'By inducing tissue factor on monocytes and endothelium and lowering natural anticoagulants',
          ],
          3,
          'Tissue factor starts the cascade, neutrophil extracellular traps activate platelets, and natural anticoagulants and clot breakdown are reduced. The other options describe the opposite of what happens.',
          ['phys.coagulation-cascade', 'phys.natural-anticoagulants', 'cond.sepsis'], [DIC, JANEWAY]),
        check(L_CLOT, 3, 'Infection and clotting', 'safety', 1,
          'A febrile young adult has a spreading rash that does not fade when pressed with a glass. What is the right response?',
          [
            'Treat as a medical emergency: urgent senior review and immediate antibiotics per local protocol',
            'Prescribe an antihistamine and review in a week',
            'Wait for the rash to fade before deciding',
            'Treat as an allergic reaction only',
          ],
          0,
          'A non-blanching rash with fever can be meningococcal sepsis, which progresses within hours. It needs immediate escalation and antibiotics, not observation.',
          ['find.petechiae-and-purpura', 'cond.sepsis', 'cond.meningitis'], [SSC]),
      ],
      summary: [
        'Inflammation switches on clotting through tissue factor, neutrophil traps and loss of natural anticoagulants.',
        'DIC: microclots and bleeding together; falling platelets and fibrinogen, prolonged clotting times, high D-dimer.',
        'Fever with a non-blanching rash is an emergency; treat the cause and support with blood products when needed.',
      ],
    },

    // 4 ─ autoimmunity across the organ systems
    {
      id: L_AUTO,
      title: 'Autoimmunity across the organ systems',
      objectives: [
        'Explain autoimmunity as a failure of immune tolerance and name the main mechanisms.',
        'Distinguish organ-specific from systemic autoimmune diseases, with examples from several organ systems.',
        'Interpret a positive autoantibody test in its clinical context.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'When tolerance fails',
          body: [
            'The immune system normally removes or restrains lymphocytes that react to the body\'s own tissues ([[phys.immune-tolerance|immune tolerance]]), first in the [[anat.thymus|thymus]] and bone marrow and then in the tissues through regulatory T cells.',
            'Autoimmune disease arises when this fails, usually from a mix of genetic susceptibility and triggers such as infection, hormones or drugs.',
            'One proposed trigger is molecular mimicry: a microbe\'s antigen resembles a self-protein, so the response against the infection cross-reacts. [[cond.guillain-barre-syndrome|Guillain-Barré syndrome]] after some gut and respiratory infections is a well-known example.',
            'Many autoimmune diseases are more common in women, and several often cluster in the same person or family.',
          ],
        },
        {
          title: 'Organ-specific diseases',
          body: [
            'The attack targets one organ or cell type. Endocrine: [[cond.type-1-diabetes|type 1 diabetes]] (insulin-producing cells), [[cond.hyperthyroidism|Graves disease]] (stimulating thyroid antibodies) and autoimmune [[cond.hypothyroidism|hypothyroidism]].',
            'Nervous and muscular: [[cond.myasthenia-gravis|myasthenia gravis]] (antibodies to the acetylcholine receptor) and [[cond.multiple-sclerosis|multiple sclerosis]].',
            'Blood: [[cond.immune-thrombocytopenia|immune thrombocytopenia]] and [[cond.autoimmune-hemolytic-anemia|autoimmune hemolytic anemia]]. Gut: [[cond.celiac-disease|celiac disease]]. Skin: [[cond.psoriasis|psoriasis]] has a strong immune component.',
          ],
        },
        {
          title: 'Systemic diseases',
          body: [
            'Systemic diseases can affect many organs at once, often through immune complexes or inflamed blood vessels ([[phys.hypersensitivity-reactions|hypersensitivity types III and IV]]).',
            '[[cond.systemic-lupus-erythematosus|Systemic lupus erythematosus]] can involve skin, joints, kidneys ([[cond.glomerulonephritis|glomerulonephritis]]), blood cells, serosal linings and the brain.',
            '[[cond.systemic-vasculitis|Systemic vasculitis]] inflames vessels of a given size; small-vessel forms can damage the kidneys and lungs together. [[cond.rheumatoid-arthritis|Rheumatoid arthritis]] centers on joints but can involve lungs, eyes and vessels. [[cond.sarcoidosis|Sarcoidosis]], with granulomas of unknown cause, often involves lungs, lymph nodes, skin and eyes.',
          ],
        },
        {
          title: 'Reading the tests',
          body: [
            '[[find.positive-autoantibodies|Autoantibodies]] support a diagnosis but do not make it. Antinuclear antibodies, for example, are found at low levels in many healthy people, especially older adults.',
            'Tests are chosen to answer a clinical question, and a positive result is interpreted with the symptoms, examination and organ tests ([[lab.antigen-antibody-tests|antigen and antibody tests]]).',
            'Treatment usually involves [[drug.immunosuppressants|immunosuppressants]], [[drug.systemic-corticosteroids|corticosteroids]] or targeted [[drug.monoclonal-antibodies|biologics]], with their infection risks.',
          ],
        },
      ],
      checks: [
        check(L_AUTO, 1, 'Autoimmunity', 'interpretation', 2,
          'A 70-year-old with knee pain from osteoarthritis has a low-titer positive antinuclear antibody test and no other symptoms or abnormal findings. What is the best interpretation?',
          [
            'This confirms systemic lupus erythematosus',
            'The result needs immunosuppressive treatment',
            'Low-level antinuclear antibodies occur in many healthy people; without clinical features, this does not diagnose autoimmune disease',
            'The test should be repeated weekly until it becomes negative',
          ],
          2,
          'Autoantibodies are interpreted in clinical context, and low titers are common, especially with age. A diagnosis of lupus needs compatible clinical features and other findings.',
          ['find.positive-autoantibodies', 'cond.systemic-lupus-erythematosus'], [SLE]),
        check(L_AUTO, 2, 'Autoimmunity', 'recall', 1,
          'Which condition is an organ-specific autoimmune disease?',
          [
            'Systemic lupus erythematosus',
            'Myasthenia gravis',
            'Systemic vasculitis',
            'Sarcoidosis',
          ],
          1,
          'Myasthenia gravis targets the acetylcholine receptor at the neuromuscular junction. Lupus and vasculitis are systemic, and sarcoidosis is a multisystem granulomatous disease.',
          ['cond.myasthenia-gravis', 'phys.immune-tolerance'], [JANEWAY]),
        check(L_AUTO, 3, 'Autoimmunity', 'decision', 3,
          'A patient with known small-vessel vasculitis develops coughing up of blood and blood in the urine. Why is this urgent?',
          [
            'It suggests a simple urinary infection',
            'It is a common side effect of vaccination',
            'It is expected and needs no change in care',
            'It suggests active vasculitis affecting both lungs and kidneys, which can progress quickly to organ failure',
          ],
          3,
          'Small-vessel vasculitis can inflame lung and kidney capillaries together, causing bleeding into the lungs and glomerulonephritis. It needs urgent specialist assessment.',
          ['cond.systemic-vasculitis', 'cond.glomerulonephritis'], [VASC]),
      ],
      summary: [
        'Autoimmunity is failed tolerance, usually genes plus a trigger; molecular mimicry is one route.',
        'Organ-specific diseases hit one tissue; systemic ones (lupus, vasculitis) can involve many organs at once.',
        'Autoantibody results support but do not make a diagnosis.',
      ],
    },

    // 5 ─ transplantation
    {
      id: L_TX,
      title: 'Transplantation and its complications',
      objectives: [
        'Explain why the immune system rejects a transplanted organ and how matching and drugs reduce it.',
        'Distinguish rejection, graft-versus-host disease and infection as the main complications.',
        'Describe how the likely infections change with time after transplantation.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Self, non-self and matching',
          body: [
            'Tissue proteins, especially the HLA molecules (the human version of MHC), differ between people. T cells recognize a donor\'s HLA as foreign ([[phys.antigen-presentation|antigen presentation and MHC]]).',
            'Blood group (ABO) compatibility is checked for most solid organs, along with HLA typing and tests for pre-formed antibodies against the donor ([[tool.blood-typing-trainer|blood typing]]).',
            'Examples include [[proc.kidney-transplant|kidney transplantation]], [[heart-transplant|heart transplantation]] and [[proc.stem-cell-transplant|stem cell transplantation]].',
          ],
        },
        {
          title: 'Rejection',
          body: [
            '[[cond.transplant-rejection|Transplant rejection]] can be hyperacute (minutes, pre-formed antibodies; largely prevented by cross-matching), acute (weeks to months, T cells or antibodies) or chronic (gradual scarring of the graft vessels over years).',
            'Acute rejection may cause few symptoms; it is often found through organ tests such as a rising creatinine after a kidney transplant, and confirmed by biopsy.',
            'Lifelong [[drug.immunosuppressants|immunosuppressants]] reduce rejection. Missed doses are a common cause of rejection.',
          ],
        },
        {
          title: 'Graft-versus-host disease',
          body: [
            'After stem cell transplantation the new immune system comes from the donor. Donor T cells can attack the recipient: [[cond.graft-versus-host-disease|graft-versus-host disease]].',
            'It mainly affects the skin (rash), gut (diarrhea) and liver (jaundice), acutely or in a chronic form resembling autoimmune disease.',
          ],
        },
        {
          title: 'Infection over time',
          body: [
            'Infection risk follows a rough timeline. In the first month, infections are mostly related to surgery, lines and the hospital ([[cond.healthcare-associated-infection|healthcare-associated infection]]).',
            'From about one to six months, when immunosuppression is most intense, [[find.opportunistic-infections|opportunistic infections]] such as cytomegalovirus and Pneumocystis pneumonia become important; preventive drugs reduce them.',
            'Later, most infections are ordinary community ones, but opportunistic infections remain possible, especially after treatment for rejection.',
            'Fever, breathlessness or diarrhea in a transplant recipient warrants early contact with the transplant team; signs of infection can be muted ([[cond.secondary-immunodeficiency|immunosuppression]]).',
          ],
        },
      ],
      activity: {
        id: 'tool.blood-typing-trainer',
        prompt:
          'Work through several ABO and Rh compatibility examples. Then explain why ABO compatibility is checked before most solid organ transplants as well as before transfusion.',
      },
      checks: [
        check(L_TX, 1, 'Transplantation', 'recall', 2,
          'Which complication occurs when donor immune cells attack the recipient\'s tissues?',
          [
            'Graft-versus-host disease',
            'Hyperacute rejection',
            'Chronic rejection',
            'Anaphylaxis',
          ],
          0,
          'Graft-versus-host disease is mainly a complication of stem cell transplantation, where the donor supplies the immune system. Rejection is the reverse: the recipient attacks the graft.',
          ['cond.graft-versus-host-disease', 'proc.stem-cell-transplant'], [JANEWAY]),
        check(L_TX, 2, 'Transplantation', 'interpretation', 3,
          'Three months after a kidney transplant, a patient develops a dry cough, fever and breathlessness with low oxygen saturation. Which group of causes must be considered in particular?',
          [
            'Only seasonal allergies',
            'Hyperacute rejection',
            'Opportunistic infections such as Pneumocystis pneumonia or cytomegalovirus',
            'Graft-versus-host disease of the lung',
          ],
          2,
          'One to six months after transplant is the peak period for opportunistic infections. Hyperacute rejection happens within minutes to hours of surgery, and graft-versus-host disease is mainly a stem cell transplant complication.',
          ['find.opportunistic-infections', 'proc.kidney-transplant', 'cond.secondary-immunodeficiency'], [JANEWAY]),
        check(L_TX, 3, 'Transplantation', 'safety', 2,
          'A kidney transplant recipient\'s creatinine has risen, but she feels well. She admits missing several doses of her immunosuppressant. What is the main concern?',
          [
            'Dehydration only; no further action is needed',
            'Acute rejection, which may be silent and needs prompt transplant team review',
            'Graft-versus-host disease',
            'A harmless laboratory variation',
          ],
          1,
          'Missed immunosuppressant doses are a common cause of acute rejection, which often causes no symptoms and shows first in organ tests. Early review can protect the graft.',
          ['cond.transplant-rejection', 'drug.immunosuppressants', 'lab.creatinine'], [JANEWAY]),
      ],
      summary: [
        'HLA and blood group differences drive rejection; matching, cross-matching and immunosuppressants reduce it.',
        'Rejection (recipient attacks graft) differs from graft-versus-host disease (donor cells attack recipient).',
        'Infection risk changes over time: surgical and hospital early, opportunistic at one to six months, community later.',
      ],
    },

    // 6 ─ diabetes, age and pregnancy
    {
      id: L_HOST,
      title: 'Diabetes, age, pregnancy and immune defense',
      objectives: [
        'Explain how diabetes impairs defense and how infection can destabilize diabetes.',
        'Describe how immune aging changes the presentation of infection in older adults.',
        'Summarize how pregnancy changes immunity and why some infections are more severe in pregnancy.',
      ],
      minutes: 13,
      sections: [
        {
          title: 'Diabetes',
          body: [
            'High glucose impairs neutrophil movement and killing, and diabetes can also reduce blood flow and sensation in the feet. Together these explain severe foot infections ([[cond.diabetic-foot-ulcer|diabetic foot ulcer]]).',
            'Urinary infections, [[cond.cellulitis|cellulitis]] and some unusual infections are more common or more severe in [[cond.type-2-diabetes|diabetes]].',
            'Infection in turn raises stress hormones and glucose, and is a common trigger of [[cond.diabetic-ketoacidosis|diabetic ketoacidosis]] and [[cond.hyperosmolar-hyperglycemic-state|hyperosmolar hyperglycemic state]]. Look for an infection whenever glucose control suddenly worsens.',
          ],
        },
        {
          title: 'Older age',
          body: [
            'Immunosenescence (immune aging) reduces new T-cell production as the thymus shrinks, weakens responses to new antigens and lowers vaccine responses.',
            'Older adults with serious infection often present atypically: no fever or a low temperature, falls, new [[find.delirium|delirium]] or simply "off legs". Sepsis can be missed if fever is expected.',
            'Frailty, multiple medicines, catheters and swallowing difficulties add risk. Vaccines remain worthwhile; some are formulated specifically for older adults.',
          ],
        },
        {
          title: 'Pregnancy',
          body: [
            'Pregnancy adjusts immunity so that the fetus, which carries paternal antigens, is tolerated ([[phys.maternal-adaptations-to-pregnancy|maternal adaptations to pregnancy]]). This is a shift, not a simple weakening.',
            'Some infections are more severe in pregnancy, including [[cond.influenza|influenza]], [[cond.malaria|malaria]] and listeria infection. Maternal sepsis can progress quickly, and normal pregnancy changes (faster heart rate, lower blood pressure) can mask it.',
            'IgG antibodies cross the [[anat.placenta|placenta]], giving the newborn passive protection in the first months. This is one reason certain inactivated vaccines are recommended during pregnancy in national programs; live vaccines are generally avoided.',
          ],
        },
        {
          title: 'Putting it together',
          body: [
            'The same infection behaves differently depending on the host. Ask about diabetes, age and frailty, pregnancy, medicines and the spleen in every patient with a possible infection.',
            'The signs of infection may be blunted exactly in the patients at highest risk, so the threshold for assessment is lower.',
          ],
        },
      ],
      checks: [
        check(L_HOST, 1, 'Host factors', 'decision', 2,
          'A person with type 1 diabetes whose glucose has been stable is admitted with diabetic ketoacidosis. Besides treating the ketoacidosis, what should the team look for?',
          [
            'A precipitating infection, among other triggers such as missed insulin',
            'Nothing else; ketoacidosis occurs without cause',
            'An allergy to insulin as the usual trigger',
            'Excess exercise as the only possible cause',
          ],
          0,
          'Infection is a common trigger for diabetic ketoacidosis through stress hormones; missed insulin is another. Finding and treating the trigger is part of management.',
          ['cond.diabetic-ketoacidosis', 'cond.type-1-diabetes'], [ADA]),
        check(L_HOST, 2, 'Host factors', 'interpretation', 2,
          'An 88-year-old care home resident has become confused and has had two falls today. Temperature is 36.2 °C. Why should infection still be considered?',
          [
            'Because falls always mean infection',
            'Because infection never causes fever in older adults',
            'Because older adults often present with infection atypically, without fever, and with delirium or falls',
            'Because confusion is normal at this age',
          ],
          2,
          'Immune aging and frailty mean serious infection often presents with delirium, falls or reduced function rather than fever. Confusion is not a normal part of aging and needs a cause.',
          ['find.delirium', 'cond.sepsis'], [SSC, JANEWAY]),
        check(L_HOST, 3, 'Host factors', 'recall', 2,
          'How does a newborn receive antibody protection in the first months of life?',
          [
            'By making large amounts of IgG from birth',
            'By transfer of maternal IgG across the placenta during pregnancy',
            'By transfer of maternal IgM across the placenta',
            'Newborns have no antibodies until vaccinated',
          ],
          1,
          'IgG is the antibody class actively transported across the placenta, giving passive immunity that fades over months. IgM does not cross the placenta in meaningful amounts.',
          ['anat.placenta', 'anat.antibody-structure', 'phys.maternal-adaptations-to-pregnancy'], [JANEWAY, OPENSTAX]),
      ],
      summary: [
        'Diabetes weakens neutrophils and blood supply; infection can trigger ketoacidosis or a hyperosmolar state.',
        'Older adults often present with delirium or falls rather than fever.',
        'Pregnancy shifts immunity, makes some infections more severe and passes maternal IgG to the baby.',
      ],
    },
  ],
};

export const PART: ModuleCourse[] = [emergencies, prevention, integration];

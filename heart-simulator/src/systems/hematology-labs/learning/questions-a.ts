import type { Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

/**
 * Hematology and laboratory question bank, part A: blood and marrow, red cells and iron, white cells, hemostasis,
 * blood groups, laboratory principles and sampling. Every keyed answer rests on the canonical page(s) in `refs`
 * (draft: awaiting clinical review). Numbers are illustrative teaching values, not any laboratory's intervals.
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
): Question => ({ id: `hematology-labs.q.${slug}`, topic, type, stem, options, answer, explanation, refs, ...(roles ? { roles } : {}), difficulty, sources });

const BLOOD = 'Blood and marrow';
const RED = 'Red cells, hemoglobin and iron';
const WHITE = 'White cells';
const HEMO = 'Hemostasis and clotting tests';
const GROUPS = 'Blood groups';
const PRINCIPLES = 'Laboratory principles';
const SAMPLING = 'Sampling and preanalytical errors';

const OPENSTAX = 'src.openstax-ap2e';
const TIETZ = 'src.tietz';
const AABB = 'src.aabb-technical-manual';
const SAMPLE = 'src.venous-sampling-eflm-2018';

const SAMPLERS: PlatformRole[] = ['nursing-student', 'emt', 'paramedic', 'er-nurse', 'er-doctor', 'medical-student'];

export const PART: Question[] = [
  // ─── Blood and marrow (4) ─────────────────────────────────────────────────
  q(
    'serum-versus-plasma', BLOOD, 'recall', 1,
    'A sample left to clot in a plain tube is spun down, and the fluid above the cells is removed. How does this fluid (serum) differ from plasma?',
    ['Serum still contains fibrinogen; plasma does not', 'Serum contains the red cells; plasma does not', 'Serum is plasma in which fibrinogen and other clotting factors have been used up by clotting', 'There is no difference; the two words mean the same fluid'],
    2,
    'Plasma is the liquid part of unclotted blood; serum is what is left after the blood has clotted, so fibrinogen and several clotting factors have been consumed. This is why clotting tests need anticoagulated plasma, not serum ([[anat.blood-composition]]).',
    ['anat.blood-composition', 'anat.plasma-proteins'], [OPENSTAX],
  ),
  q(
    'albumin-oncotic-pressure', BLOOD, 'recall', 1,
    'Which plasma protein provides most of the oncotic (colloid osmotic) pressure that holds water inside the blood vessels?',
    ['Fibrinogen', 'Albumin', 'Immunoglobulin G', 'Transferrin'],
    1,
    '[[lab.albumin|Albumin]] is the most abundant plasma protein and is made by the [[anat.liver|liver]]; it provides most of the oncotic pressure, so a very low albumin can contribute to edema. Fibrinogen is a clotting protein and immunoglobulins are antibodies.',
    ['anat.plasma-proteins', 'lab.albumin'], [OPENSTAX],
  ),
  q(
    'adult-marrow-sites', BLOOD, 'recall', 1,
    'In a healthy adult, where does most blood cell production take place?',
    ['The liver and spleen', 'The shafts of the long bones of the arms and legs', 'The lymph nodes', 'The red marrow of the pelvis, vertebrae, sternum and ribs'],
    3,
    'After childhood, red (active) [[anat.bone-marrow|marrow]] is found mainly in the flat bones and vertebrae, while the shafts of long bones fill with fatty yellow marrow. The liver and spleen make blood cells before birth and may resume in some marrow diseases ([[phys.hematopoiesis]]).',
    ['anat.bone-marrow', 'phys.hematopoiesis', 'proc.bone-marrow-biopsy'], [OPENSTAX],
  ),
  q(
    'stem-cell-self-renewal', BLOOD, 'recall', 2,
    'Which property defines a hematopoietic stem cell?',
    ['It can both renew itself and give rise to every blood cell line', 'It is committed to making only red cells', 'It is found mainly in circulating blood rather than marrow', 'It has no nucleus and cannot divide'],
    0,
    'A [[anat.hematopoietic-stem-cells|hematopoietic stem cell]] can copy itself and also differentiate into myeloid and lymphoid progenitors, which is what makes [[proc.stem-cell-transplant|stem cell transplantation]] able to rebuild the whole marrow. Cells committed to one line are progenitors, not stem cells.',
    ['anat.hematopoietic-stem-cells', 'phys.hematopoiesis', 'proc.stem-cell-transplant'], [OPENSTAX],
  ),

  // ─── Red cells, hemoglobin and iron (9) ───────────────────────────────────
  q(
    'erythropoietin-source', RED, 'recall', 1,
    'Erythropoietin, the hormone that drives red cell production, is made mainly by which organ in adults?',
    ['The liver', 'The bone marrow itself', 'The kidney', 'The spleen'],
    2,
    'Cells of the kidney sense low oxygen delivery and release erythropoietin, which stimulates the marrow ([[phys.erythropoiesis]]). This is why [[cond.chronic-kidney-disease|chronic kidney disease]] commonly causes anemia and why [[drug.erythropoiesis-stimulating-agents|erythropoiesis-stimulating agents]] are used there.',
    ['phys.erythropoiesis', 'cond.chronic-kidney-disease', 'drug.erythropoiesis-stimulating-agents'], [OPENSTAX],
  ),
  q(
    'red-cell-lifespan', RED, 'recall', 1,
    'About how long does a normal red blood cell circulate, and where are old cells mainly removed?',
    ['About 10 days; removed in the lungs', 'About 120 days; removed by macrophages, mainly in the spleen', 'About 1 year; removed by the kidneys', 'About 30 days; removed in the bone marrow'],
    1,
    'A red cell has no nucleus, cannot repair itself and lasts about 120 days; macrophages, mainly in the [[anat.spleen|spleen]], remove ageing cells and recycle their iron ([[phys.red-cell-lifecycle]]). Ten days is closer to the lifespan of a platelet.',
    ['phys.red-cell-lifecycle', 'anat.red-blood-cells', 'anat.spleen'], [OPENSTAX],
  ),
  q(
    'hemolysis-lab-pattern', RED, 'interpretation', 2,
    'Which set of results fits red cells being destroyed faster than normal (hemolysis)?',
    ['Low reticulocytes, low LDH, high haptoglobin', 'High conjugated bilirubin only, with normal LDH and haptoglobin', 'Low unconjugated bilirubin, low LDH, normal reticulocytes', 'High reticulocytes, high LDH, high unconjugated bilirubin, low haptoglobin'],
    3,
    'Broken red cells release [[lab.ldh|LDH]] and hemoglobin; [[lab.haptoglobin|haptoglobin]] binds free hemoglobin and is used up, heme becomes unconjugated [[lab.bilirubin|bilirubin]], and a healthy marrow responds with more [[lab.reticulocyte-count|reticulocytes]]. No single marker is specific, so the pattern is read together ([[panel.hemolysis]]).',
    ['panel.hemolysis', 'phys.red-cell-lifecycle', 'lab.haptoglobin', 'lab.reticulocyte-count', 'phys.bilirubin-metabolism'], [TIETZ],
  ),
  q(
    'hepcidin-blocks-iron', RED, 'recall', 2,
    'Hepcidin, a hormone made by the liver, rises in inflammation. What does it do to iron?',
    ['It increases iron absorption from the duodenum', 'It converts stored iron into hemoglobin', 'It blocks ferroportin, trapping iron in gut cells and macrophages', 'It increases iron loss in the urine'],
    2,
    'Hepcidin causes ferroportin, the cell iron exporter, to be internalised and degraded, so less dietary iron enters the blood and macrophages hold on to recycled iron ([[phys.iron-metabolism]]). This is the core mechanism of [[cond.anemia-of-chronic-disease|anemia of chronic disease]].',
    ['phys.iron-metabolism', 'cond.anemia-of-chronic-disease'], [OPENSTAX, TIETZ],
  ),
  q(
    'ferritin-acute-phase', RED, 'interpretation', 3,
    'A patient with active rheumatoid arthritis has a microcytic anemia and a ferritin within the laboratory\'s reference interval. Why does this ferritin not fully exclude iron deficiency?',
    ['Ferritin is only measurable in men', 'Ferritin is an acute-phase protein and can rise with inflammation despite low iron stores', 'Ferritin falls, rather than rises, when iron stores are full', 'Ferritin measures the iron inside red cells, not stores'],
    1,
    'A low [[lab.ferritin|ferritin]] strongly suggests iron deficiency, but inflammation raises ferritin, so a "normal" value can hide it. [[lab.transferrin-saturation|Transferrin saturation]] and the clinical picture help, and cut-offs used in inflammation differ between guidelines ([[panel.iron-studies]]).',
    ['lab.ferritin', 'panel.iron-studies', 'cond.iron-deficiency-anemia', 'cond.anemia-of-chronic-disease'], [TIETZ, 'src.iron-deficiency-bsg-2021'],
  ),
  q(
    'b12-intrinsic-factor-ileum', RED, 'recall', 2,
    'Vitamin B12 absorption depends on which combination?',
    ['Bile salts and absorption in the duodenum', 'Intrinsic factor from the stomach and absorption in the terminal ileum', 'Hepcidin and absorption in the jejunum', 'Folate and absorption in the colon'],
    1,
    'Gastric parietal cells make intrinsic factor, which carries B12 to receptors in the terminal ileum ([[phys.b12-and-folate-metabolism]]). Autoimmune loss of intrinsic factor (pernicious anemia) or removal of the ileum therefore causes [[cond.megaloblastic-anemia|B12 deficiency]].',
    ['phys.b12-and-folate-metabolism', 'cond.megaloblastic-anemia', 'lab.vitamin-b12'], [OPENSTAX],
  ),
  q(
    'folate-alone-masks-b12', RED, 'safety', 3,
    'A patient has a macrocytic anemia, numb feet and an unsteady gait. Why should vitamin B12 deficiency be excluded or treated before folic acid is given alone?',
    ['Folic acid causes iron overload', 'Folic acid makes the anemia worse in B12 deficiency', 'Folic acid raises the platelet count dangerously', 'Folic acid can correct the anemia while the nerve damage of B12 deficiency progresses'],
    3,
    'Folate can partly restore DNA synthesis and improve the blood count, but it does not correct the neurological effects of B12 deficiency, which may become permanent ([[cond.megaloblastic-anemia]]). Numbness and poor balance are warnings of that nerve involvement ([[lab.vitamin-b12]], [[lab.folate]]).',
    ['cond.megaloblastic-anemia', 'phys.b12-and-folate-metabolism', 'lab.vitamin-b12', 'lab.folate'], [TIETZ],
  ),
  q(
    'fetal-hemoglobin-composition', RED, 'recall', 2,
    'How does fetal hemoglobin (HbF) differ from the main adult hemoglobin (HbA)?',
    ['HbF has two beta chains and a lower oxygen affinity', 'HbF contains no iron', 'HbF has two gamma chains instead of beta chains and a higher oxygen affinity', 'HbF is found only in white cells'],
    2,
    'HbA is two alpha and two beta chains; HbF is two alpha and two gamma chains, and binds oxygen more tightly, which helps the fetus take oxygen from maternal blood ([[anat.hemoglobin-molecule]]). Raising HbF is how [[drug.hydroxyurea|hydroxyurea]] reduces sickling.',
    ['anat.hemoglobin-molecule', 'drug.hydroxyurea', 'cond.sickle-cell-disease'], [OPENSTAX],
  ),
  q(
    'low-reticulocytes-production-problem', RED, 'interpretation', 2,
    'An adult has a hemoglobin well below the reference interval and a low reticulocyte count. What does the low reticulocyte count point to?',
    ['The marrow is not producing enough red cells', 'Red cells are being destroyed in the circulation', 'Recent brisk bleeding with a healthy marrow response', 'A spurious result caused by platelet clumping'],
    0,
    'Reticulocytes are young red cells; when anemia is present, a healthy marrow raises them, as in bleeding or hemolysis. A low count in anemia suggests reduced production, for example from iron, B12 or folate lack or marrow failure ([[lab.reticulocyte-count]], [[find.anemia]]). Very recent bleeding may not yet show a rise.',
    ['lab.reticulocyte-count', 'find.anemia', 'phys.erythropoiesis', 'cond.aplastic-anemia'], [TIETZ],
  ),

  // ─── White cells (3) ──────────────────────────────────────────────────────
  q(
    'neutrophils-most-numerous', WHITE, 'recall', 1,
    'In a typical adult white cell differential, which cell type is the most numerous?',
    ['Lymphocytes', 'Neutrophils', 'Monocytes', 'Eosinophils'],
    1,
    'Neutrophils normally make up the largest share of circulating white cells in adults, with lymphocytes second; young children can have relatively more lymphocytes ([[anat.leukocyte-lineages]], [[lab.wbc-differential]]). Neutrophils are the first-line defence against bacteria.',
    ['anat.leukocyte-lineages', 'lab.wbc-differential'], [OPENSTAX],
  ),
  q(
    'left-shift-meaning', WHITE, 'interpretation', 2,
    'A differential report describes a "left shift" with many band forms. What does this most often indicate?',
    ['A spurious result from a hemolyzed sample', 'Vitamin B12 deficiency', 'Allergy or parasitic infection', 'Release of immature neutrophils, often in response to bacterial infection or severe inflammation'],
    3,
    'Bands are young neutrophils; the marrow releases them early when demand is high, as in bacterial infection or [[cond.sepsis|sepsis]] ([[lab.wbc-differential]]). Very immature cells (blasts) in the blood are different and raise concern for [[cond.acute-leukemia|acute leukemia]].',
    ['lab.wbc-differential', 'anat.leukocyte-lineages', 'cond.sepsis'], [TIETZ],
  ),
  q(
    'eosinophilia-causes', WHITE, 'recall', 2,
    'Which group of causes is most typical of a raised eosinophil count?',
    ['Bacterial pneumonia and sepsis', 'Iron deficiency and blood loss', 'Allergic disease, parasitic infection and drug reactions', 'Viral infections such as infectious mononucleosis'],
    2,
    'Eosinophils take part in allergic responses and defence against parasites, and drug reactions can also raise them ([[anat.leukocyte-lineages]]). Bacterial infection typically raises neutrophils, and viral infection often raises lymphocytes ([[lab.wbc-differential]]).',
    ['anat.leukocyte-lineages', 'lab.wbc-differential'], [OPENSTAX, TIETZ],
  ),
  // ─── Hemostasis and clotting tests (8) ────────────────────────────────────
  q(
    'aspirin-lasts-platelet-life', HEMO, 'interpretation', 2,
    'Why does the antiplatelet effect of a single dose of aspirin last for days after the drug has left the blood?',
    ['Aspirin is stored in fat and released slowly', 'Aspirin permanently damages the bone marrow', 'Aspirin irreversibly blocks platelet cyclooxygenase, and platelets cannot make new enzyme', 'Aspirin lowers the platelet count for about a week'],
    2,
    'Platelets have no nucleus, so once [[aspirin]] has irreversibly blocked cyclooxygenase they make less thromboxane for the rest of their roughly 7–10-day life; function returns as new [[anat.platelets|platelets]] are released ([[phys.primary-hemostasis]]). The platelet count itself is not lowered.',
    ['anat.platelets', 'phys.primary-hemostasis', 'aspirin', 'anat.megakaryocytes'], [OPENSTAX],
  ),
  q(
    'von-willebrand-factor-roles', HEMO, 'recall', 2,
    'Von Willebrand factor has two main jobs in hemostasis. Which pair is correct?',
    ['It converts fibrinogen to fibrin and dissolves clots', 'It inhibits thrombin and activates protein C', 'It makes platelets in the marrow and stores iron', 'It anchors platelets to exposed collagen and carries factor VIII in plasma'],
    3,
    'Von Willebrand factor bridges platelets to damaged vessel wall, especially where blood flow is fast, and protects [[anat.coagulation-factors|factor VIII]] from breakdown ([[phys.primary-hemostasis]]). That is why [[cond.von-willebrand-disease|von Willebrand disease]] causes mucosal bleeding and can lower factor VIII.',
    ['phys.primary-hemostasis', 'anat.coagulation-factors', 'cond.von-willebrand-disease', 'anat.vascular-endothelium'], [OPENSTAX, 'src.vwd-diagnosis-2021'],
  ),
  q(
    'pt-inr-tests-factor-vii', HEMO, 'recall', 2,
    'The prothrombin time (PT, reported as the INR) is most sensitive to deficiency of which factor, and is used to monitor which drug?',
    ['Factor VIII; unfractionated heparin', 'Factor VII; warfarin', 'Factor XII; aspirin', 'Von Willebrand factor; apixaban'],
    1,
    'The [[lab.pt-inr|PT]] tests the extrinsic and common pathways and is most sensitive to factor VII, which has the shortest half-life of the vitamin K-dependent factors, so it is used to monitor [[warfarin]] ([[phys.coagulation-cascade]]). Liver disease and vitamin K deficiency also prolong it.',
    ['lab.pt-inr', 'phys.coagulation-cascade', 'warfarin', 'find.prolonged-clotting-times'], [TIETZ],
  ),
  q(
    'isolated-aptt-hemarthrosis', HEMO, 'interpretation', 2,
    'A boy who takes no medicines has a swollen, painful knee after minor trauma. Platelet count and PT are normal; the aPTT is prolonged. Which condition fits best?',
    ['Immune thrombocytopenia', 'Vitamin K deficiency', 'Hemophilia A or B', 'Disseminated intravascular coagulation'],
    2,
    'Bleeding into a joint with an isolated prolonged [[lab.aptt|aPTT]] suggests deficiency of factor VIII or IX, as in [[cond.hemophilia|hemophilia]]; [[lab.factor-assays|factor assays]] confirm it. Vitamin K deficiency and DIC prolong the PT as well, and ITP lowers the platelet count with a normal aPTT.',
    ['cond.hemophilia', 'lab.aptt', 'lab.factor-assays', 'find.prolonged-clotting-times', 'find.abnormal-bleeding'], [TIETZ, 'src.hemophilia-wfh-2020'],
  ),
  q(
    'vitamin-k-dependent-proteins', HEMO, 'recall', 1,
    'Which proteins need vitamin K to become functional?',
    ['Factors II, VII, IX and X, and proteins C and S', 'Factors V, VIII and XIII only', 'Fibrinogen and von Willebrand factor', 'Antithrombin and plasminogen'],
    0,
    'Vitamin K allows the liver to finish making factors II, VII, IX and X and the natural anticoagulants protein C and protein S ([[anat.coagulation-factors]], [[phys.natural-anticoagulants]]). [[warfarin|Warfarin]] blocks vitamin K recycling, and [[drug.vitamin-k|vitamin K]] reverses it slowly.',
    ['anat.coagulation-factors', 'phys.natural-anticoagulants', 'drug.vitamin-k', 'warfarin'], [OPENSTAX, TIETZ],
  ),
  q(
    'd-dimer-from-plasmin', HEMO, 'recall', 1,
    'D-dimer is a fragment produced when which process acts on which substance?',
    ['Thrombin acting on fibrinogen', 'Antithrombin acting on factor Xa', 'Macrophages breaking down red cells', 'Plasmin breaking down cross-linked fibrin'],
    3,
    'During [[phys.fibrinolysis|fibrinolysis]], plasmin digests fibrin that has been cross-linked by factor XIII, releasing D-dimer. A raised [[lab.d-dimer|D-dimer]] therefore shows that clot has formed and is being broken down somewhere, not where or why.',
    ['phys.fibrinolysis', 'lab.d-dimer'], [TIETZ],
  ),
  q(
    'heparin-needs-antithrombin', HEMO, 'recall', 2,
    'Unfractionated heparin works mainly by strengthening which natural anticoagulant?',
    ['Protein C', 'Antithrombin', 'Tissue plasminogen activator', 'Thrombomodulin'],
    1,
    '[[heparin|Heparin]] binds antithrombin and greatly speeds its inhibition of thrombin and factor Xa ([[phys.natural-anticoagulants]]). Protein C is activated by the thrombin–thrombomodulin complex and is the pathway that [[cond.thrombophilia|factor V Leiden]] resists.',
    ['phys.natural-anticoagulants', 'heparin', 'cond.thrombophilia'], [OPENSTAX, TIETZ],
  ),
  q(
    'virchow-triad-components', HEMO, 'recall', 1,
    'Virchow\'s triad describes the conditions that favor venous thrombosis. Which three does it include?',
    ['Fever, anemia and thrombocytopenia', 'Hypertension, smoking and high cholesterol', 'Slow or static blood flow, vessel wall injury and increased blood clotting tendency', 'Dehydration, infection and low platelets'],
    2,
    'Stasis (for example immobility or a long flight), endothelial injury (surgery, trauma) and hypercoagulability (cancer, pregnancy, [[cond.thrombophilia|thrombophilia]]) together explain most [[cond.deep-vein-thrombosis|deep vein thrombosis]] risk ([[phys.virchow-triad]]). The second option lists arterial risk factors.',
    ['phys.virchow-triad', 'cond.deep-vein-thrombosis', 'cond.thrombophilia', 'anat.vascular-endothelium'], [OPENSTAX],
  ),

  // ─── Blood groups (2) ─────────────────────────────────────────────────────
  q(
    'group-a-has-anti-b', GROUPS, 'recall', 1,
    'A person is blood group A. Which antigen is on their red cells and which antibody is normally in their plasma?',
    ['A antigen and anti-A antibody', 'B antigen and anti-A antibody', 'No antigen and both antibodies', 'A antigen and anti-B antibody'],
    3,
    'People naturally make antibodies against the ABO antigens they lack, so group A has A antigen and anti-B in the plasma ([[phys.blood-groups]]). Giving group B or AB red cells to this person could cause an acute hemolytic [[cond.transfusion-reactions|transfusion reaction]].',
    ['phys.blood-groups', 'cond.transfusion-reactions', 'tool.blood-typing-trainer'], [AABB],
  ),
  q(
    'ab-plasma-universal', GROUPS, 'interpretation', 2,
    'For plasma transfusion, which ABO group of donor plasma can be given to a recipient of any ABO group?',
    ['Group O plasma', 'Group AB plasma', 'Group A plasma', 'Group B plasma'],
    1,
    'AB plasma contains neither anti-A nor anti-B, so it will not attack any recipient\'s red cells; the rule is the reverse of red cells, where group O is the emergency choice ([[phys.blood-groups]], [[drug.plasma-and-cryoprecipitate]]). Group O plasma contains both antibodies.',
    ['phys.blood-groups', 'drug.plasma-and-cryoprecipitate', 'tool.blood-typing-trainer'], [AABB],
  ),

  // ─── Laboratory principles (3) ────────────────────────────────────────────
  q(
    'reference-interval-healthy-outside', PRINCIPLES, 'interpretation', 2,
    'A reference interval is commonly set to include the central 95 % of results from a healthy reference group. What follows for a healthy person who has many tests?',
    ['Every result outside the interval means disease', 'Results inside the interval rule out disease', 'Some results will fall just outside the interval by chance alone', 'The interval applies to every laboratory and population'],
    2,
    'By definition about 1 in 20 healthy results lies outside a central-95 % interval, so the more tests ordered, the more likely a minor "abnormal" result is ([[phys.reference-intervals]]). Intervals also differ between laboratories, methods and populations, and a value inside one does not exclude disease.',
    ['phys.reference-intervals'], [TIETZ],
  ),
  q(
    'sensitive-test-rules-out', PRINCIPLES, 'interpretation', 2,
    'A test with very high sensitivity but low specificity returns a negative result. How is it most useful?',
    ['It confirms the disease', 'It has no value unless it is positive', 'It shows the disease is severe', 'It makes the disease unlikely, especially when the pre-test probability is low'],
    3,
    'High sensitivity means few false negatives, so a negative result helps rule a condition out; low specificity means a positive result is often false ([[phys.sensitivity-and-specificity]]). [[lab.d-dimer|D-dimer]] in [[cond.deep-vein-thrombosis|suspected deep vein thrombosis]] is the classic example.',
    ['phys.sensitivity-and-specificity', 'lab.d-dimer', 'cond.deep-vein-thrombosis'], [TIETZ, 'src.dvt-wells-2003'],
  ),
  q(
    'ppv-falls-with-prevalence', PRINCIPLES, 'interpretation', 3,
    'The same test, with unchanged sensitivity and specificity, is moved from a specialist clinic to screening of the general population, where the disease is much rarer. What happens to its positive predictive value?',
    ['It rises', 'It falls', 'It stays the same, because it depends only on the test', 'It becomes equal to the sensitivity'],
    1,
    'Predictive values depend on how common the disease is in the people tested: when the disease is rare, more of the positives are false, so the positive predictive value falls ([[phys.sensitivity-and-specificity]]). Sensitivity and specificity themselves are properties of the test.',
    ['phys.sensitivity-and-specificity', 'phys.reference-intervals'], [TIETZ],
  ),

  // ─── Sampling and preanalytical errors (6) ────────────────────────────────
  q(
    'edta-contamination-pattern', SAMPLING, 'interpretation', 2,
    'A well patient\'s chemistry sample shows a very high potassium and a very low calcium. The sample was drawn after a purple-top (EDTA) tube. What is the most likely explanation?',
    ['Acute kidney injury', 'Tumor lysis syndrome', 'Carryover of potassium EDTA anticoagulant into the chemistry tube', 'Hypoparathyroidism'],
    2,
    'Potassium EDTA adds potassium and binds calcium, so contamination produces this impossible-looking pair in a patient who is clinically well ([[find.spurious-results]]). Following the [[proc.order-of-draw|order of draw]], with EDTA after serum and heparin tubes, prevents it; repeat the sample before acting.',
    ['find.spurious-results', 'proc.order-of-draw', 'dev.blood-collection-tubes', 'lab.potassium', 'lab.calcium'], [SAMPLE, TIETZ], SAMPLERS,
  ),
  q(
    'underfilled-citrate-tube', SAMPLING, 'safety', 2,
    'A light-blue citrate tube for clotting tests is only half full. What is the expected effect on the result?',
    ['Too much citrate for the plasma volume can falsely prolong the PT and aPTT', 'The platelet count will be falsely high', 'The results will be accurate because the anticoagulant is liquid', 'The potassium will be falsely low'],
    0,
    'Citrate tubes are designed for a fixed blood-to-anticoagulant ratio (about 9 to 1); underfilling leaves excess citrate, which can falsely prolong [[lab.pt-inr|PT]] and [[lab.aptt|aPTT]] ([[dev.blood-collection-tubes]], [[find.prolonged-clotting-times]]). Most laboratories reject underfilled tubes.',
    ['dev.blood-collection-tubes', 'find.prolonged-clotting-times', 'find.spurious-results', 'panel.coagulation'], [SAMPLE, TIETZ], SAMPLERS,
  ),
  q(
    'pseudothrombocytopenia-clumps', SAMPLING, 'decision', 2,
    'An analyzer reports a very low platelet count in a person with no bleeding, and the film shows platelet clumps. What is the sensible next step?',
    ['Transfuse platelets now', 'Start treatment for immune thrombocytopenia', 'Accept the result, since analyzers are rarely wrong', 'Repeat the count in a different anticoagulant tube, such as citrate, and review the film'],
    3,
    'Some people\'s platelets clump in EDTA, so the analyzer undercounts them (pseudothrombocytopenia); a [[lab.blood-smear|blood film]] and a repeat in another anticoagulant usually show a normal count ([[find.spurious-results]], [[find.thrombocytopenia]]). Treating the number would be harmful.',
    ['find.spurious-results', 'find.thrombocytopenia', 'lab.platelet-count', 'lab.blood-smear', 'tool.cbc-smear-trainer'], [TIETZ],
  ),
  q(
    'fist-clenching-potassium', SAMPLING, 'safety', 1,
    'During venipuncture, which practice is most likely to give a falsely high potassium?',
    ['Using a 21-gauge needle in an antecubital vein', 'Repeated fist clenching with a long-applied tourniquet', 'Labeling the tube at the bedside', 'Letting the alcohol dry before puncture'],
    1,
    'Forearm muscle activity releases potassium, and prolonged tourniquet time and a traumatic draw add hemolysis, both raising the measured [[lab.potassium|potassium]] ([[find.spurious-results]]). Good [[proc.venipuncture|venipuncture]] technique avoids repeated clenching and releases the tourniquet promptly.',
    ['proc.venipuncture', 'find.spurious-results', 'lab.potassium', 'hyperkalemia'], [SAMPLE, TIETZ], SAMPLERS,
  ),
  q(
    'drip-arm-dilution', SAMPLING, 'safety', 1,
    'A patient has an IV infusion of saline with glucose running into the left forearm. Where should a blood sample be drawn?',
    ['From the same vein just above the cannula, for convenience', 'Through the running cannula without stopping it', 'From the other arm, or below the infusion site if no other site is possible, per local policy', 'From any vein, since infusions do not affect results'],
    2,
    'Blood drawn above an infusion can be diluted or contaminated, producing spurious results such as a falsely high [[lab.glucose|glucose]] ([[find.spurious-results]]). Choose the other arm where possible ([[anat.venous-access-sites]], [[proc.venipuncture]]); local policy covers sampling from lines.',
    ['proc.venipuncture', 'anat.venous-access-sites', 'find.spurious-results', 'proc.peripheral-iv-cannulation'], [SAMPLE], SAMPLERS,
  ),
  q(
    'label-at-bedside', SAMPLING, 'safety', 1,
    'Which practice best prevents a sample being attributed to the wrong patient (wrong blood in tube)?',
    ['Positively identify the patient with at least two identifiers and label the tubes at the bedside, in their presence', 'Pre-label tubes at the nurses\' station before going to the patient', 'Label tubes later in a batch with other patients\' samples', 'Rely on the bed number written on the request form'],
    0,
    'Wrong blood in tube is dangerous, especially for [[lab.type-and-screen|group and screen]] samples before transfusion; active identification and labeling at the bedside are central safeguards ([[proc.order-of-draw]], [[proc.blood-transfusion]]). Bed numbers change and pre-labeled tubes are easily mixed up.',
    ['proc.order-of-draw', 'proc.blood-transfusion', 'lab.type-and-screen'], [SAMPLE, AABB], SAMPLERS,
  ),
];

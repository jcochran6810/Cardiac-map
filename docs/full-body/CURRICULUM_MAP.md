# Curriculum map

Courses, lessons and the roles they are written for, per module, and the specialty pathways across them. Counted from
the source on 2026-12-06. Every course is `draft` (AI-written, AI-checked, no clinician review).

Each module lesson: 2–4 objectives, teaching sections with inline links to the canonical pages, an activity in a tool or
page, 3 check questions, a summary. Roles come from each course's `audience` text; "everyone" courses assume no
clinical background. Cases carry role tags (typical scope only: what a role may do varies by jurisdiction and protocol).

## Cardiovascular — CardioSim (released)

Unchanged: 8 courses, 47 simulator cases, rhythm trainer, quiz; see `heart-simulator/README.md`.

## Respiratory (preview) — `heart-simulator/src/systems/respiratory/learning/`

| Course | Level | Prerequisite | Lessons |
| --- | --- | --- | --- |
| The airway and lungs | foundation | — | 6: path of air · larynx and airway protection · bronchial tree and lobes · pleura, chest wall, diaphragm · alveolus and the blood–gas barrier · two circulations and nerves |
| Breathing and gas exchange | core | Airway and lungs | 7: ventilation and volumes · dead space · diffusion · perfusion and V/Q · shunt vs V/Q mismatch · oxygen transport · CO2 transport and control of breathing |
| Assessing breathing | foundation | Airway and lungs | 6: look first · listening · pulse oximetry · capnography · peak flow and spirometry · chest imaging |
| Blood gases and acid–base | core | Gas exchange | 7: the sample · pH and buffer · four disorders · compensation · anion gap · oxygenation · six steps |
| Respiratory emergencies | core | Assessing breathing | 8: first minute · asthma attack · COPD exacerbation · anaphylaxis · airway obstruction · pneumothorax · heart–lung emergencies · opioids and carbon monoxide |
| Oxygen therapy and ventilatory support | advanced | Gas exchange, Blood gases | 7: oxygen as a drug · choosing a device · bag-mask and adjuncts · non-invasive ventilation · what a ventilator does · reading the ventilator · lung protection and alarms |

41 lessons, 123 check questions.

**Cases (10):** asthma deterioration · COPD exacerbation · tension pneumothorax · anaphylaxis · acute pulmonary edema ·
opioid hypoventilation · pulmonary embolism · pneumonia with sepsis · ARDS on the ventilator · smoke inhalation.

**Question bank (110)** by topic: airway anatomy 8 · lungs, pleura, chest wall 8 · ventilation and volumes 7 · gas
exchange and V/Q 10 · O2 and CO2 transport 7 · acid–base and blood gases 10 · signs and symptoms 5 · asthma and COPD 10 ·
infection 6 · pleural disease and chest trauma 8 · emergencies 10 · respiratory failure and ARDS 7 · chronic and other
lung disease 5 · oxygen, airway and ventilation 9.

**Tools:** blood-gas trainer · ventilator lab · spirometry lab · oxygen delivery trainer · lung sounds.

Roles addressed: general learner, nursing student, medical student, EMT, paramedic, ER nurse, ER doctor, respiratory
therapist. Pediatric, pregnancy and neonatal respiratory care are out of scope for now and say so where they come up.

## The ten new modules — `heart-simulator/src/systems/<id>/learning/`

Every module has the same six-course shape: a foundation course for everyone, four core courses (assessment, common
conditions, emergencies, diagnostics and treatment — hematology puts its emergencies course at advanced level) and an
advanced course linking the system to the rest of the body. Totals: 60 courses, 369 lessons, 1,107 lesson checks,
100 cases, 709 bank questions, 30 tools.

Role abbreviations: **All** = everyone including general learners · **Stu** = nursing and medical students ·
**EMS** = EMTs and paramedics · **RN** = nurses · **MD** = physicians / doctors in training · **Sr** = senior students
and practising clinicians.

### Nervous (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: how the nervous system is built and signals | foundation | 6 | All |
| Assessing the neurological patient | core | 6 | Stu, clinicians of every role |
| Common neurological conditions | core | 6 | Stu, clinicians of every role |
| Neurological emergencies | core | 6 | EMS, RN, Stu, MD |
| Neurological diagnostics and treatment | core | 6 | RN, paramedics, Stu, MD |
| The nervous system and the rest of the body | advanced | 7 | Paramedics, RN, Sr, MD |

37 lessons · 111 checks · 10 cases · 70 bank questions · tools: GCS and pupil trainer, stroke localization lab, dermatome and reflex lab.

### Renal / urinary (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: the kidney and urinary tract | foundation | 6 | All |
| Assessing kidney function and fluid status | core | 6 | Stu, EMS, RN, MD |
| Common kidney and urinary conditions | core | 6 | Stu, EMS, RN, MD |
| Renal and electrolyte emergencies | core | 6 | Stu, EMS, emergency staff |
| Renal diagnostics and treatment | core | 6 | Stu, paramedics, ward and emergency staff |
| The kidney and the rest of the body | advanced | 7 | Sr (general learners can follow) |

37 lessons · 111 checks · 10 cases · 70 bank questions · tools: nephron transport lab, fluid and sodium lab, urinalysis trainer.

### Digestive (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: the digestive tract, liver and pancreas | foundation | 6 | All |
| Assessing the abdomen | core | 6 | Stu, clinicians of every role |
| Common digestive conditions | core | 6 | Stu, clinicians of every role |
| Digestive emergencies | core | 7 | EMS, RN, Stu, MD |
| Digestive diagnostics and treatment | core | 6 | RN, paramedics, Stu, junior MD |
| The gut, the liver and the rest of the body | advanced | 6 | RN, paramedics, Stu, MD |

37 lessons · 111 checks · 10 cases · 70 bank questions · tools: liver panel interpreter, GI bleed triage trainer, abdominal pain map.

### Muscular (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: how muscle is built and contracts | foundation | 6 | All |
| Assessing muscle and strength | core | 6 | Stu, clinicians from EMT to physician |
| Common muscle and tendon conditions | core | 6 | Stu, clinicians of every role |
| Muscle emergencies | core | 6 | Clinical learners from EMT to physician |
| Muscle diagnostics and treatment | core | 6 | Stu, RN, paramedics, MD |
| Muscle and the rest of the body | advanced | 6 | Sr, RN, paramedics, MD |

36 lessons · 108 checks · 10 cases · 79 bank questions · tools: muscle action explorer, rhabdomyolysis trend lab, neuromuscular junction lab.

### Skeletal (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: bones, joints and the spine | foundation | 6 | All |
| Assessing bone and joint problems | core | 6 | EMS, RN, Stu, junior clinicians |
| Common bone and joint conditions | core | 7 | RN, paramedics, Stu, junior clinicians, interested general learners |
| Orthopedic emergencies | core | 7 | EMS, RN, Stu, junior MD |
| Orthopedic diagnostics and treatment | core | 6 | Stu, paramedics, emergency RN, junior MD |
| The skeleton and the rest of the body | advanced | 6 | Paramedics, RN, Stu, junior MD |

38 lessons · 114 checks · 10 cases · 70 bank questions · tools: fracture description trainer, limb neurovascular exam trainer, bone remodeling lab.

### Integumentary (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: the structure and work of the skin | foundation | 6 | All |
| Assessing skin and wounds | core | 6 | Stu, nursing, paramedicine, emergency and general medicine |
| Common skin conditions | core | 6 | Stu, nursing, paramedicine, medicine |
| Skin emergencies | core | 6 | EMS, RN, Stu, MD |
| Skin diagnostics and treatment | core | 6 | RN, paramedics, Stu, junior MD |
| The skin and the rest of the body | advanced | 6 | Stu, paramedics, emergency RN and MD |

36 lessons · 108 checks · 10 cases · 70 bank questions · tools: burn surface-area trainer, wound and pressure-injury staging trainer, skin lesion describer.

### Endocrine (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: hormones and feedback | foundation | 6 | All |
| Assessing the endocrine patient | core | 6 | Stu, EMS, RN |
| Common endocrine conditions | core | 6 | Stu, RN, paramedics, MD in training |
| Endocrine emergencies | core | 7 | EMS, RN, Stu, emergency clinicians |
| Endocrine diagnostics and treatment | core | 6 | RN, Stu, paramedics, diabetes educators |
| Hormones and the rest of the body | advanced | 6 | Stu, paramedics, emergency and critical care clinicians |

37 lessons · 111 checks · 10 cases · 70 bank questions · tools: glucose–insulin lab, thyroid axis lab, DKA trainer.

### Lymphatic / immune (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: lymph, lymphoid organs and immune cells | foundation | 6 | All |
| Assessing infection and immune problems | core | 6 | EMT, Stu onward |
| Common infections and immune conditions | core | 6 | EMT, Stu onward |
| Immune and infection emergencies | core | 6 | EMS, RN, Stu, emergency clinicians |
| Preventing and treating infection | core | 6 | Stu, RN, EMS, anyone in clinical areas |
| Immunity and the rest of the body | advanced | 6 | Stu, paramedics, emergency and critical care clinicians |

36 lessons · 108 checks · 10 cases · 70 bank questions · tools: immune response timeline, antibody and vaccine lab, sepsis screening trainer.

### Reproductive (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: reproductive anatomy and hormones | foundation | 7 | All (anatomy by organ, any gender) |
| Reproductive and sexual health assessment | core | 6 | Stu, clinicians from EMT to physician |
| Common reproductive conditions | core | 6 | Stu, primary, urgent and emergency clinicians |
| Pregnancy and birth in outline | core | 6 | EMT to medical student |
| Reproductive and obstetric emergencies | core | 6 | EMS, RN, MD in training |
| Reproduction and the rest of the body | advanced | 6 | Paramedics, RN, medical students, MD |

37 lessons · 111 checks · 10 cases · 70 bank questions · tools: menstrual cycle hormone lab, pregnancy physiology timeline, fetal monitoring trainer.

### Hematology & Laboratory Medicine (preview)

| Course | Level | Lessons | Written for |
| --- | --- | --- | --- |
| Foundations: blood and how it is made | foundation | 6 | All |
| Laboratory principles and safe sampling | core | 6 | Anyone who orders, takes, transports or reads blood tests |
| Reading the blood count and clotting tests | core | 6 | Stu, paramedics, RN, junior MD |
| Common blood conditions | core | 6 | Stu, paramedics, clinicians who read a CBC |
| Hematological emergencies | advanced | 7 | Paramedics, emergency and ward RN, medical students, junior MD |
| Transfusion, anticoagulation and blood across the body | advanced | 7 | RN, paramedics, medical students, MD |

38 lessons · 114 checks · 10 cases · 70 bank questions · tools: CBC and smear trainer, coagulation cascade lab,
blood typing and crossmatch trainer (plus the Lab Explorer over 93 tests and 10 panels).

### Roles in module cases

Across the 100 module cases, the roles tagged most often are ER nurse (98 cases), ER doctor (97), medical student (92),
nursing student (83), paramedic (69) and EMT (50); general learner 27, respiratory therapist 8. Cath lab roles and
cardiologist remain CardioSim's.

## Specialty pathways (34) — `src/platform/registry/specialties.ts`, `specialtyCurated.ts`

A pathway is a curated route through canonical pages of the modules (never a copy). All 34 are *preview*.
"Systems" are the modules the pathway draws on; "Pages" is the number of curated pages (CardioSim, platform and lab
pages included).

| Pathway | Group | Systems | Pages |
| --- | --- | --- | --- |
| Cardiology | Organ-system | cardiovascular, respiratory, renal | 47 |
| Neurology | Organ-system | nervous, cardiovascular | 40 |
| Pulmonology | Organ-system | respiratory, cardiovascular | 52 |
| Nephrology | Organ-system | renal, cardiovascular, endocrine, hematology-labs | 46 |
| Urology | Organ-system | renal, reproductive | 41 |
| Gastroenterology | Organ-system | digestive, hematology-labs | 40 |
| Hepatology | Organ-system | digestive, hematology-labs, nervous | 45 |
| Endocrinology | Organ-system | endocrine, renal, cardiovascular | 47 |
| Dermatology | Organ-system | integumentary, lymphatic-immune | 40 |
| Hematology | Cross-system | hematology-labs, lymphatic-immune, cardiovascular | 51 |
| Oncology | Cross-system | hematology-labs, lymphatic-immune, digestive, respiratory, reproductive, integumentary | 42 |
| Infectious disease | Cross-system | lymphatic-immune, respiratory, hematology-labs | 45 |
| Immunology / Allergy | Cross-system | lymphatic-immune, respiratory, integumentary | 40 |
| Rheumatology | Cross-system | skeletal, muscular, lymphatic-immune, integumentary | 40 |
| Emergency medicine / EMS | Acute care | cardiovascular, respiratory, nervous, renal, digestive, lymphatic-immune | 49 |
| Critical care | Acute care | respiratory, cardiovascular, renal, nervous, hematology-labs | 40 |
| Anesthesiology | Acute care | respiratory, cardiovascular, nervous | 46 |
| Toxicology | Acute care | nervous, cardiovascular, respiratory, renal, digestive | 41 |
| Trauma | Acute care | skeletal, muscular, cardiovascular, respiratory, nervous | 42 |
| General surgery | Surgery & musculoskeletal | digestive, integumentary, lymphatic-immune | 38 |
| Orthopedics | Surgery & musculoskeletal | skeletal, muscular, nervous | 38 |
| Sports medicine | Surgery & musculoskeletal | muscular, skeletal, cardiovascular, respiratory | 35 |
| Physical medicine / Rehabilitation | Surgery & musculoskeletal | muscular, skeletal, nervous, respiratory | 32 |
| Radiology | Diagnostics | respiratory, skeletal, nervous, digestive, cardiovascular | 35 |
| Pathology / Laboratory medicine | Diagnostics | hematology-labs, lymphatic-immune | 37 |
| Psychiatry | Mind & behavior | nervous, endocrine | 31 |
| Psychology | Mind & behavior | nervous | 25 |
| Obstetrics | Life stages & prevention | reproductive, cardiovascular, endocrine, hematology-labs | 39 |
| Gynecology | Life stages & prevention | reproductive, endocrine | 38 |
| Reproductive medicine | Life stages & prevention | reproductive, endocrine | 34 |
| Pediatrics | Life stages & prevention | respiratory, cardiovascular, nervous, skeletal | 38 |
| Geriatrics | Life stages & prevention | cardiovascular, nervous, renal, skeletal | 36 |
| Genetics | Life stages & prevention | hematology-labs, cardiovascular, respiratory | 27 |
| Preventive medicine | Life stages & prevention | cardiovascular, respiratory, endocrine, lymphatic-immune | 34 |

1,351 curated page slots in total (the knowledge graph's 1,351 `teaches` relations). Some pathways curate pages from modules outside their listed systems (for example
Oncology and Trauma draw on nine or ten modules); the "Systems" column is the pathway's declared focus. Pathways are
not courses: they have no lessons or scores of their own, and pediatrics, geriatrics and pregnancy content within the
modules is limited (most pages are written for adults and say so).

## Curriculum backlog

Concepts authors wanted a page for are collected in `CONTENT_LINK_REGISTER.md` ("Known gaps") and, with reviewer
questions, in `CLINICAL_REVIEW_QUEUE.md`.

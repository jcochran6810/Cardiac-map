# Authoring guide — full-body platform content

How every article, lab definition, flowchart and lesson for the full-body expansion is written. People and AI
authors follow the same rules. The contracts are in `heart-simulator/src/platform/**/types.ts`; the tests in
`heart-simulator/tests/platform-content.test.ts` and `tests/impact-graphs.test.ts` enforce most of this.

## 1. Ground rules (clinical safety)

1. **Education only.** Nothing is real-time decision support, a diagnostic device or a patient-specific dose
   calculator. Patients are synthetic.
2. **Write only well-established facts** that agree with the sources you cite. No invented statistics, no numerical
   probabilities, no survival rates, no fabricated scans, organisms, susceptibilities, contraindications or doses.
3. **Doses:** give a dose only when it is a widely standardised adult dose you are certain of and it teaches something
   (e.g. IM epinephrine for adult anaphylaxis). Otherwise write "per local protocol / the drug label". Never
   extrapolate adult doses to children, pregnancy or renal impairment.
4. **Possible is not inevitable.** Say "can", "may", "in severe cases". Do not imply every patient gets every
   complication, or that every condition affects every system.
5. **Adult, US educational baseline** unless `population` says otherwise. Say when a point differs in pregnancy,
   children, older adults or kidney disease, or that it is outside the page's scope.
6. **Review status is `draft`.** A qualified human reviewer moves content forward; software and AI authors cannot.
7. **Sources:** cite only ids that exist in `heart-simulator/src/platform/sources/register.ts`. If a page needs a
   source that is not there, name the real document in your hand-off note — never invent an id or a citation.
8. **One canonical page per concept.** Before writing about a concept, check the id lists
   (`src/platform/knowledge/ids.ts`, and CardioSim's `STRUCTURE_IDS`, `CONDITION_IDS`, `PROCEDURE_IDS`,
   `MEDICATION_IDS` in `src/types/content.ts`). If a page exists, link to it; do not restate its facts differently.
   CardioSim owns, among others: `pulmonary-embolism`, `hyperkalemia`, `cardiogenic-shock`, `hfref`, `hfpef`,
   `cardiac-tamponade`, `aortic-dissection`, `albuterol`, `epinephrine`, `methylprednisolone`, `naloxone`,
   `magnesium-sulfate`, `furosemide`, `nitroglycerin`, `heparin`, `alteplase`, `ketamine`, `etomidate`, `propofol`,
   `rocuronium`, `succinylcholine`, `diphenhydramine`, `cpap-niv`, `rapid-sequence-intubation`, `ecmo-cannulation`.

## 2. Language

Plain words first; the technical term in brackets or right after. Short, self-contained bullets (one idea each,
normally under 240 characters). American spelling. Units always written. No "simply", no jokes, no emoji.

## 3. Inline links (Wikipedia-style)

Text is plain strings with typed links — no HTML:

- `[[cond.asthma]]` → shows the target's title
- `[[cond.asthma|asthma attack]]` → shows your words
- `[[lab.potassium#interferences|a hemolysed sample]]` → opens a section

Rules: link the **first relevant mention in each section** of every concept that has a page (conditions, anatomy,
physiology, findings, labs, drugs, procedures, equipment, tools, CardioSim pages); link clinically meaningful phrases,
not every repeated word; never link a page to itself; never link an ambiguous abbreviation (write it out); prefer a
precise section anchor when the point is specific. A page needs at least three links; most have ten or more.
Every link target must exist (tests fail otherwise). Concepts that deserve a page but have none: leave unlinked and
list them in your hand-off note (they become curriculum backlog, never fake links).

## 4. Articles (`Article` in `src/platform/content/types.ts`)

- `id`: from the canonical list. `group`: the heading it is listed under (e.g. "Airway", "Lungs and pleura",
  "Obstructive disease", "Infection", "Emergencies", "Oxygen delivery", "Bedside tests").
- `aliases`: abbreviations, lay terms, spellings people search for.
- `summary`: 40–320 characters of plain text — it is also the link preview.
- `sections`: the required section ids for the kind, in order (see `CONDITION_SECTIONS`, `ANATOMY_SECTIONS`,
  `PHYSIOLOGY_SECTIONS`, `DRUG_SECTIONS`, `PROCEDURE_SECTIONS` (also devices), `FINDING_SECTIONS`); 3–8 bullets each.
  Suggested titles — condition: Overview · Pathophysiology · Signs & symptoms (`presentation`) · Differential ·
  Diagnostics · Management · Complications · Pearls. Anatomy: Overview · Structure · Function · Clinical relevance.
  Physiology: Overview · Mechanism · Numbers to know · Clinical relevance. Drug: Overview · Mechanism · Indications ·
  Contraindications · Adverse effects · Monitoring. Procedure / device: Overview · Indications · Contraindications ·
  How it works · Complications · Role limits. Finding: Overview · Mechanism · Causes · Assessment.
- **Management** names the approach and its reasons, by setting (prehospital, emergency department, ward / ICU), with
  red-flag escalation — not a protocol. `role-limits` says who may do what, and that the page does not replace
  supervised training.
- `redFlags` (conditions): findings that demand immediate escalation.
- `roleNotes`: one sentence each for the roles the topic matters to (`general`, `nursing-student`, `medical-student`,
  `emt`, `paramedic`, `er-nurse`, `er-doctor`, `respiratory-therapist`, …), each inside that role's scope.
- `relations`: typed, directed edges to other canonical ids — the knowledge graph. Use the precise relation
  (`may-cause`, `causes`, `complication-of`, `differential-of`, `suggests`, `treats`, `contraindicated-in`,
  `measures`, `monitors`, `compensates-for`, `part-of`, `supplies`, `located-in`, `prerequisite-of`, `used-in`,
  `see-also`) with a few words of `context`. Read them forwards only: "X treats Y" never implies the inverse.
  A condition lists its key findings (`may-cause`), differentials (`differential-of`), complications, the tests that
  measure it and the treatments (a drug or procedure page `treats` the condition — put that edge on the treatment's
  page, or use `see-also` from the condition). 5–15 relations per page.
- `sources`: the register ids the page was written from. `review: 'draft'`.

## 5. Lab definitions (`LabTestDefinition` in `src/platform/labs/types.ts`)

- One canonical definition per test. `systemIds` always includes `hematology-labs`, plus the organ systems that
  interpret it.
- `intervals`: **illustrative** typical adult intervals for teaching, each with its `context` (adult, adult female,
  adult male, pregnancy …), unit and source. Real intervals belong to each laboratory, assay and population — never
  present one as universal. Keep a reference interval apart from a diagnostic threshold, treatment target, critical
  value or decision limit (`limits`, in words, with a source).
- `conversion`: only a factor you can derive (molar mass) — give the `basis`. Assay-specific results (troponin, enzyme
  activities in U/L, INR, most immunoassays) get `noConversionReason` instead.
- Fill every teaching field: what is measured (`summary`), `indications`, `preanalytical` (tube, order of draw,
  hemolysis, timing, transport), `high` / `low` (mechanisms and differential causes, with links), `interferences`,
  `limitations`, `context` (age, pregnancy, sex-related physiology, altitude, timing, medications), `trends`,
  `related` ids. No diagnosis from one isolated value.

## 6. Multisystem flowcharts (`ConditionImpactGraph` in `src/platform/impact/types.ts`)

One condition-specific graph per condition — never a stock graph. Start at the primary condition or trigger; show
mechanisms, affected systems, compensation (helpful and harmful), findings, complications and relevant lab changes.
Edges are directional with a causal verb. `causes` only for established causation; `associated` when causation is not
established; `conditional` (with `qualifiers`) for outcomes that happen only in some circumstances. The `overview`
tier is the concise default; `advanced` adds cellular physiology, signs and lab trends. Localised conditions get a
small graph and a `localizedReason`. No probabilities. Link nodes (`refs`) to canonical pages and lab tests.

## 7. Hand-off note

Every author ends with: what was written (counts), points worded conservatively because they were uncertain, and
concepts that have no page yet. These feed `CLINICAL_REVIEW_QUEUE.md` and the curriculum backlog.

# Graphics parity matrix

CardioSim's heart is the bar: a beating, sectionable model with conduction, territories, labels and views tied to the
simulation. This matrix says how far each module's graphics are from that bar. Baseline screenshots of CardioSim are
in `baseline/`. **Nothing listed as 🟡 or ⬜ counts as finished graphics.**

| Capability | CardioSim heart | Body atlas (all systems) | Respiratory module |
| --- | --- | --- | --- |
| Licensed, attributed anatomy | 🟡 source not recorded (owner action) | ✅ BodyParts3D 4.0 and, for lungs and spinal cord, the Human Reference Atlas; both CC BY 4.0 | uses the atlas |
| Whole organ at teaching detail | ✅ | 🟡 orientation level; simplified meshes | 🟡 five lobes from a second donor, fitted to this body; no segments, no pleura |
| Layers / peel-away | ✅ external, sectioned, x-ray | ✅ skin, muscles, skeleton, organs, per-layer toggles | — |
| Labels with leader lines | ✅ per structure | ✅ per system (12) | ⬜ per structure |
| Select a structure → its page | ✅ | 🟡 a part names itself and selects its *system* | 🟡 a lobe names itself; no page per lobe |
| Highlight from a page ("show me") | ✅ | ⬜ | ⬜ |
| Animation tied to physiology | ✅ beat, conduction, flow | ⬜ | ⬜ (breathing, airflow not animated in 3D) |
| Pathology shown on the model | ✅ territories, activation | ⬜ | ⬜ |
| 2D teaching graphics | ✅ ECG, Wiggers, PV loop, cath images | — | ✅ ventilator waveforms, flow–volume loop, blood-gas map, breath-sound timing, flowcharts |
| Phone / tablet / desktop | ✅ | ✅ (emulated only) | ✅ (emulated only) |
| Fallback without WebGL | ✅ | ✅ systems list | ✅ (tools are 2D) |
| Reviewed by an anatomist / clinician | not recorded | ⬜ | ⬜ |

## What it would take to reach parity for respiratory

1. Lung segments and pleura with a compatible licence (lobes were added on 2026-12-27, from a second donor) — see
   `ANATOMY_ASSET_REGISTER.md` §1 and §3.
2. Structure-level labels and selection wired to the `anat.*` pages (the contract exists: atlas part id ↔ page id).
3. A breathing animation driven by the ventilator / spirometry models (diaphragm and chest wall motion).
4. Pathology overlays (pneumothorax, effusion, consolidation) authored and reviewed.

## 2D tool drawings: accuracy pass, 2026-12-27

Every drawing, chart and animation in the 35 body-system tools, and the heart module's graphics, was opened in a browser
and checked by AI reviewers against standard references; what was wrong, misleading or too crude to teach from was redrawn. **This is not a clinical
review** — the points the reviewers could not settle are in `CLINICAL_REVIEW_QUEUE.md` ("Drawings and charts: AI
accuracy pass").

| System | Redrawn or corrected | Checked, left as it was |
| --- | --- | --- |
| Skin | burn chart to proportion; lesion and blister cross-sections; pressure-injury sections | — |
| Bones and joints | limb with pulse and nerve points; fracture healing sections; fracture thumbnails and the oblique angle | — |
| Brain and nerves | dermatome map on a body outline (ISNCSCI key points); pupils to scale; brain views with artery territories | — |
| Muscles | neuromuscular junction; tiptoe figure; CK chart label | — |
| Lungs | chest with ribs and lobes under each listening site; oxygen devices; chart labels | blood-gas map |
| Digestive | abdominal regions on landmarks, organs on surface projections | GI bleed chart, liver panel chart |
| Blood and labs | factor II label and antithrombin line; white cells to scale; typing wells | — |
| Kidneys | long-looped nephron; Darrow–Yannet compartments; dipstick and sediment key | — |
| Hormones | feedback line origin; DKA charts with axes; insulin time axis | — |
| Immune | antibody classes with chains; cells drawn only when active | sepsis score tables (no drawings) |
| Reproduction | fetal strip on standard paper; ovary and lining; lining stage at ovulation; fundal height (new) | hormone and pregnancy curve shapes |
| Heart (CardioSim) | cut-open heart: pulmonary and aortic valve tags, ejection stream, atrial septum tags; monitor pacing spikes; SYNC markers on torsades | 12-lead, electrode lab, rhythm profiles, Wiggers and loop, conduction, activation, 17 segments, C-arm diagrams |

"For Codex" items for visual polish of what exists are in `fix_list.md`.

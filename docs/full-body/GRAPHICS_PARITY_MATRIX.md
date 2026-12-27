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

"For Codex" items for visual polish of what exists are in `fix_list.md`.

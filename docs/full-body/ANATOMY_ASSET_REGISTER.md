# Anatomy asset register

Every anatomical asset the platform ships, where it came from, its licence and what it does **not** show.
No asset here has been checked by an anatomist for this app yet (see `CLINICAL_REVIEW_QUEUE.md`).

## 1. Body atlas — BodyParts3D 4.0

| Field | Value |
| --- | --- |
| Files | `heart-simulator/public/models/body/<system>.glb` (11 files, 7.1 MB in total; muscles 3.4 MB, loaded on demand) |
| Source | BodyParts3D 4.0, Database Center for Life Science (DBCLS), Japan. 2,234 "is-a" and 1,258 "part-of" element meshes, 6.68 million triangles |
| Licence | CC BY 4.0. Attribution: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" |
| Specimen | One adult male (a model built from MRI of a volunteer, edited by medical illustrators at the source) |
| Processing | `heart-simulator/scripts/build-body-atlas.py`: classify by FMA name → merge per part → decimate → metres, Y up, body faces +Z, anatomical left +X → `npx @gltf-transform/cli meshopt` |
| Obtained | 2026-12-06, session `ccr-fd231482-flp86o` |
| Review | Software only: left / right checked against heart, spleen and liver positions. **No anatomist review.** |
| Manifest | `docs/full-body/atlas-manifest.json` (every source element name per part); the app's copy is `src/platform/atlas/manifest.json` |

### Parts and triangle counts (after simplification)

| System model | Parts (triangles) |
| --- | --- |
| integumentary | skin 40,000 (skin, external ear, eyebrow, hair) |
| muscular | muscles 380,766 (431 elements) |
| skeletal | skeleton 120,000; teeth 6,000 |
| cardiovascular | heart 16,000; arteries 80,000; veins 70,000 |
| nervous | brain 45,592; eyes 14,004; nerves 6,000 (orbit and cranial only) |
| respiratory | airway 26,000; diaphragm 6,000 |
| digestive | mouth, esophagus, stomach, liver, biliary, pancreas, small intestine, large intestine (≈ 52,800) |
| renal | kidneys 5,000; ureters 1,500; bladder 666 |
| endocrine | adrenals 2,000; pituitary 600; pineal 400 |
| lymphatic-immune | spleen 1,330; thymus 1,500 |
| reproductive | male organs 6,000 |

Eleven source elements could not be assigned and are not shown (parts of longus colli, cricothyroid and
aryepiglottic muscles, the interventricular foramen, the xiphoid process).

### Known gaps (also shown in the app under "About this model")

- **One adult male.** No female anatomy (breast, uterus, ovaries), no child, no pregnancy, no normal variation.
- **Lungs:** only the airway tree and the pulmonary vessels; there is no lung surface or lobes.
- **Liver:** present as its hepatovenous segments and caudate lobe, not as one surface.
- **Heart:** atrial walls and cavities, valves, papillary muscles and coronary arteries; no ventricular wall surface.
  (CardioSim's own heart model is separate — see section 2.)
- **Absent:** thyroid and parathyroids, spinal cord, peripheral nerves outside the head, lymph nodes and vessels.
- Simplification reduces fine detail (small vessels, sutures); positions and proportions are unchanged.

These gaps mean the atlas is a **navigation and orientation model**. It is not yet the atlas-quality, per-structure
teaching model the specification asks for each module; that work is tracked in `GRAPHICS_PARITY_MATRIX.md`.

## 2. CardioSim heart (existing)

`heart-simulator/public/models/heart_closed.glb`, `heart_open.glb`, `human-v1.glb` shipped with CardioSim before this
expansion and were not changed. **Their source and licence are not recorded anywhere in this repository.** That is an
open item for the owner (see `fix_list.md` → Owner actions): until it is recorded, these three files cannot be counted
as licence-verified.

## 3. Assets wanted (owner decision or purchase needed — nothing was bought)

| Need | Why | Options to evaluate |
| --- | --- | --- |
| Female body and reproductive anatomy | The reproductive, endocrine and breast content cannot be taught on a male-only model | Z-Anatomy (CC BY-SA 4.0, derived from BodyParts3D), Open Anatomy Project atlases, a commissioned or licensed model |
| Lung lobes and segments, whole liver, thyroid, spinal cord, peripheral nerves, lymph nodes | Missing from BodyParts3D | Z-Anatomy; Open Anatomy (SPL) thorax / abdomen / brain atlases; licensed commercial models |
| Pediatric and older-adult variants | Population differences in the specification | Licensed models |

# Anatomy asset register

Every anatomical asset the platform ships, where it came from, its licence and what it does **not** show.
No asset here has been checked by an anatomist for this app yet (see `CLINICAL_REVIEW_QUEUE.md`).

## 1. Body atlas — BodyParts3D 4.0, with lungs and spinal cord from the Visible Human Male

| Field | Value |
| --- | --- |
| Files | `heart-simulator/public/models/body/<system>.glb` (11 files, 6.75 MB in total; muscles 2.4 MB, loaded on demand). The app asks for `<system>.glb?v=<build version>` so a returning device fetches a rebuilt model |
| Main source | BodyParts3D 4.0, Database Center for Life Science (DBCLS), Japan: 2,234 element meshes ("is-a" tree). CC BY 4.0. Attribution: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" |
| Main specimen | One adult male (a model built from MRI of a volunteer, edited by medical illustrators at the source) |
| Second source | *3D Reference Organ Set for Male, v1.10* (`3d-vh-m-united.glb`), Browne K, Schlehlein H; HuBMAP CCF 3D Reference Object Library (Human Reference Atlas), doi:10.48539/HBM833.WZWN.425. CC BY 4.0. Built from the Visible Human Male (U.S. National Library of Medicine). Used **only** for the five lung lobes and the spinal cord, which BodyParts3D lacks |
| Processing | `heart-simulator/scripts/build-body-atlas.py`: classify each element by its own name and its "is-a" types → merge per part → simplify (the head keeps its own, larger budget) → metres, Y up, body faces +Z, anatomical left +X. `scripts/atlas_fit.py`: fit the second donor's lungs and cord into this body (below). Then `npx @gltf-transform/cli meshopt` |
| Obtained | BodyParts3D 2026-12-06 (session `ccr-fd231482-flp86o`); Human Reference Atlas 2026-12-27 |
| Review | Software only (`tests/atlas-anatomy.test.ts`, measurements below, screenshots). **No anatomist review.** |
| Manifest | `docs/full-body/atlas-manifest.json` (every source element name per part, and each fit's measurements); the app's copy is `src/platform/atlas/manifest.json` |

### Parts and triangle counts (after simplification)

| System model | Parts (triangles) |
| --- | --- |
| integumentary | skin 70,000 (skin, external ears); hair 20,000 (hair, eyebrows) |
| muscular | muscles 380,000 (424 elements); tendons 28,000 (linea alba, iliotibial tracts, calcaneal tendons, retinacula) |
| skeletal | bones 212,000 (206 elements); cartilage 12,000 (intervertebral discs, costal cartilages); ligaments and interosseous membranes 22,194; teeth 8,000 |
| cardiovascular | heart 20,000 (ventricular wall, both atrial walls); valves 8,000 (leaflets, cusps, papillary muscles); arteries 110,000; veins 90,000; pulmonary arteries 24,000; pulmonary veins 20,000; portal system 12,000 |
| nervous | brain 50,000; cerebellum 12,000; brainstem 8,000; ventricles 8,000; tentorium 2,000; eyes 12,000; nerves 8,000 (optic, orbital and cranial only); spinal cord 9,000 *(second donor)* |
| respiratory | larynx 10,000; airway 30,000; diaphragm 10,000; right lung upper 7,000, middle 5,000, lower 8,000; left lung upper 8,500, lower 8,000 *(lungs: second donor)* |
| digestive | mouth, salivary glands (submandibular, sublingual), esophagus, stomach, liver, biliary tree, pancreas, small intestine, large intestine, mesentery (≈ 67,400) |
| renal | kidneys 5,000; ureters 2,500; bladder 666 |
| endocrine | adrenals 3,000; pituitary 800; pineal 500 |
| lymphatic-immune | spleen 1,330; thymus 2,000 |
| reproductive | male organs 7,000 |

Every one of the 2,234 BodyParts3D elements is accounted for: 2,230 are drawn; the four not drawn are the cavities of
the heart chambers (spaces, not tissue). The build fails if an element cannot be assigned.

**Classification (changed 2026-12-27).** The first build sorted elements by their "part-of" ancestors, which put the
wrong label and colour on many of them: heart valves and atrial walls were drawn as vessels, the amygdala as a nerve,
hair in skin colour, and pulmonary arteries red and pulmonary veins blue. Elements are now sorted by their own name
and "is-a" types. Vessels are coloured by the blood they carry: red for systemic arteries and pulmonary veins, blue
for systemic veins and pulmonary arteries, purple for the portal system.

### Lungs and spinal cord: taken from a second donor and fitted to this body

BodyParts3D has no lungs and no spinal cord. Both come from the Visible Human Male and were reshaped to sit in this
body. They are **not this person's own organs**; the app says so when either is tapped and under "About this model".

**Lungs** (`atlas_fit.py`, `fit_lungs`):

1. The reference lungs are split into their five lobes along the reference's own fissures.
2. This body's pleural space is measured: the room enclosed by its ribs, costal cartilages, sternum, thoracic spine,
   intercostal muscles and diaphragm, minus its heart, great vessels, esophagus, trachea, main bronchi and thymus.
3. Each lung is placed by a nine-number fit (move, turn, stretch) that maximises its overlap with that space and the
   share of this body's own segmental bronchi lying in the matching lobe.
4. The fitted lung is then made to conform: it grows by at most 8 mm to meet the chest wall, is cut wherever it would
   pass through wall, diaphragm or mediastinum, and encloses this body's own segmental bronchi. The build stops if
   any lung voxel lies in the chest wall, the diaphragm or the mediastinum.

| Measurement (build of 2026-12-27) | Right lung | Left lung |
| --- | --- | --- |
| Overlap of the fitted lung with this body's pleural space (Dice, 1 = identical) | 0.84 | 0.76 |
| Stretch applied, side-to-side / head-to-foot / front-to-back | 1.00 / 1.03 / 0.94 | 0.95 / 1.11 / 0.94 |
| Volume after conforming | 1,588 cm³ | 1,393 cm³ |
| Lobes | upper 590, middle 351, lower 647 cm³ | upper 663, lower 730 cm³ |
| This body's own segmental bronchi lying in the matching lobe | 91 %, 92 %, 81 % | 81 %, 89 % |
| … lying in a different lobe | 0 %, 5 %, 5 % | 0 %, 1 % |
| Lower border lies below rib (midclavicular / midaxillary / beside the spine) | 5 / 6 / 9 | 6 / 7 / 9 |

What the measurements say, plainly:

- **The lower border sits one to two ribs higher than the textbook surface marking** (6th / 8th / 10th rib). The
  lungs fill the pleural space this body has, and this body's diaphragm stands high, as in expiration and in most
  scanned or cadaver bodies. The lungs were not stretched down to the textbook line.
- **The fissures come from the second donor.** In about one bronchus in ten, this body's own segmental airway lies
  across a fissure or just outside the lung (mostly at the hilum, which is closed off as mediastinum).
- **A flaw in BodyParts3D itself:** its right lateral basal segmental bronchus runs through its own diaphragm (443 of
  that element's 1,772 vertices lie below the top of the diaphragm, by up to 29 mm); the medial basal and posterior
  basal bronchi and the posterior basal vein do the same to a smaller degree. The lung stops at the diaphragm, so the
  tips of these airways show below the lung. Moving them would mean inventing anatomy, so they were left.

**Spinal cord** (`fit_spinal_cord`): the centre of the vertebral foramen is found at every level from C1 to L3 in
both bodies; each cross-section of the reference cord is carried to the same level of this body's canal and centred
in it; the upper end is placed 4.6 mm inside the lower end of this body's medulla oblongata.

| Measurement | Value |
| --- | --- |
| Length | 45.6 cm (adult cord: about 42 to 45 cm) |
| Lower end | at the upper part of L2 (the reference ends just below the L1–L2 disc; the usual adult level is L1–L2) |
| Clearance from bone | at least 1.0 mm everywhere; no vertex touches bone |
| Distance from the centre of the canal | at most 1.2 mm |
| Cross-section scale applied, by level | 0.89 to 1.15 (the canal's own width, level by level) |

Not modelled: nerve roots, cauda equina, filum terminale, meninges, and the cord's inner structure.

### Known gaps (also shown in the app under "About this model")

- **One adult body, from a male donor.** No female reproductive organs or breast, no child, no pregnancy, no normal
  variation. There is no male / female switch (removed 2026-12-06 at the owner's request): where the sexes differ, the
  atlas lists both when that system is picked, with links (`SEX_DIFFERENCES` in `src/platform/sexDifferences.ts`).
- **Lungs and spinal cord are a second donor's**, fitted to this body (above). There is no pleura and no lung
  segments (lobes only).
- **Liver:** built from its eight hepatovenous segments and the caudate lobe; together they form the whole organ,
  with no separate capsule surface.
- **Heart:** ventricular wall (one piece, both ventricles), atrial walls, valve leaflets and cusps, papillary
  muscles and coronary vessels. The four chamber cavities are spaces in the source and are not drawn.
  (An earlier version of this register said there was no ventricular wall; that was wrong.)
  CardioSim's own heart model is separate (section 2).
- **Absent from the dataset:** pleura; thyroid and parathyroid glands; peripheral nerves and nerve roots; lymph nodes
  and lymph vessels; the pharynx; the parotid gland; the coccyx; the ear ossicles; the muscles of the face and of
  chewing; latissimus dorsi, rectus abdominis, internal oblique, transversus abdominis, quadratus lumborum and
  multifidus.
- **Source gaps left as they are:** the thin bones of the orbit and nose have holes in the source meshes.
- Simplification reduces fine detail (small vessels, sutures); positions and proportions are unchanged. The head
  (face, hair, skull) and the thin membranes of forearm and leg keep more detail than the rest.

These gaps mean the atlas is a **navigation and orientation model**. It is not yet the atlas-quality, per-structure
teaching model the specification asks for each module; that work is tracked in `GRAPHICS_PARITY_MATRIX.md`.

## 1b. Female body atlas (removed 2026-12-06)

A second body, the Human Reference Atlas "united-female" (Visible Human Female, HuBMAP, CC BY 4.0), was added with a
Male / Female switch and removed the same day at the owner's request ("Remove the male/female filter… differentiate
gender specific things when they happen"). Its models, manifest and build script are in git history (commit `cd27a5a`)
if a female body is ever wanted again.

## 2. CardioSim heart (existing)

`heart-simulator/public/models/heart_closed.glb`, `heart_open.glb`, `human-v1.glb` shipped with CardioSim before this
expansion and were not changed.

- `human-v1.glb`: MakeHuman, CC0 1.0 (`scripts/build-human-model.py`; see `heart-simulator/THIRD_PARTY_NOTICES.md`).
- `heart_closed.glb`, `heart_open.glb`: converted (commit `fe3fe56`) from `heart1.obj` and `openheartLD1.obj` of
  https://github.com/MattSchroyer/heart. That repository states no licence, author or upstream source (checked
  2026-12-06). The owner states the models came from open-source and government sources. **Not licence-verified** until
  the original source is confirmed (owner action in `fix_list.md`).

## 3. Assets wanted (owner decision or purchase needed — nothing was bought)

| Need | Why | Options to evaluate |
| --- | --- | --- |
| Female body and reproductive anatomy | The reproductive, endocrine and breast content cannot be taught on a male-only model | Z-Anatomy (CC BY-SA 4.0, derived from BodyParts3D), Open Anatomy Project atlases, a commissioned or licensed model |
| Lung segments and pleura, thyroid, peripheral nerves, lymph nodes, pharynx, facial and deep trunk muscles | Missing from BodyParts3D. (Lung lobes and the spinal cord were added on 2026-12-27 from the Human Reference Atlas. Its male body also has the parotid glands, palatine tonsils and coccyx, which could be fitted the same way; it has no thyroid gland, pleura, pharynx or peripheral nerves either) | Human Reference Atlas (CC BY 4.0); Z-Anatomy; Open Anatomy (SPL) thorax / abdomen / brain atlases; licensed commercial models |
| Pediatric and older-adult variants | Population differences in the specification | Licensed models |

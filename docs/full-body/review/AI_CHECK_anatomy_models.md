# AI-assisted check — body atlas models (male and female)

> **2026-12-06:** the female body was removed later the same day (the owner asked for one body, with sex differences listed where they occur). The female column below is kept as a record.

**What this is:** an automated and AI-assisted sanity check of the two layered body models, done on 2026-12-06 by the
lead agent. **What it is not:** an anatomical review. No anatomist, physician or medical illustrator has examined
either model; both stay `draft` in `ANATOMY_ASSET_REGISTER.md`.

## What was checked, and how

| Check | Method | Male (BodyParts3D 4.0) | Female (HRA united-female v1.10) |
| --- | --- | --- | --- |
| Upright, feet on the floor, height matches the manifest | `tests/atlas-anatomy.test.ts` | pass (1.72 m) | pass (1.66 m) |
| Not mirrored: heart and spleen on the body's left, liver on its right | test, plus vertex centroids read from the source file for the female body (heart +36 mm, spleen +92 mm, liver −18 mm, gallbladder −54 mm from the midline; + is the body's left) | pass | pass |
| Faces forward (eyes in front of the brain; sternum in front of the spine) | test; build script chooses the half turn from sternum versus spine | pass | pass |
| Head-to-foot order of brain, mouth, thymus, heart, liver, small intestine, bladder | test | pass | pass |
| Every system label points inside the body | test | pass | pass |
| Stomach on the body's left | test | pass | not in the dataset |
| Each source object assigned to one layer and one named part | read of the build scripts and their printed part lists | pass | pass, with the two notes below |

The tests run with the rest of the suite (`npm test`), so a rebuilt model that comes out mirrored or rotated fails CI.

## Findings

1. **Fixed — misleading label.** The female dataset holds one reference lymph node (shown in the abdomen), not the
   body's lymph nodes. Its part was labelled "Lymph nodes"; it now reads "Lymph node (one reference node, shown in the
   abdomen)".
2. **Noted, not changed.** That reference node's own small blood vessels are filed with the body's arteries (the build
   script selects vessels by a name fragment). The effect is a few millimetres of vessel beside the node; it will be
   corrected the next time the female layers are rebuilt.
3. **Noted.** The two bodies come from different people and different projects, so they are not a matched pair and
   their proportions differ. The app says so under "About this model".
4. **Gaps (already listed in the register and on screen):** male — no thyroid, spinal cord, peripheral nerves, lymph
   nodes or breast; lungs shown as the airway tree. Female — skeleton limited to spine, pelvis, sternum and leg bones;
   no skeletal muscles, stomach, esophagus, thyroid, adrenal or pituitary glands.

## The CardioSim heart models

The owner states that the existing heart models "came from open source websites/sources and government sources"
(2026-12-06). That statement is recorded in `heart-simulator/THIRD_PARTY_NOTICES.md`. The individual files' sources and
licences are still not itemised, which an attribution-required licence would need; this remains an owner action in
`fix_list.md`.

## Still needed from a qualified person

Part names against a standard (Terminologia Anatomica), part boundaries, relations between neighbouring organs,
laterality of paired structures, and whether each simplification (triangle budgets in the registers) keeps the shapes
teachable.

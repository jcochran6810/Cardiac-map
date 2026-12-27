# Fix list

Outstanding fixes, TODOs, and known issues for CardioSim. The SessionStart hook tells every session
to read this file; the end-session protocol updates it (CLAUDE.md, step 4).

Add new items at the top of their group. Use the format:

- [ ] YYYY-MM-DD — short description (file_path:line if relevant)

## Open

### Owner actions (dashboard steps — code can't do these)

- [ ] 2026-12-27 — **Graphics accuracy pass: what only you can do** (landed on `main` with session
  `claude/vibrant-hypatia-hk6xan`, 2026-12-27):
  1. **"100 % accurate" cannot be certified by software or AI.** The 3D body was rebuilt and the drawings in every
     body-system tool and in the heart module were checked by AI against standard references and corrected, but no
     anatomist or clinician has looked. Give `docs/full-body/CLINICAL_REVIEW_QUEUE.md` → "Drawings and charts: AI accuracy pass, 2026-12-27" and
     → "Anatomy models (body atlas)" to your reviewers: they list every point the AI could not settle.
  2. **Look at the new graphics on your phone and tablet** on the live site: the 3D body (turn on
     Lungs, Brain, Skeleton; tap a lung lobe and the spinal cord), then one tool per system, for example Skin → Burn
     surface area, Nerves → Dermatome map, Lungs → Lung sounds, Digestive → Abdominal pain map, Kidneys → Nephron,
     Blood → Blood typing. Only emulated browsers were used.
  3. **A labelling error in the released heart was found and fixed:** in the cut-open heart the valve you see from
     the front was tagged "aortic valve"; it is the pulmonary valve. Open Anatomy → view **Sectioned** → **Labels** and
     check the tags "PV" (front) and "AV" (behind it, beside the mitral valve). If a cardiologist disagrees, say so.
  4. **Know what the 3D lungs and spinal cord are:** they come from a second donor (the Visible Human Male, via the
     Human Reference Atlas, CC BY 4.0) and were reshaped by software to fit this body, because the main dataset has
     neither. The app says so when you tap them. If you want lungs and a cord that belong to the same body, that needs
     a purchased or commissioned model (item 5 of the 2026-12-06 list below).
  5. **Optional: let sessions read an open textbook.** The checks used the AI's knowledge of the references, not the
     books. To let a session open OpenStax Anatomy and Physiology: in a Claude Code session, open the cloud
     environment menu in the title bar → **Edit** → **Network access** → under **Allowed domains** add `openstax.org`
     (leave "Allow package managers" ticked).

- [ ] 2026-12-19 — **development-standards v1 follow-ups** (owner):
  1. Optional: set repo variable `CI_REUSE_GATE_RESULT` = `true` (Settings → Secrets and variables → Actions →
     Variables) so the push-to-main record run reuses the green gate on the identical commit.
  2. Approve a short edit of `AGENTS.md` (Codex) and the root `README.md` CI sentence: both still describe the old flow
     (push = preview; local `--no-ff` merge into main). CLAUDE.md and `.claude/commands/` describe the new one.

- [ ] 2026-12-06 — **Whole-body expansion: decisions and checks only you can make** (the work is on the preview
  branch `ccr-fd231482-flp86o`, not live; details in `docs/full-body/`):
  1. **Look at the preview on your phone and tablet** — the 3D body landing page (turn, zoom, tap a label, layers,
     the "Female and male differences" note when you tap a system, Systems list, Specialties, search), any of the eleven modules (courses, cases,
     questions, library, the three tools each), a specialty pathway, the Lab Explorer and a condition's "Multisystem
     effects". Only emulated browsers have been used. Screenshots: `docs/full-body/screenshots/`.
  2. **Listen to the Lung sounds tool** with headphones and say whether the synthesized sounds are usable; nobody has
     heard them.
  3. **Appoint clinical and anatomy reviewers.** Every new page, flowchart, question, case and tool is marked draft;
     the list to review is `docs/full-body/CLINICAL_REVIEW_QUEUE.md`. Nothing may be shown as reviewed until they sign.
  4. **Heart models' licence:** traced 2026-12-06: `heart_closed.glb` / `heart_open.glb` were converted from
     https://github.com/MattSchroyer/heart (`models/heart1.obj`, `models/openheartLD1.obj`), which states no licence or
     original source. You said they came from open-source and government sources: name the original page (for example
     an NIH 3D Print Exchange entry) so the licence can be recorded in `heart-simulator/THIRD_PARTY_NOTICES.md`, or ask a
     session to swap in a heart of known licence. (`human-v1.glb` is MakeHuman, CC0, already recorded.)
  5. **Missing anatomy:** the atlas shows one body (BodyParts3D, from a male donor; the Male / Female switch was
     removed on 2026-12-06 at your request). Female reproductive organs and the breast are not in the 3D model: where
     the sexes differ, the atlas lists both and links to the pages. Lung lobes and the spinal cord were added on
     2026-12-27 from a second donor and fitted to this body by software (see the 2026-12-27 item above). Still missing:
     pleura, thyroid, peripheral nerves, lymph nodes, pharynx, facial muscles; children, pregnancy and variation are
     not shown (`docs/full-body/ANATOMY_ASSET_REGISTER.md`). Decide whether to buy or commission models; no session
     will purchase anything.
  6. **Platform name:** the landing page says "CardioSim · whole body". Choose the product name.
  7. **Say "end session"** when you want this preview merged to the live site. All eleven new modules and the 34
     specialty pathways are built as drafts (roadmap: `docs/full-body/FULL_BODY_ROADMAP.md`).
  8. **Database and accounts (decision):** learner progress is kept on the device only. Syncing progress across
     devices, class or cohort tracking, or reviewer sign-off inside the app needs a database and sign-in (ADR-006 in
     `docs/full-body/FULL_BODY_ARCHITECTURE.md`); say whether you want it and which provider (the feedback admin already
     uses one), and give a session permission to create it.

- [ ] 2026-11-14 — **Try the new simulator work on your phone** (tested only in emulated phone, tablet and desktop
  browsers): Simulator → pick **ER Nurse** or **ER Doctor** and play an ED case; pick a field role and a cath lab role
  and play one of the new cases each; in a case open **What do you do next?** (now a menu), tap the monitor's
  **12-lead** and **BP** keys, and turn the phone on its side. Then **Give a medication** → open **Patient history**,
  pick a few chips (e.g. Active bleeding, then nitroglycerin) and check the warnings read well.

- [ ] 2026-11-12 — **Try the new teaching features on your phone** (all tested only in emulated phone, tablet and
  desktop browsers): Menu → **Learn step by step** → take a lesson, leave it with the ✕ and come back (your answers
  are kept); **Practice rhythms** → a set (Back goes set → sets → menu); **Quiz yourself** → Rhythm ID (a live strip
  in the card); **Ask the tutor** ("when do I hold nitro"); **Glossary**; the six new **Simulator** cases; turn the
  phone on its side in a lesson that shows both the heart and the ECG.
- [ ] 2026-11-12 — **Try the projector with a class** (optional): Defibrillator tab → **Projector** opens a second
  window to drag onto the projector; start a quiz or the rhythm trainer on the laptop — the projected monitor hides
  the rhythm's name until the question is answered. Tested only with two browser tabs.

- [ ] 2026-10-26 — **Try the admin dashboard:** main menu → scroll to the very bottom → **Admin login** → sign in with
  the same email and password as Where's my note. The bell (top right) shows new reports. Three test reports from
  Claude's checks are there ("TEST from Claude …"): open them and press **Delete**.
- [ ] 2026-10-26 — **Optional, Supabase hardening for the shared project** (affects every app in it, so check them
  after): Supabase → project **Where's my note** → **Authentication** → **Providers** → Email → turn on
  *Leaked password protection*. The advisor also flags `public.spatial_ref_sys` (PostGIS's own reference table)
  without row-level security — it holds no user data; leave it unless you want to move PostGIS out of `public`.

- [ ] 2026-10-22 — **Try Give meds on your phone:** Menu → **Give a medication** (opens SVT with the 12-lead up)
  → Adenosine → 6 mg → **Push**, then watch the 12-lead pause and return to sinus (**Skip ⏩** speeds it up). Any
  condition's **Give meds** section works the same way. Tested only in an emulated phone browser.
- [ ] 2026-10-22 — **Delete the branch `ccr-fcd6b419-beq5mr`** (optional tidy-up): all of its work has now shipped.
  GitHub → `jcochran6810/Cardiac-map` → Branches → trash icon next to it.
- [ ] 2026-10-22 — **Try the 3D heart and the topic pages on your phone:** one finger turns the heart, pinch zooms,
  two fingers pan, a tap opens a part's card; on a condition page scroll to the bottom, use the section buttons
  under "All conditions", and fold the summary / Focus boxes. Tested only in an emulated phone browser.
- [ ] 2026-10-22 — **Try the new navigation on your phone:** Menu (top left) → a section → a topic; tap
  **12-lead EKG** at the bottom (slides up) and again (slides down); tap **3D heart** at the top (slides down) and
  again; use your phone's Back button — it slides an open drawer away first. Turn the phone on its side with both
  open (they sit side by side). Tested only in emulated phone, tablet and desktop browsers.

- [ ] 2026-10-18 — **Narrow the environment's network access again (recommended).** It is set to **Full**
  (any website), which was used to fetch the cath lab images. Allowing only what this project needs is
  safer: in the Claude app open this session's cloud environment menu (the environment name in the session's
  title bar) → **Edit** → **Network access** → **Limited** (called **Custom** in older versions of the app) →
  keep "Allow package managers" ticked → under **Allowed domains** add `commons.wikimedia.org`, `upload.wikimedia.org`, `openi.nlm.nih.gov`,
  `pmc.ncbi.nlm.nih.gov`, `pubmed.ncbi.nlm.nih.gov`, `eutils.ncbi.nlm.nih.gov`,
  `pmc-oa-opendata.s3.amazonaws.com` (full-size PMC figures), `www.ebi.ac.uk` (licence checks) and
  `api.crossref.org` → save. Steps: https://code.claude.com/docs/en/cloud-environments#network-access.
- [ ] 2026-10-18 — **Try the cath lab cases and catalog on your phone:** Simulator → pick Cath Lab Tech, RN or
  Cardiologist → play the six lab cases; Library → **Cath lab** tab (open a view: the heart turns to it).

- [ ] 2026-10-18 — **Try the new screens on your phone:** the Home page, the case simulator (play a case
  to the end, give your 12-lead reads, read the review) and the Learn screen (tap the heart, open a
  condition, then a drug). Use your **phone's Back button/gesture** throughout: it should step back through
  the app and, on Home, say "press Back again to leave". Tested only in emulated phone, tablet and desktop
  browsers.

- [ ] 2026-10-17 — **Delete the old production branch** `claude/create-heart-3d-model-6mtrW`
  (optional tidy-up; nothing uses it any more): GitHub → `jcochran6810/Cardiac-map` → Branches →
  trash icon next to it. Its Vercel domain `cardiac-map-git-claude-create-he-…vercel.app` goes with it;
  the live site is unaffected.
- [ ] 2026-10-16 — **Set up Codex's environment** (ChatGPT → Codex → Environments → Cardiac-map):
  set the **setup script** to `cd heart-simulator && npm ci` (Codex tasks have no internet after
  setup, so packages must be installed there), and start Codex tasks from branch `main`.
- [ ] 2026-10-18 — **Check Monitor / Defib on your phone:** the ECG, SpO₂ and EtCO₂ waveforms should now
  draw as solid lines (fixed for fast phone screens, tested only in a simulated browser).
- [ ] 2026-10-16 — **Try it on your own phone.** The phone/tablet layout and the install flow were
  tested in an emulated browser, not on a real device. On an iPhone open the site in Safari → Share
  → Add to Home Screen; on Android, Chrome menu ⋮ → Install app. Then turn on airplane mode and open
  it from the home screen. Tell Claude anything that looks wrong.
- [ ] 2026-10-16 — **Let Claude change Vercel settings** (optional). The Vercel connector can read
  but gets "403 forbidden" on project changes (e.g. adding a domain or switching the production
  branch). To allow it: open https://claude.ai/customize/connectors → Vercel → sign in again if
  asked → under tool permissions, allow the project-changing tools. If that option is missing, an
  organisation admin has to allow it.
- [ ] 2026-10-16 — **Delete the stale branch** `claude/project-refinement-prior-hghmfo`
  (2026-09-04; 2 commits that never shipped, 23 behind production). Review it first if you remember
  what it was for: GitHub → Branches. Sessions can't delete remote branches.

### For Codex (UI / graphics — set by Claude)

- [ ] 2026-12-27 — **Small overlaps found by the graphics accuracy pass (keep behaviour):** on the 12-lead at 50 mm/s
  the calibration pulse (correctly 10 mm wide) overruns its 7 mm margin into the start of the trace
  (`heart-simulator/src/components/ecg/ECGRenderer.tsx`); on the bedside monitor the SYNC markers and tall pacing
  spikes cross the "II ×1 <rhythm>" label (`src/components/monitor/MonitorDisplay.tsx`). Do not change sampling,
  `narrowPeak` or `syncFindsRWave`.

- [ ] 2026-12-06 — **Polish the ten new modules' screens and their 30 tools (keep behaviour and contracts):** every
  tool under `heart-simulator/src/systems/<system>/tools/*.tsx` (nervous, renal, digestive, muscular, skeletal,
  integumentary, endocrine, lymphatic-immune, reproductive, hematology-labs): several repeat the host's title and draft
  banner inside the tool (`src/platform/ui/ToolHost.tsx` already shows both) — remove the duplicate from the tool, not
  the host; chart and diagram styling at 320–1920 px; the specialty pathway page (`PlatformScreen.tsx`, 25–50 cards).
  The "Female and male differences" note in the atlas's Selected panel (`src/platform/ui/SexDifferences.tsx`, also on each module's Start tab; its text and
  links are data in `src/platform/sexDifferences.ts` — Claude's). Do not change `lib/*.ts`, content or plan files.

- [ ] 2026-12-06 — **Polish the whole-body screens (keep behaviour, contracts and link markup):** the body landing
  page (`heart-simulator/src/platform/atlas/BodyAtlas.tsx`, `BodyScene.tsx`: label columns and leader lines at 320–1920 px
  and on a phone on its side, tissue materials and lighting, the layer and view controls, focus rings, the list
  fallback); the module pages (`src/platform/ui/PlatformScreen.tsx`, `ModuleHome.tsx`, `CoursePlayer.tsx`,
  `CasePlayer.tsx`, `QuizPlayer.tsx`: typography, spacing, the draft banner, the Related lists); the flowchart
  (`MultisystemEffects.tsx`: node and edge styling, the mobile list view, the legend); the Lab Explorer
  (`src/platform/labs/ui/*`); the five respiratory tools (`src/systems/respiratory/tools/*`: chart styling, the oxygen
  device drawings, which are very small at 375 px). Do not change `src/platform/**/*.ts` logic, `lib/*.ts`, content
  files or `atlasData.ts` anchors; ask under "Requests for Claude".

- [ ] 2026-11-14 — **Polish the case simulator's new screens (keep their behaviour):** the "What do you do next?"
  menu (`heart-simulator/src/components/simulator/actionGroups.ts`, `ScenarioRunner.tsx`): its groups grew (Chest pain &
  clots 13 items, Heart rhythm 12, Pressure & shock 6), Temperature and Active cooling appear for nearly every role,
  "Observe on the monitor (up to 15 min)" has minutes 0, and several details are long now (IV nitroglycerin,
  insulin, protamine, CPAP, alteplase, Impella, adenosine for FFR, the ED P2Y12 line) — check wrapping and truncation
  in the list and the hold-to-read sheet on small phones. The monitor's **12-lead** and **BP** keys
  (`monitorKeys.ts`, `MonitorDisplay.tsx`). The case picker's seven roles and the emergency-department setting
  (`ScenarioPicker.tsx`, `caseList.ts`, `simStyles.ts` speakers physician / nurse / consultant / EMS) and the welcome
  card's seven role buttons (`Welcome.tsx`). The team line shown when an ED order is cancelled after an arrest uses the
  existing "team" speaker style. Check 320–1920 px.
- [ ] 2026-11-14 — **Give meds patient box** (`heart-simulator/src/components/meds/GiveMedication.tsx`): style the age
  box ("not set" placeholder, the "doses for an adult under 75" hint) and the collapsible **Patient history** row (a
  toggle with the count, a one-line summary when collapsed, 35 aria-pressed chips from `HISTORY` in
  `src/lib/sim/meds.ts`, among them Low glucose, Brain bleed now, Pheochromocytoma, Lupus). It needs groups (airway; heart; bleeding and
  stroke; kidneys and electrolytes; drugs on board) and a compact phone layout.
- [ ] 2026-11-14 — **Library lists:** the medication list now has 62 cards in eight groups
  (`src/data/medicationGroups.ts`, shown by `LeftPanel.tsx`), with two new groups "Blood pressure & vasodilators" and
  "Sedation, airway & analgesia"; two new procedure pages, **CPAP and non-invasive ventilation** and **Rapid sequence
  intubation** (no 3D or illustration mapping beyond their target structures); the tutor's "what should I avoid"
  answers can be longer than six bullets. Check the lists and answers on a phone.
- [ ] 2026-11-14 — **New ECG pictures and overlays:** check how the new profiles look on the case monitor and in the
  defibrillator trainer — `pea-narrow`, `paced-vvi`, `hyperkalemia-moderate`, `hyperkalemia-severe` (sine wave),
  `takotsubo-lvoto` (check the Wiggers / pressure panel and the heart-sound legend in the Takotsubo case once the
  pressure falls), `af-wpw`, the posterior STEMI and long QT. The non-capturing pacer's spikes (`pacer-no-capture`) use
  the defibrillator's artefact shape for pads and wire alike: consider a smaller spike for a transvenous wire and
  explicit spike sampling (MonitorDisplay samples about every 15 ms, so mostly the tail shows). Optional:
  `ECGRenderer.tsx` should skip the P and PR marks when a template has no P wave (`hyperkalemia-severe`).
- [ ] 2026-11-14 — **Case imaging flow:** the Imaging tab now opens only for a read with a recorded run; a word-only
  angiogram read (the SCAD case) opens the Story tab (`ScenarioRunner.tsx`, `ImagingPanel.tsx`). In the cath lab STEMI
  case the arterial (ART) number shows the damped 82/64 while the guide is wedged. Check both on phone, tablet and
  desktop; the SCAD library page's "Show the ECG" now shows an anterior STEMI tracing.

- [ ] 2026-10-26 — **Polish the feedback and admin screens (keep their behaviour):** the form
  (`heart-simulator/src/components/feedback/FeedbackForm.tsx`), the admin sign-in and dashboard
  (`src/components/admin/AdminPanel.tsx`), the top-bar bell and the menu's bottom block (`AdminEntry.tsx`), the new-report
  pop-up (`FeedbackService.tsx`), the **Send feedback** tile in `HomeScreen.tsx`, the **Feedback** button in the top bar's top-right corner
  (`TopBar.tsx`) and the two buttons at the bottom of `HelpOverlay.tsx`. Keep: Admin login at the very bottom of the main menu and only the signed-in admin sees the bell,
  the dashboard and the admin block; the form shows what is sent with a report; Esc and the phone's Back close both.
  Check 320–1920 px.

- [ ] 2026-10-22 — **Polish the Give meds screens (keep their behaviour):** the section in
  `heart-simulator/src/components/meds/GiveMedication.tsx` (weight stepper, drug select, dose chips + input with the
  mg/kg readout, Push, the verdict card, the timeline), the bar above the ECG in `MedEffectBar.tsx`, and the dashed
  dose / effect markers drawn on the strip (`drawMarks` in `ECGRenderer.tsx`, labels on the rhythm strip). Keep: Push
  slides the 12-lead up; the verdict and dose class appear only after Push; Skip ahead moves drug time, not the clock.
  Check 320–1920 px and the paper ECG theme.

- [ ] 2026-10-18 — **Polish the real-image UI (keep its behaviour):** `CathFigure` / `ImageZoom` /
  `ImageCredit` in `heart-simulator/src/components/cathlab/CathFigure.tsx` (catalog figures, the full-screen
  view, the linked credit and licence — both links must stay visible) and the image runs in the simulator's
  Imaging tab (`ImagingPanel.tsx`). On phones the run header ("Run 1 · 8:30" + title) wraps onto two lines;
  tall angiograms show small at `max-h-[320px]` on desktop. The caption must stay hidden while a read on that
  run is pending (`asked` in `ImagingPanel.tsx`).

- [ ] 2026-10-18 — **Polish the cath lab screens (keep their behaviour):** the simulator's **Imaging** tab
  (`heart-simulator/src/components/simulator/ImagingPanel.tsx`), the C-arm diagram
  (`heart-simulator/src/components/cathlab/CArmDiagram.tsx` — a clearer patient, table and C-arm drawing would
  help), the catalog item page (`CathLabView` / `PractiseLab` in `heart-simulator/src/components/layout/RightPanel.tsx`),
  the "study the catalog" banner in `ScenarioPicker.tsx` and the monitor's new **ART** box
  (`MonitorDisplay.tsx`).

- [ ] 2026-10-22 — **Polish the new navigation (keep its behaviour):** the main menu
  (`heart-simulator/src/components/home/HomeScreen.tsx` — sections, tiles, "continue" cards, role + scope), the
  slim top bar (`TopBar.tsx`: Menu, Back, title, search), the drawer bars (`DrawerBar.tsx`: "3D heart" at the top,
  "12-lead EKG" at the bottom, ⤢) and the drawers' slide and grips (`AppShell.tsx`), the list header
  (`LeftPanel.tsx`) and the "All …" bar and "pick a topic" page in `RightPanel.tsx`. Keep: drawers slide (height
  transition), the reading stays visible with a drawer open, a phone on its side puts heart and ECG side by side.
  Known rough edges: with both drawers open on a phone the reading is a thin strip; the heart's overlay controls
  crowd a short drawer; the install banner covers the top of the menu on phones; check 320–1920 px.
- [ ] 2026-10-18 — **Polish the screens Claude built (keep their behaviour):** the case simulator
  (`heart-simulator/src/components/simulator/`), the tap-the-heart card and first-time tips (`SceneOverlay.tsx`
  `PeekCard`, `BottomDock.tsx` lead tip). Known rough edge: on a phone on its side the simulator's monitor numerics
  are clipped.

- [ ] 2026-10-16 — **Build on the merged header, don't undo it.** Claude merged your UI foundation
  (PR #2's work) with the phone / tablet layout: the header keeps your tokens, `Button` /
  `IconButton`, combobox search and scope focus return, but stays **one row at every size** (56 px,
  48 px on phones, 44 px on a phone on its side), search sits behind an icon below 768 px, the role +
  scope menu replaces the select below 640 px, and the owner's heart logo replaces the drawn
  brandmark. Your `.ui-button` / `.workspace-*` styles moved into `@layer components` so `hidden` /
  `md:hidden` work on buttons. (2026-10-22: the bar now holds only Menu, Back, the title and search — the
  role selector, Scope, Quiz, Tutor, Install and Help moved to the main menu.) Checked at 320, 375, 390, 640, 700, 768, 820, 844×390, 1024, 1180,
  1366 and 1920 px: no overflow, nothing clipped (`heart-simulator/app/globals.css`,
  `heart-simulator/src/components/layout/TopBar.tsx`).
- [ ] 2026-10-16 — Finish the UI regression pass you started: **200 % browser zoom** and
  **keyboard-only use** (neither checked yet), and before/after screenshots of the rest of the app.
- [ ] 2026-10-16 — Accessibility follow-ups from your assessment: resizer keyboard support, dialog
  focus lifecycle (tutor, quiz, help, install sheet), complete tab patterns, content error / retry
  states, chart access, electrode keyboard controls, and eventually full light-theme coverage.

### Requests for Claude (from Codex)

- [ ] 2026-10-16 — Review the remaining presentation-to-state wiring: the six view modes (now
  arrow-key navigable), 3D label keyboard reachability and the projector (`/monitor`) behaviour.
  (Header controls, search and scope focus return were reviewed during the merge.)

### Code

- [ ] 2026-12-27 — **Cut-open heart: turn hidden parts into view.** Selecting a part in the sectioned view always turns
  the camera to the front, so the aortic valve (behind the pulmonary outflow) and the fossa ovalis are ringed on the
  wall in front of them (`heart-simulator/src/components/scene/HeartScene.tsx`, CameraRig). Give landmarks marked
  `sectionHidden` their own camera angle. Also: the IVC and pulmonary-vein tags of the sectioned view sit off their
  structures (`src/lib/anatomy/landmarks.ts`), and the activation legends for sinus rhythm and the RVOT PVC do not match
  the drawn maps (`src/lib/anatomy/activation.ts`) — both need a clinician's answer first (review queue).

- [ ] 2026-12-06 — **Whole-body expansion, still open** (see `docs/full-body/FULL_BODY_ROADMAP.md`,
  `SYSTEM_PARITY_MATRIX.md`, `CLINICAL_REVIEW_QUEUE.md`): all content is draft (AI-written, AI-checked; no clinician);
  sources wanted but not in the register are listed in `CLINICAL_SOURCE_REGISTER.md` (pages that needed them use
  general sources and cautious wording); ten tool models cite no source and the SIRS / NEWS2 and fetal heart rate
  tables were written from memory (`SIMULATION_MODEL_REGISTER.md`); about 40 concepts have no page yet, e.g.
  hypertension, uric acid, reversal agents, TACO / TRALI (`CONTENT_LINK_REGISTER.md`); respiratory pages do not link
  into the ten newer modules and CardioSim paragraph text is not auto-linked; the tutor does not know the new modules;
  case ids cannot be linked inline (`knownId`); the feedback form sends userAgent, language and sentAt, which the
  README does not mention; the service worker never refreshes cached models.

- [ ] 2026-11-14 — Check the new drug-card and Give-meds label wordings on DailyMed (this environment could not reach
  dailymed.nlm.nih.gov): the injectable fentanyl label's current contraindications, nitroglycerin's severe anemia and
  uncorrected hypovolemia lines, amiodarone's fetal-toxicity line (`heart-simulator/src/data/content/medications.ts`,
  `src/lib/sim/meds.ts`).
- [ ] 2026-11-14 — Case authors' choices left open by the contraindication work (each is two distinct mistakes on one
  act, kept on purpose): consent and time-out before access; a stable cardioversion without sedation; LVAD no-equipment
  with the transport rules; temp-wire escape suppressant with the procainamide rules; torsades pacing before magnesium
  with pacing without analgesia; after the radial cocktail under 90, IC nitroglycerin charged again for the low
  pressure. The cocaine case's "sedation" is midazolam alone (handled in `cocaineField.ts`); a new case that redefines
  "sedation" needs the same care, or a per-case drug list in `rules/charge.ts` `DRUGS_OF`.

- [ ] 2026-11-12 — A frozen 12-lead per recording in the case simulator (today the 12-lead tab is live, with a "the
  patient has changed — repeat it" note): needs a renderer that draws a fixed 10 s window for a profile and rate,
  not tied to the shared clock (`heart-simulator/src/components/ecg/ECGRenderer.tsx` is tied to it).
- [ ] 2026-11-12 — The VT condition page outside Give meds (Overview, Hemodynamics) still shows the VT profile's
  cardiogenic-shock heart until Give meds is opened (`src/components/panels/RightPanel.tsx`, `src/lib/actions.ts`);
  Give meds now offers stable / unstable.
- [ ] 2026-10-22 — The start hook lists only `claude/*` and `codex/*` branches, but web sessions now get `ccr-*`
  branches, so unmerged work there goes unreported (it missed `ccr-fcd6b419-beq5mr`). Add `ccr-*` to the fetch
  refspec and listing (`.claude/hooks/session-start.sh:275`) and a case to `session-start.test.sh`.

- [ ] 2026-10-18 — **Better-fitting images where the catalog uses a near match** (every item has a real
  image; captions say when the setting differs): damping at a coronary ostium (now: innominate artery), a
  reperfusion VF strip from primary PCI, Bezold–Jarisch during RCA reperfusion, a vasovagal drop during
  sheath removal, a cath lab time-out and closed-loop exchange, a Hemochron ACT analyzer, vial photos of
  protamine, bivalirudin, cangrelor, verapamil, nitroglycerin and fentanyl (bivalirudin and cangrelor show
  the molecule), an ipsilateral-oblique femoral sheath angiogram, an AL1 (not AL 0.75) guide. Rules: only
  CC BY / CC BY-SA / CC0 / public domain — check the article's own licence **text** (one "CC BY"-linked
  article said NonCommercial), credit and link it, mark crops. Wikimedia: ask for standard thumbnail widths
  (960 / 1280 px), not original files — originals were throttled (HTTP 429, 10-minute waits).
- [ ] 2026-11-12 — More simulator cases (one file each in `heart-simulator/src/lib/sim/scenario/scenarios/`, its own
  `tests/scenario-*.test.ts` and an ideal run in `tests/idealRuns.ts`; declare the patient's Problems, see the 30 of
  2026-11-14): an EP-lab case; asystole; a calcium-channel-blocker overdose; a second LVAD case. (The left main and a
  temporary-wire pacing case shipped on 2026-11-14.) A 'terminate resuscitation' action needs case-level design (each
  arrest case decides when stopping is right) — the engine deliberately has none.
- [ ] 2026-10-18 — Simulator 12-lead is live (always the current rhythm, with a "the patient has
  changed — repeat it" note); a frozen tracing per recording would be more realistic.

- [ ] 2026-10-16 — The tutor's `careField` (`heart-simulator/src/lib/tutor.ts`) is still a private helper; move it
  into `heart-simulator/src/lib/scope.ts` with a test, as was done for the defibrillator's permissions on 2026-11-12.
- [ ] 2026-10-16 — `next lint` is removed in Next.js 16. Before upgrading Next, switch
  `heart-simulator` to the ESLint CLI with a flat config (`eslint.config.mjs`).
- [ ] 2026-10-16 — `heart-3d-model/index.html` is an unused legacy page from the first commit.
  Remove it, or keep it deliberately and say so in the README.

## Done

- [x] 2026-12-27 — **Graphics accuracy pass** (session `claude/vibrant-hypatia-hk6xan`, see SESSION_LOG.md): the 3D
  body atlas rebuilt with lungs and spinal cord added (`2e0924b`); the drawings of the body-system tools corrected in
  all eleven modules (`762ec3c` … `00ba384`); heart module: pacing spikes and SYNC markers on the bedside monitor
  (`1f3c39e`), the pulmonary / aortic valve tags and the ejection stream of the cut-open heart (`97e97b7`). AI-checked,
  not clinically reviewed: open points in `docs/full-body/CLINICAL_REVIEW_QUEUE.md`.

- [x] 2026-12-10 — **Vercel Web Analytics** (`fadd5c6`, session `claude/trusting-fermat-652vz1`): page views on
  the live site; switched on in the Vercel dashboard by the owner.

- [x] 2026-12-06 — **One body, no Male / Female switch; female and male differences listed where they occur**
  (`65a05ce`, session `ccr-fd231482-flp86o`): notes with links in the atlas and on each module's Start tab; the female
  model removed (in git history at `cd27a5a`).

- [x] 2026-12-06 — **Whole body: all eleven modules, 34 specialty pathways, female body** (session
  `ccr-fd231482-flp86o`, see SESSION_LOG.md): nervous, renal, digestive, muscular, skeletal, integumentary, endocrine,
  lymphatic-immune, reproductive and hematology-labs built to the module floor (about 95 pages, 28 conditions each with
  its flowchart, 6 courses, 10 cases, 70 questions, 3 tools each) and promoted to preview; an AI accuracy check of each
  (`docs/full-body/review/`); the specialty pathways curated; the female body atlas with a Male / Female switch; the
  heart models traced; search ranking fixed; flowchart layout tested for all 350 graphs; docs and registers updated.

- [x] 2026-11-14 — **30 new cases, ER roles and every contraindication** (session `claude/vigilant-goodall-e7bs4b`,
  continued, see SESSION_LOG.md): ER Nurse and ER Doctor roles with an emergency-department setting and notes on every
  library page; 30 new independently checked cases (10 field, 10 cath lab, 10 ED; 47 in all); "What do you do next?" as
  a menu; 12-lead and BP keys on the case monitor; the scene-safety step removed; every treatment and drug judged on its
  label and guideline contraindications in the simulator, Give meds (history, age, drug clock), the drug cards (21 new),
  the action menu and the tutor, with new SCAD, CPAP and rapid sequence intubation pages; stacking two QT-prolonging
  antiarrhythmics in Give meds is now judged (`e6cbacd` … `497e358`, 134 commits; merged by this session's
  end-session merge).
- [x] 2026-11-12 — The 2026-11-12 work is live: Vercel's free plan had hit its 100-deployments-a-day limit, so the
  merge `f989e95` did not build; after the owner upgraded to Pro, a production deployment of `main` at `d82ec9a`
  (`dpl_9VTodVvH6BSX83Kpg7QYutWkbA4h`) was READY on https://cardiacmap.stationinsight.com.
- [x] 2026-11-12 — **A teaching app to be proud of** (session `claude/vigilant-goodall-e7bs4b`, see SESSION_LOG.md):
  eight guided courses with checks, a rhythm trainer, audible heart sounds, a 198-term glossary, a first-visit
  welcome, a pulse-ox waveform and capnogram, the whole library brought up to the 2025 AHA and ACC/AHA guidelines,
  an ECG engine that never drops beats, AIVR, six new simulator cases (beta-blocker overdose, AF with RVR, stable
  VT, hyperkalemia in dialysis, PEA arrest, no-reflow) each independently checked, six more Give-meds drugs
  (insulin + dextrose, albuterol, sotalol, ticagrelor, clopidogrel, prasugrel), the case simulator's shared rules
  corrected, two screen reviews (40 findings) and a final integration review (26 findings) fixed and re-checked,
  a Playwright browser test (64 checks on five screen sizes) in CI, and the defibrillator's role permissions in
  `scope.ts` with tests (`e4076b1` … `e7f4734`, 92 commits; merged by this session's end-session merge).
- [x] 2026-10-26 — A small **Feedback** button in the top-right corner of every screen opens the feedback form
  (`81c2c6b`).
- [x] 2026-10-26 — Feedback from learners (bugs, improvements, feature ideas; offline-safe) with the owner's admin
  login at the bottom of the main menu, a feedback dashboard, a top-bar bell and new-report alerts; Supabase tables
  `cardiac_feedback` / `cardiac_admins` with row-level security in the shared "Where's my note" project (`eac2928`).
  The owner added the two Vercel settings (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`); checked
  on the live site after the merge `ce12123`: Send feedback present, Admin login switched on.

- [x] 2026-10-22 — Give meds from any condition (19 drugs, effects on the live 12-lead, verdicts on drug and dose)
  with the 2026-10-19 clinical review fixes, ported onto the new layout (`ac752a0`, `2ca8e53`; from `06b9370`,
  `1c083da`). All of `ccr-fcd6b419-beq5mr` has now shipped.

- [x] 2026-10-22 — EKG: the newly drawn trace (behind the sweep line) came out thin and dashed on phones while the
  rest was thick; each frame no longer erases over the newest trace (`df1d669`).

- [x] 2026-10-22 — 3D heart: standard one- / two-finger gestures (turn, pinch zoom, pan), smooth dragging, taps that
  don't fly the camera, the whole heart in view on an upright phone (`1b4c0ea`, ported from `4f9200f`). Topic pages
  scroll as one with pinned section buttons above the title and foldable summary / Focus boxes (`82ae263`).

- [x] 2026-10-22 — Opening a condition or rhythm left the old rhythm on the EKG until the sweep painted over it
  (and never changed it while paused); it now fills every tracing at once. Phones open the EKG on the 12-lead
  (`2e3c9ee`).

- [x] 2026-10-22 — Navigation revamp: one main menu handles everything (role, search, continue, simulator, every
  library section, tools, guided starts, quiz, tutor, help, install); the top bar is Menu / Back / title / search;
  the EKG slides up from a bottom bar and the 3D heart slides down from a top bar; the phone tab bar, mode tabs,
  Library / Info buttons and the Library's tab strip (hard to read on phones) are gone (`9568e80`).

- [x] 2026-10-18 — Cath lab simulator for the tech, the nurse and the cardiologist: six lab cases worked step
  by step (devices, views, drugs; reads of pressures, FFR, stent sizing and angiograms) and a cath lab
  catalog of 78 entries in the Library (`005340b`, `7310763`, `0ca5166`, `307c250`, `b2a5c18`).
- [x] 2026-10-18 — Electrode lab: a 3D patient with correctly placed electrodes (limb electrodes on the
  shoulders and lower abdomen) and a line through the 3D heart showing where each lead looks from
  (`7fcb663`, `7151011`).
- [x] 2026-10-18 — Real images for every cath lab catalog item (114 in all) and same-patient before / after
  angiograms for all five lab cases, read by the learner (`e38e062`, `48cd2eb`, `c5cb439`, `e1151a4`,
  `a7db0f7`). Reads are checked by the app itself ("Feedback") — no preceptor / FTO wording (`41bc679`).

- [x] 2026-10-18 — Real cath lab images: 27 figures from open-access articles (CC BY 4.0 / 3.0, licence text
  checked, credited and linked) in `public/cath-images/`; the anterior, inferior, FFR and shock cases show
  the real culprit angiogram — and the FFR case the real pressure-wire console — for the tech, nurse or
  cardiologist to read before treating; 21 catalog items show real images (`3490631`, `61ea7f2`). The owner
  opened the environment's network access, which this needed.

- [x] 2026-10-18 — The phone / browser Back button left the app; it now steps back through the app's pages
  (screens, opened items, drawers, overlays, simulator views), asks before leaving a case, and asks before
  leaving the app from Home (`ae5bf42`).
- [x] 2026-10-18 — Simulator 12-lead: the app no longer reads the tracing for the learner; they choose their
  read from all interpretations and the FTO / preceptor confirms or corrects it at once (`92315a6`).

- [x] 2026-10-18 — Navigation made easier to learn: Home page, Home / Learn / Simulator tabs (bottom
  bar on phones), labelled Library / Info buttons, Back in the info panel, a card when you tap the
  heart, first-time tips, Electrode lab always visible, clearer dock labels (`5581410`, `2afbd0b`).
- [x] 2026-10-18 — Codex requests: the "Pressure & volume" welcome card now lands on the Wiggers view
  and "Watch one heartbeat" slows to 0.25× (`2afbd0b`).
- [x] 2026-10-18 — Case simulator as its own screen: six condition cases with role-scoped actions that
  change the monitor, 12-lead and story, ending in a scored review (`2e62dd1`, `5581410`, `2afbd0b`).
- [x] 2026-10-18 — Electrode lab mannequin replaced with a realistic human body built from the CC0
  MakeHuman mesh (`7151011`).

- [x] 2026-10-18 — Monitor / Defib waveforms (ECG, SpO₂ pleth, capnogram) showed as dots on phones and
  the row dividers turned solid white; both fixed (`01b51d4`).
- [x] 2026-10-17 — Production fully on `main`: the owner switched GitHub's default branch and Vercel's
  production branch; the temporary bridge push was removed from `CLAUDE.md`, `AGENTS.md` and the
  start hook, and the merge of this change deployed from `main` as Production.
- [x] 2026-10-17 — Live 12-lead is the default ECG view (every lead sweeps at once, one sweep line per
  column, like a monitor); the paper format stays as "Printout" (`3a1ed71`).
- [x] 2026-10-17 — Straight line drawn across the ECG rhythm strip at the start of about half the
  sweeps (floating-point wrap in the sweep maths) fixed, with a regression test (`5400102`).
- [x] 2026-10-16 — Codex's UI foundation (PR #2 work, landed on `main` as `4c345d1`) merged with the
  phone / tablet layout, PWA and session protocol; Codex's own protocol files folded into
  `CLAUDE.md` / `AGENTS.md` / `SESSION_LOG.md`, root `README.md` corrected.
- [x] 2026-10-16 — Codex's validation items resolved: `npm ci` works (lockfile regenerated with
  npm 11), a Vitest suite (129 tests) and GitHub Actions CI exist, and the logo is the owner's own
  heart logo (`heart-simulator/public/logo.webp`), now also in the header.
- [x] 2026-10-16 — Production switched to `main` in the protocol (owner's decision): every
  "end session" merges into `main`; `.claude/production-branch`, `CLAUDE.md`, `AGENTS.md` updated,
  with a temporary bridge to the old branch until the Vercel / GitHub switch; PR #2 retargeted to `main`.
- [x] 2026-10-16 — Codex added as the UI / graphics agent with Claude as lead: `AGENTS.md`,
  `scripts/session-start.sh`, "Working with Codex" in `CLAUDE.md`, and the start report now lists both
  agents' unmerged branches and flags files changed on both.
- [x] 2026-10-16 — Start/end-session protocol adopted from the sibling repos (MyTradeCrate,
  Station Insight, Response-Insight), adapted for this repo: `CLAUDE.md`,
  `.claude/hooks/session-start.sh` (+ `session-start.test.sh`, 58 checks), `.claude/settings.json`,
  `.claude/production-branch`, `SESSION_LOG.md`, this file; `typecheck`, `test` and `check` npm
  scripts and a Vitest suite (122 tests) so the session-start baseline has real checks.
- [x] 2026-10-16 — Installable app (PWA) with the new heart logo: manifest, icons, offline service
  worker, install button and iPhone instructions (`c8212a5`).
- [x] 2026-10-16 — Layout adapted to phones, tablets and desktops (`6e9f55d`).
- [x] 2026-10-16 — https://cardiacmap.stationinsight.com connected to Vercel project `cardiac-map`
  (owner added the domain; verified serving).

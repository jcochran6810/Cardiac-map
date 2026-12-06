# CardioSim — Phase 0 audit baseline

A factual inventory of **production CardioSim** before the full-body expansion.

- **Audited commit:** `origin/main` at `1da6f9a8c8a854c582cef7f358434b255d41326a` (merge of 2026-11-14,
  "30 new cases, ER nurse and ER doctor roles, monitor keys, every treatment and drug checked against its
  contraindications").
- **Audit date:** 2026-12-06.
- **Method:** a clean detached worktree of `origin/main` (not the working tree, which other agents were
  editing). `npm ci`, `npm run build`, `npm test` and `npx next start -p 3477` were run in its
  `heart-simulator/`. Counts were measured by a temporary Vitest file that imported the data modules and
  wrote the numbers out; nothing here is copied from the README without being checked against the code.
  Node 22.23.5, npm 10.9.9, Next.js 14.2.35.
- All paths below are relative to `heart-simulator/` unless they start with `/` or `.github`.
- Screenshots of every main screen are in [`baseline/`](baseline/README.md).

Section 12 lists where the README (or another document) and the code disagree. Section 13 lists what the
expansion most needs to know.

---

## 1. Routes and navigation

### 1.1 Routes (Next.js app router, `app/`)

| Route | File | What it is |
| --- | --- | --- |
| `/` | `app/page.tsx` | The whole app. Client-only: `dynamic(() => import('@/components/AppShell'), { ssr: false })` with a logo placeholder while it loads. |
| `/monitor` | `app/monitor/page.tsx` | Projector / second-screen monitor (`src/components/monitor/MonitorWindow.tsx`), also client-only. Mirrors the main window over a `BroadcastChannel` named `cardiosim-monitor` (`src/lib/sim/projector.ts`). Same browser only. |
| `/api/health` | `app/api/health/route.ts` | `GET` → `{ status, name, version: '2.0.0', timestamp }`. |
| `/api/content/bootstrap` | `app/api/content/bootstrap/route.ts` | `GET` → library counts, the seven roles with their scope framework, the six view modes, a hard-coded tool list. Nothing in the app calls it. |
| `/icon.png`, `/apple-icon.png` | `app/icon.png`, `app/apple-icon.png` | Icons. |
| `/_not-found` | (Next default) | |

`app/layout.tsx` sets the metadata, the manifest link, `<html lang="en" class="dark">` and mounts `PwaInit`
(`src/components/ui/InstallApp.tsx`). There is no middleware, no `vercel.json`, no server actions and no
dynamic route segment.

Both API routes are **prerendered as static content** by the build (the route table marks them `○`), so
`/api/health`'s `timestamp` is the build time, not the request time.

### 1.2 In-app navigation

The app is a single page. Nothing is a URL.

- **Screens:** `mode` in `src/store/useAppStore.ts` — `'home' | 'courses' | 'learn' | 'simulator'`
  (main menu, course list, the learning workspace, the case simulator). `AppShell.tsx` renders by `mode`.
- **Inside `learn`:** the library section is `activePanelCategory`
  (`'anatomy' | 'coronary' | 'conduction' | 'conditions' | 'procedures' | 'medications' | 'cathlab' | 'cases'`);
  the item being read is held by a different store per section (see 2.1); the two drawers are
  `heart` and `ecg`, each `'closed' | 'open' | 'full'`; `rightPanelTab` is the section of the item's page.
- **Overlays:** `helpOpen`, `glossaryOpen` (+ `glossaryTerm`), `quizOpen` in `useAppStore`; the tutor in
  `useTutorStore`; the feedback form and admin panel in `useFeedbackStore`.
- **Opening things:** `src/lib/actions.ts` is the one place that opens items and tools —
  `openById(id)` (routes an id to `openStructure` / `openCondition` / `openProcedure` / `openMedication` /
  `openCathLab` / `openCase`), `openTool('heart' | 'ecg' | 'lab' | 'defib' | 'wiggers')`, `openCategory`,
  `openTreatment`, `showConditionEcg`, `showCineView`, and `kindOf(id)` / `nameOf(id)`.
  `kindOf` decides an id's kind from the canonical id lists in `src/types/content.ts`, the prefix `cl-`
  (cath lab catalog) and `CASE_DATA`.
- **History** (`src/lib/backNav.ts`, about 400 lines, tested by `tests/back-nav.test.ts`): every page of the
  app is one browser history entry so the phone's Back button walks the app instead of leaving it. A page is

  ```ts
  interface Page {
    mode: AppMode; cat: PanelCategory | null; item: string | null; tab?: string;
    list: boolean; heart: DrawerState; ecg: DrawerState; lab: boolean;
    overlay: 'quiz' | 'tutor' | 'help' | 'glossary' | 'feedback' | 'admin' | null;
    sim: 'list' | 'case' | 'actions' | 'review'; run: number;
    lesson: string | null;      // "course/lesson", or TRAINER_PAGE = 'tool/rhythm-trainer'
    drill?: string | null;
  }
  ```

  It is computed from the stores (`currentPage()`), compared with the top of an in-memory stack, and written
  with `history.pushState({ cardiosim: idx, page }, '')` / `replaceState` — **with no URL argument**, so the
  address bar always reads `/`. `popstate` restores the page into the stores. Leaving a case in progress
  asks first; on the main menu the first Back says "press Back again to leave".

### 1.3 Deep links, hash and query

**There are none.** A search of `src/` and `app/` for `location.hash`, `location.search`, `searchParams`,
`URLSearchParams` and `hashchange` finds nothing; the only `pushState` / `replaceState` / `popstate` use is
`backNav.ts`. A reload always lands on the main menu, and no screen can be bookmarked or shared.

- `/#welcome` appears only in `e2e/smoke.spec.ts`, where the test's own init script uses it to decide
  whether to pre-set `cardiosim.welcomed`. The app does not read it.
- The only second entry point is `/monitor` (also the manifest's one shortcut).
- The service worker reads `?v=<build id>` on its own script URL (`/sw.js?v=…`).

---

## 2. State and storage

### 2.1 Zustand stores

Zustand 5, plain `create()` everywhere — **the `persist` middleware is not used**. Stores that keep
something on the device call `localStorage` by hand.

`src/store/` (18 files):

| Store | Holds | Lifetime |
| --- | --- | --- |
| `useAppStore.ts` | `mode`, `learningLevel` (role 1–7), `viewMode` (six 3D views), labels / flow / vector / auto-rotate toggles, `searchQuery`, `listOpen`, `heart` and `ecg` drawer states, `rightPanelTab`, `activePanelCategory`, help / glossary / quiz open flags, layout flags `compact` / `phone` / `short`. Also exports `LEVEL_LABELS`, `ROLES`, `ROLE_SETTING`, `asLearningLevel`. | Memory, except `learningLevel` → `cardiosim.level` |
| `useSceneStore.ts` | 3D scene: `selectedStructureId`, `hoveredStructureId`, highlights, `cameraPreset` (anatomic and angiographic presets) | Memory |
| `useConditionStore.ts` | `selectedConditionId`, compare id, filters | Memory |
| `useProcedureStore.ts` | `selectedProcedureId`, step index, playing / fluoroscopy / device-overlay flags | Memory |
| `usePharmacologyStore.ts` | `selectedMedicationId`, class and text filters | Memory |
| `useCathLabStore.ts` | `selectedId` of the catalog item | Memory |
| `useCaseStore.ts` | Case study in progress: `activeCaseId`, state id, history, score, debrief | Memory |
| `useECGStore.ts` | `activeProfileId`, layout, theme, gain, sweep speed, key leads / annotations / calipers, selected and inspected lead, `bottomView` (`ecg` / `wiggers` / `defib`), electrode `placement` and mystery flag, `electrodeLab`, `blindBy` and `rateHidden` (hide the answer while a question is open) | Memory |
| `useTimelineStore.ts` | `playing`, `heartRate`, `speed`, and low-frequency mirrors of the simulation (`currentPhase`, `displayHR`, `atrialRate`) | Memory |
| `useSoundStore.ts` | `heartSounds` on/off, `unavailable` | Memory |
| `useMedStore.ts` | Give meds: patient weight / age / history, doses given, the log and strip marks; pending effects live in module variables read by the simulation loop | Memory |
| `useSimStore.ts` | Case simulator: `scenarioId`, `state` (`SimState`), `review`, `reviewOpen`, `sheetOpen`, `run`, and `best` (best score per `"scenarioId:role"`) | Memory, except `best` → `cardiosim.sim.best` |
| `useQuizStore.ts` | The quiz round: `deck`, `idx`, `choice`, `score` | Memory |
| `useTutorStore.ts` | Tutor open flag and the conversation (`TutorMessage[]`) | Memory |
| `useCourseStore.ts` | `active` lesson, this run's `answers`, `finished`, `restored`, and `progress` per `"course/lesson"` | Memory, except `progress` → `cardiosim.courses.v1` |
| `useDrillStore.ts` | Rhythm trainer: open flag, set, question, this visit's tallies, and `stats` / `best` | Memory, except `stats` + `best` → `cardiosim.drill.v1` |
| `useLearningStore.ts` | What has been studied and quiz / case-study results | **All persisted** → `cardiosim.progress.v2` |
| `useFeedbackStore.ts` | Feedback form open flag and draft, admin panel flag, admin status / email, unread count, alert | Memory (the draft survives closing the form, not a reload) |

Stores defined outside `src/store/`:

| Store | File | Holds |
| --- | --- | --- |
| `useContentStore` | `src/lib/content.ts` | The lazily imported content library (`lib`, `error`, `loading`) |
| `useBackNavStore` | `src/lib/backNav.ts` | `exitHint`, `canGoBack`, `previous` page |
| `useWelcomeStore` | `src/lib/welcome.ts` | First-visit card: `open`, `picked`, `notice` |
| `usePwa` | `src/lib/pwa.ts` | Install prompt event, `standalone`, `ios` |
| `useDefibStore` | `src/lib/sim/defib.ts` | The whole monitor-defibrillator trainer state (mode, energy, charge, pacer, CPR, vitals, drug counts, log, `trainee`, `mirror` …) |
| `useOverlayCover` | `src/components/scene/overlayCover.ts` | Which 3D overlay panels cover the view |
| `usePickerFocus` | `src/components/simulator/ScenarioPicker.tsx` | The case card search asked the picker to show |

The simulation clock itself is not a store: `sim` in `src/lib/sim/simulation.ts` is a module singleton driven
by `src/components/sim/SimulationDriver.tsx`.

### 2.2 Browser storage actually used

Found by searching `src/` and `app/` for `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie`,
`caches.` and `BroadcastChannel`. **Only `localStorage` is used** by the app's own code: no
`sessionStorage`, no IndexedDB, no cookies. Every access is wrapped in `try / catch` (private mode falls
back to memory).

| Key | Owner | Shape | Cleared by "Reset my progress"? |
| --- | --- | --- | --- |
| `cardiosim.level` | `src/store/useAppStore.ts` | `"1"`…`"7"` (role id; default 2 when absent) | No |
| `cardiosim.welcomed` | `src/lib/welcome.ts` | `"1"` once the welcome card is closed (`cardiosim.level` being present also counts as seen) | No |
| `cardiosim.hint.<key>` | `src/lib/hints.ts` (`useOnceHint`) | `"1"` when a first-time tip is dismissed. Two keys exist: `cardiosim.hint.heart` (`SceneOverlay.tsx`) and `cardiosim.hint.ecg-leads` (`BottomDock.tsx`) | No |
| `cardiosim.fold.<key>` | `useFold` in `src/components/layout/RightPanel.tsx` | `"open"` / `"closed"`. Two keys: `cardiosim.fold.summary`, `cardiosim.fold.focus` | No |
| `cardiosim.installBanner` | `src/components/ui/InstallApp.tsx` | `"1"` when the install banner is dismissed | No |
| `cardiosim.progress.v2` | `src/store/useLearningStore.ts` | `{ structuresViewed: string[], conditionsStudied: string[], proceduresReviewed: string[], medicationsReviewed: string[], cathlabStudied: string[], casesCompleted: string[], caseScores: Record<id, { correct, total }>, quizAttempts: { questionId, correct, timestamp }[] }` (attempts capped at the last 500; missing fields are filled from an empty default on load) | **Yes** |
| `cardiosim.courses.v1` | `src/store/useCourseStore.ts` | `Record<"course/lesson", { step, done, correct, total, at, rerun?, answers?: Record<stepIndex, { ok, solved, tries, picked? }> }>` | **Yes** |
| `cardiosim.drill.v1` | `src/store/useDrillStore.ts` | `{ stats: Record<"setId:profile", DrillStat>, best: Record<setId, number> }` | **Yes** |
| `cardiosim.sim.best` | `src/store/useSimStore.ts` | `Record<"scenarioId:role", percent>` | **Yes** |
| `cardiosim.feedback.queue` | `src/lib/feedback/feedback.ts` | `FeedbackReport[]` waiting to be sent (at most 20); removed when empty | No |
| `cardiosim.admin.session` | `src/lib/feedback/admin.ts` | Supabase Auth session (written by supabase-js as its `storageKey`); only on a device where the admin signed in | No |

**"Reset my progress"** (`resetProgress` in `src/components/layout/HelpOverlay.tsx`) calls
`useLearningStore.resetProgress()`, `useCourseStore.resetProgress()`, `useDrillStore.resetStats()`,
`useQuizStore.end()`, removes `cardiosim.sim.best` and empties `useSimStore.best`. It says on screen
"Your role and any case in progress are kept."

Other browser stores:

- **Cache Storage** (service worker, `public/sw.js`): `cardiosim-shell-<build id>` and `cardiosim-models-v1`.
- **BroadcastChannel** `cardiosim-monitor` (main window → `/monitor`).
- **History state**: `{ cardiosim: number, page: Page }` per entry.

The storage keys carry ad-hoc version suffixes (`.v1`, `.v2`) and there is **no migration code**: a store
reads its key, falls back to empty on a parse error, and that is all. Keys are per origin, not per user —
there are no accounts for learners.

---

## 3. Content: schemas and measured counts

### 3.1 Where content lives and how it loads

- Types: `src/types/content.ts`, `src/types/course.ts`.
- Canonical id lists (`as const` arrays that also drive `kindOf`): `STRUCTURE_IDS`, `CONDITION_IDS`,
  `PROCEDURE_IDS`, `MEDICATION_IDS`, `ECG_PROFILE_IDS` in `src/types/content.ts`.
- Library data: `src/data/content/` (`structures-a/b.ts`, `conditions-a/b/c.ts`, `procedures-a/b.ts`,
  `medications.ts`, `cathlab-a/b/c.ts`, `quiz.ts`, merged in `index.ts` and `cathlab.ts`),
  `src/data/courses/` (one file per course), `src/data/caseData.ts`, `src/data/glossary.ts`,
  `src/data/cathImages.ts`, `src/data/medicationGroups.ts`.
- Everything is **TypeScript object literals** — plain strings and string arrays. No Markdown, no MDX, no
  JSON files, no CMS, no database for content.
- The library is one dynamic import: `loadContent()` in `src/lib/content.ts` does `import('@/data/content')`
  once and puts `{ structures, conditions, procedures, medications, cathlab, quiz, courses }` in
  `useContentStore`. Components read it with `useContent()` (null until loaded).

### 3.2 Schemas (fields as declared)

- **`StructureContent`**: `id, name, group, synonyms[], summary, levelNotes, overview[], anatomy[],
  physiology[], clinical[], ecg[], imaging[], procedures[], teaching[], bloodSupply?, relatedConditions[],
  relatedProcedures[]`.
- **`ConditionContent`**: `id, name, category, synonyms[], summary, levelNotes, overview[], anatomy[],
  pathophysiology[], symptoms[], ecg[], imaging[], medications[], fieldCare[], hospitalCare[],
  cardiologyCare[], procedure[], complications[], teaching[], redFlags[], affectedStructures[],
  relatedProcedures[], relatedMedications[]`.
- **`ProcedureContent`**: `id, name, category, summary, levelNotes, overview[], indications[],
  contraindications[], anatomy[], accessSite, steps[{ title, description }], ecg[], equipment[],
  complications[], postCare[], teaching[], targetStructures[], relatedConditions[]`.
- **`MedicationContent`**: `id, name, brandNames[], drugClass, summary, levelNotes, mechanism[],
  indications[], dosing[], contraindications[], adverseEffects[], ecgEffects[], hemodynamics[],
  monitoring[], interactions[], teaching[], relatedConditions[]`.
- **`levelNotes`** is a positional tuple of five or seven strings, one per role id (1 EMT … 7 ER doctor),
  read through `levelNote()` in `src/lib/content.ts`. Measured: all 211 library pages carry seven.
- **`CathLabItem`**: `id` (prefix `cl-`), `name, group, synonyms?, summary, details[], roles { tech, rn, md },
  numbers?, pearls?, view?, image? { keys?, want }, sim?[], related?[]`.
- **`QuizQuestion`**: `id, question, options[], correctIndex, explanation, level, alsoFor?, topic,
  ecgProfile?, heartRate?, relatedIds?`.
- **`CaseData`** (case studies): `id, title, difficulty, ecgProfile, heartRate, vitals, presentation,
  history, physicalExam, guidelines[], medications[], keyInterventions[], pitfalls[], disposition,
  teaching[], decisions[CaseDecision], roleBriefs?`.
- **`Course` → `Lesson` → `LessonStep`**: a step is `title, text[], look?, show?: StepShow, check?,
  roleNote?, more?[]`. `StepShow` drives the screen (`rhythm, hr, heart` view, `structure, highlight[],
  camera, flow, labels, vector, ecg` panel, `layout, lead, inspect, speed, focus, both, placement`).
  A check is `choice`, `tap` (tap a structure on the heart) or `lead` (tap an ECG lead).
- **`GlossaryTerm`**: `id, term, aka?[], def, group, see?` (one library id).
- **`CathImage`**: `src, width, height, alt, caption, credit, license, licenseUrl, source`.
- **`Scenario`** (simulator, `src/lib/sim/scenario/types.ts`): `id, title, summary, setting
  ('field' | 'ed' | 'cathlab'), roles[], difficulty, conditionId?, briefing, initial { rhythm, vitals, pulse?,
  phase?, lvad? }, facts, images?`, plus events, critical steps, harms and timings.
- **`Intervention`**, **`Harm`** (a rule), **`ECGProfile`**, **`MedDef`** (Give meds), **`DrillSet`**: in
  `src/lib/sim/scenario/types.ts`, `src/lib/ecg/profiles.ts`, `src/lib/sim/meds.ts`, `src/lib/drill.ts`.

### 3.3 Measured counts

| Content | Count | Notes |
| --- | --- | --- |
| Anatomy structures | **62** | chambers 6 · septa 5 · valves 4 · great vessels 8 · layers 4 · subvalvular 5 · coronary 21 · conduction 9 |
| Conditions | **43** | rhythm 8 · AV block 4 · bundle branch 3 · ventricular 4 · ischemia / MI 6 · cardiomyopathies 3 · heart failure & shock 3 · valvular 3 · pericardial 2 · congenital 3 · systemic & device 4 |
| Procedures | **44** | cath lab 10 · EP & devices 8 · structural 9 · vascular 5 · surgery 4 · emergency & bedside 8 |
| Medications (drug cards) | **62** | eight groups in `medicationGroups.ts`: 14 · 4 · 9 · 3 · 8 · 6 · 7 · 11 |
| Cath lab catalog items | **79** | eleven groups: views 10 · access 5 · catheters 7 · wires 2 · balloons & stents 5 · physiology & imaging 5 · support 4 · hemodynamics 8 · drugs 15 · complications 13 · team 5 |
| Cath images | **114** | 114 files, each used by a catalog item or a case. CC BY 4.0 83 · CC BY 3.0 12 · CC BY-SA 4.0 8 · CC BY-SA 2.5 1 · public domain 10 |
| Glossary terms | **199** | nine groups: heart 20 · ecg 41 · rhythm 21 · flow 29 · acs 18 · arrest 12 · cathlab 25 · drugs 15 · conditions 18 |
| Quiz questions | **66** | 17 topics; `level` 1: 8 · 2: 32 · 3: 8 · 4: 4 · 5: 14 (none at level 6 or 7); 19 put a live strip on screen. Offered per role by `quizForRole`: EMT 8 · Paramedic 40 · ER Nurse 44 · ER Doctor 49 · Cath Lab Tech 39 · Cath Lab RN 43 · Cardiologist 66 |
| Case studies (`CASE_DATA`) | **9** | 38 decision points; beginner 1 · intermediate 3 · advanced 3 · expert 2 |
| Courses | **8** | none marked `draft` |
| Lessons | **50** | 6–12 steps each; 420 stated minutes in all |
| Lesson steps | **410** | 140 carry a `roleNote` |
| Lesson checks | **333** | choice 252 · tap 45 · lead 36 |
| Simulator scenarios | **47** | field 20 · emergency department 10 · cath lab 17; intermediate 21 · advanced 26; 42 name a `conditionId`; 14 carry real images (22 image links) |
| Scenarios per role | | EMT 14 · Paramedic 20 · ER Nurse 10 · ER Doctor 10 · Cath Lab Tech 17 · Cath Lab RN 17 · Cardiologist 17 |
| Interventions (simulator actions) | **189** | assess 19 · monitor 17 · imaging 18 · airway 8 · access 5 · meds 59 · devices 17 · resus 13 · procedure 13 · team 20 |
| Interventions offered, role / own setting | | EMT / field 48 · Paramedic / field 86 · ER Nurse / ED 96 · ER Doctor / ED 109 · Cath Lab Tech / lab 84 · Cath Lab RN / lab 108 · Cardiologist / lab 149 |
| Built-in rules (`BUILT_IN_HARMS`) | **256** | `rules/rhythm.ts`, `acs.ts`, `support.ts`, `procedures.ts`, `added.ts`, `scope.ts` |
| 12-lead / test read options | **45** | `reads.ts`, four groups |
| ECG profiles | **58** | plus 17 aliases; all 43 conditions map to a profile (`CONDITION_TO_PROFILE`) |
| Rhythm trainer sets | **3** | `core` 10 rhythms (strip) · `blocks` 10 (strip) · `twelve` 11 (12-lead); 31 items |
| Give-meds drugs | **26** | antiarrhythmics & rate control 9 · bradycardia & arrest 2 · electrolytes 6 · coronary care & other 9; 35 patient-history chips |
| Cine (angiographic) views | **9** | `src/lib/cathlab/views.ts` |
| Roles | **7** | ids 1–7, listed in the order `ROLES = [1, 2, 6, 7, 3, 4, 5]` |

Courses in detail:

| Course (`id`) | Level | Roles | Lessons | Steps | Checks |
| --- | --- | --- | --- | --- | --- |
| How the heart works (`heart-basics`) | beginner | all seven | 5 | 32 | 19 |
| The chest pain call (`chest-pain-call`) | core | 1, 2 | 6 | 46 | 40 |
| Reading an ECG from scratch (`ecg-foundations`) | beginner | 2–7 | 7 | 61 | 43 |
| Recognizing rhythms (`rhythm-recognition`) | core | 2–7 | 7 | 59 | 51 |
| Finding a heart attack on the 12-lead (`stemi`) | core | 2–7 | 7 | 57 | 50 |
| Cardiac arrest and the defibrillator (`cardiac-arrest`) | core | 1, 2, 4, 6, 7 | 7 | 57 | 49 |
| Pressure, volume and heart sounds (`hemodynamics`) | advanced | 3, 4, 5 | 5 | 44 | 36 |
| Cath lab foundations (`cath-lab`) | core | 3, 4, 5 | 6 | 54 | 45 |

Volume of prose (word counts of every string in each module, a rough size guide): courses about 91,000;
conditions 51,000; structures 47,000; procedures 42,000; medications 35,000; cath lab catalog 34,000;
glossary 6,000. `src/` is about 98,600 lines of TypeScript, of which `src/data/` is about 34,800;
`tests/` is about 42,500.

---

## 4. Tools and simulations

| Tool | Files | Notes |
| --- | --- | --- |
| **3D heart** | `src/components/scene/HeartScene.tsx` (canvas, models, picking), `SceneOverlay.tsx` (view buttons, toggles, camera presets, cycle box, peek card), `Labels3D.tsx` + `labelPlacement.ts`, `ConductionSystem.tsx`, `FlowParticles.tsx`, `LeadVector.tsx`, `CArmTracker.tsx`, `heartMaterial.ts`, `overlayLayout.ts`; `src/lib/scene/orbit.ts`; `src/lib/anatomy/` (`landmarks.ts`, `activation.ts`, `aha17.ts`, `frames.ts`, `labelSets.ts`, `categories.ts`); `src/components/anatomy/Bullseye.tsx` | React Three Fiber 8 + drei 9 + three 0.169. Two models: `heart_closed.glb` (exterior) and `heart_open.glb` (sectioned). Six views (`ViewMode`): `external`, `sectioned`, `xray`, `conduction`, `territories`, `activation` (keys 1–6). `<Canvas dpr={[1, 2]} frameloop="always">` unless paused. |
| **ECG engine** | `src/lib/ecg/engine.ts`, `profiles.ts`, `vector.ts`, `mods.ts`, `sweep.ts`; rendering in `src/components/ecg/ECGRenderer.tsx` (2D canvas); `src/lib/rhythm.ts` (`setRhythm`, `showRhythm`) | Dipole (vector) model projected onto 12 leads plus right-sided and posterior leads; 58 profiles. |
| **Electrode lab** | `src/lib/ecg/electrodes.ts`, `leadViews.ts`, `placement.ts`, `src/lib/anatomy/humanBody.ts`; `src/components/ecg/ElectrodeLab.tsx`, `TorsoModel.tsx` | 10 electrodes on a 3D patient (`human-v1.glb`); swaps and a mystery reversal. |
| **Wiggers / pressure–volume** | `src/lib/physiology/hemodynamics.ts`; `src/components/physiology/WiggersPanel.tsx`, `wiggersLayout.ts` | 2D canvas. |
| **Heart sounds** | `src/lib/physiology/heartSounds.ts`, `src/lib/audio/heartAudio.ts`, `sounds.ts`; `src/components/sim/HeartSoundDriver.tsx`, `src/components/ui/HeartSoundsButton.tsx` | Web Audio, synthesized. |
| **Shared clock** | `src/lib/sim/simulation.ts`, `src/components/sim/SimulationDriver.tsx` | One clock for the heart, ECG, pressures and sounds. |
| **Defibrillator / monitor** | `src/lib/sim/defib.ts` (logic + `useDefibStore`); `src/components/monitor/DefibPanel.tsx`, `MonitorDisplay.tsx`, `MonitorWindow.tsx`; `src/lib/sim/projector.ts` | Manual defibrillation, cardioversion, pacing, AED, CPR; role permissions from `scope.ts`; projector at `/monitor`. |
| **Rhythm trainer** | `src/lib/drill.ts`, `drillRun.ts`; `src/store/useDrillStore.ts`; `src/components/drill/RhythmTrainer.tsx` | Spaced boxes per rhythm (`MAX_BOX` 4, mastered at 3). |
| **Give meds** | `src/lib/sim/meds.ts` (about 2,300 lines); `src/store/useMedStore.ts`; `src/components/meds/GiveMedication.tsx`, `MedEffectBar.tsx` | 26 drugs; dose classes, verdict, timed effects on the live rhythm. |
| **Case simulator** | `src/lib/sim/scenario/` (`engine.ts`, `interventions.ts`, `reads.ts`, `kit.ts`, `labKit.ts`, `edKit.ts`, `types.ts`, `rules/*`, `scenarios/*` — 47 files + index); `src/store/useSimStore.ts`; `src/components/simulator/` | Scored review; settings field / ED / cath lab. |
| **Case studies** | `src/data/caseData.ts`; `useCaseStore`; rendered in `RightPanel.tsx` | Branching decisions with feedback. |
| **Guided courses** | `src/data/courses/`, `src/lib/courses.ts`, `src/store/useCourseStore.ts`; `src/components/courses/CoursesScreen.tsx`, `LessonPlayer.tsx` | A step sets the heart, the ECG and the layout through `StepShow`. |
| **Quiz** | `src/data/content/quiz.ts`; `useQuizStore`; `src/components/tutor/QuizPanel.tsx`, `QuizStrip.tsx` | |
| **Tutor** | `src/lib/tutor.ts` (rule-based, about 860 lines); `useTutorStore`; `src/components/tutor/TutorPanel.tsx` | **No language model and no network call**: it matches the question to a topic or library item and composes an answer from the content. |
| **Glossary** | `src/data/glossary.ts`, `src/lib/glossarySearch.ts`; `src/components/layout/Glossary.tsx` | Overlay. |
| **Search** | `searchLibrary` in `src/lib/content.ts`; `src/components/layout/SearchBox.tsx` | Hit kinds: `structure, condition, procedure, medication, cathlab, case, lesson, tool, simcase, term`. Twelve tool entries are hard-coded in `SearchBox.tsx` (`TOOLS`). Everyday-word aliases in `withAliases`. Client-side only. |
| **Cath lab catalog** | `src/data/content/cathlab*.ts`, `src/data/cathImages.ts`, `src/lib/cathlab/views.ts`; `src/components/cathlab/CathFigure.tsx`, `CArmDiagram.tsx`; `CathLabView` in `RightPanel.tsx` | |
| **Feedback and admin** | `src/lib/feedback/`, `src/store/useFeedbackStore.ts`, `src/components/feedback/FeedbackForm.tsx`, `src/components/admin/` | See section 8. |
| **Shell** | `src/components/AppShell.tsx` (keyboard shortcuts, drawers, mode switch), `src/components/home/HomeScreen.tsx`, `Welcome.tsx`, `src/components/layout/` (`TopBar`, `LeftPanel`, `RightPanel` 853 lines, `BottomDock` 570 lines, `DrawerBar`, `HelpOverlay`, `SearchBox`, `Glossary`, `BackNav`) | `src/components` is 66 files, about 14,200 lines. |

### 4.1 Roles and scope

`src/lib/scope.ts` defines `SCOPES: Record<LearningLevel, ScopeDef>` — `{ level, role, credential,
framework, can[], mustNot[], escalateTo }` for each of the seven roles — plus `roleOf`,
`canUseManualDefib(level)` (false only for the EMT) and `drugAuthority(level)`. Role ids are identifiers,
not a ladder (the comment in `useAppStore.ts` forbids comparing them with `<` or `>`); `ROLE_SETTING` maps a
role to `field`, `ed` or `cathlab`.

Scope reaches content through: `levelNotes` on every library page; `roleNote` on lesson steps;
`quizForRole`; `decisionOwner` for case-study decisions; `Course.roles` and `Scenario.roles`;
`interventionsFor(role, setting)`; the scope rules in `src/lib/sim/scenario/rules/scope.ts`; and the
defibrillator's permissions. Tests: `tests/scope.test.ts`, `tests/role-notes.test.ts`.

The scope frameworks are all **United States** (NHTSA 2019 EMS scope model, state Nurse Practice Acts, RCIS /
SCAI, ABEM / ACEP).

### 4.2 Links between content — what is linked today and what is plain text

Linked (a button that calls `openById`), all by **id arrays kept in the data**:

| Link | Where | Measured |
| --- | --- | --- |
| Structure → related conditions / procedures | `Chips` in `RightPanel.tsx` | 319 + 311 links |
| Condition → affected structures / procedures / drug cards | `Chips` | 256 + 185 + 238 |
| Procedure → target structures / conditions | `Chips` | 243 + 192 |
| Drug card → related conditions | `Chips` | 229 |
| Cath lab item → `related` | `Chips` | 352 links, on all 79 items (to catalog items 227, procedures 51, drugs 40, conditions 34) |
| Cath lab item → simulator cases that use it (`sim` → `labCasesUsing`) | "Practice it in the simulator" | 68 items |
| Cath lab item → its angiographic view (`view`) | turns the 3D heart | 9 items |
| Condition → simulator case | "Practice it in the case simulator" | via `Scenario.conditionId` (42 scenarios) |
| Condition → its ECG, key lead, culprit territory, Give meds | action buttons on the page | from the ECG profile |
| Glossary term → `see` | `Glossary.tsx` | 116 of 199 terms (conditions 52, procedures 27, structures 24, drugs 13) |
| Lesson step → `more` | `More` in `LessonPlayer.tsx`, shown after the step's check is answered | 440 links on 215 of 410 steps (conditions 146, catalog 123, structures 79, procedures 55, drugs 21, case studies 16) |
| Quiz question → `relatedIds` | `QuizPanel.tsx` | 65 of 66 questions |
| Tutor answer → `links` | `TutorPanel.tsx` | per answer |
| Simulator review → catalog items | `ReviewReport.tsx` | up to two |
| Search hit → item, lesson, tool, simulator case or glossary term | `SearchBox.tsx` | |

Plain text (not linked):

- **All body text.** Every section of every page (`overview`, `pathophysiology`, `dosing`, `details`,
  lesson `text`, glossary `def`, case narrative, simulator story lines …) is rendered as plain strings.
  A drug, structure or condition named inside a sentence is not a link.
- **Glossary terms are not linked from text.** The glossary is reached from the main menu, search or the
  tutor; nothing scans page text for terms.
- A condition's `medications[]`, `procedure[]`, `fieldCare[]` … are prose lists; only the separate
  `related*` arrays produce chips.
- Simulator interventions, rules and read options do not link to library pages (only the scenario's one
  `conditionId` and the review's catalog items do).
- Nothing links **into** a lesson, a glossary term or a simulator case from a library page except the
  "Practice it" boxes; there is no "lessons that teach this" list on a library page.
- Cath image `credit`, `license` and `source` are the only outbound web links in the app.

---

## 5. PWA and offline

- **Manifest** `public/manifest.webmanifest`: `id` `/`, `start_url` `/`, `scope` `/`, `display: standalone`,
  `orientation: any`, colours `#0F172A`, categories education and medical, four icons (192 and 512, any and
  maskable, `public/icons/`), two screenshots (`public/screenshots/phone.webp` 390×844,
  `desktop.webp` 1366×768), one shortcut (`/monitor`).
- **Registration** `src/lib/pwa.ts` (`initPwa`, called by `PwaInit` in the root layout): production only,
  `navigator.serviceWorker.register('/sw.js?v=<NEXT_PUBLIC_BUILD_ID>', { scope: '/' })`. The build id is the
  first 12 characters of `VERCEL_GIT_COMMIT_SHA`, or a timestamp (`next.config.js`). `/sw.js` is served
  `no-cache, no-store, must-revalidate`.
- **Service worker** `public/sw.js` (hand-written, no Workbox):
  - Two caches: `cardiosim-shell-<version>` (one per release; older `cardiosim-*` caches are deleted on
    activate) and `cardiosim-models-v1` (kept across releases).
  - **Precached at install:** `/`, `/monitor`, `/manifest.webmanifest`, `/logo.webp` — nothing else.
  - **Runtime strategies** (same-origin `GET` only): navigations **network first**, falling back to the
    cached page after 4 s or when offline (and to `/` when the page was never cached); `/models/*`
    **cache first** into the models cache; `/_next/static/*` **cache first**; everything else
    (images, icons, cath images) **stale-while-revalidate**.
  - **Never cached:** `/api/*`, `/sw.js`, Next.js RSC requests, range requests, other origins (Supabase).
  - **First-visit catch-up:** once the worker is ready the page posts `CACHE_URLS` with every same-origin
    resource it has loaded so far (from `performance.getEntriesByType('resource')`), and again 20 s later.
- **Offline behaviour that follows from this:** the app shell and all JavaScript (which includes every
  content chunk, see section 10) are cached after the first online visit. The **3D models are cached only
  after the heart or the electrode lab has been opened once online** — they are not requested on the main
  menu. **Cath images are cached one by one as they are viewed** and are dropped with the shell cache at
  each release. Feedback written offline waits in `cardiosim.feedback.queue`.
- **Model cache caveat:** `/models/*` is cache-first in a cache that is never cleared, and
  `heart_closed.glb` / `heart_open.glb` are not versioned in their file names (only `human-v1.glb` is).
  Replacing a model under the same name would not reach devices that already cached it.
- **Install UI:** `src/components/ui/InstallApp.tsx` (`beforeinstallprompt` button, iOS "Add to Home
  Screen" steps, a one-time banner on touch devices).
- Not verified here: installing on a real phone or tablet, and real offline use (still an open owner
  action in `fix_list.md`).

---

## 6. Assets and licences

| Asset | Size | Source / licence as recorded |
| --- | --- | --- |
| `public/models/heart_closed.glb` | 2,872,936 B | 60,000 triangles, one mesh, one JPEG texture; glTF `generator` is trimesh. Added in commit `fe3fe56` (2026-03-10, "Replace procedural heart with realistic textured GLB model"). **No source or licence is recorded** in `THIRD_PARTY_NOTICES.md`, the README or the file. |
| `public/models/heart_open.glb` | 3,138,404 B | 101,558 triangles, one mesh, one JPEG texture; same commit; **no source or licence recorded**. |
| `public/models/human-v1.glb` | 330,604 B | 27,404 triangles (body + shorts), no textures. MakeHuman base mesh and targets, **CC0 1.0**; built by `scripts/build-human-model.py`; recorded in `THIRD_PARTY_NOTICES.md`. |
| `public/models/` total | 6,341,944 B | |
| `public/cath-images/` | 114 JPEG files, 7,653,893 B (mean 67 kB, largest 198,720 B) | Open-access journal figures and Wikimedia Commons photos: CC BY 4.0 (83), CC BY 3.0 (12), CC BY-SA 4.0 (8), CC BY-SA 2.5 (1), public domain (10). Credit, licence link and source per image in `src/data/cathImages.ts`, shown in the app; `tests/cathlab-catalog.test.ts` checks each file exists at its stated size and is credited. |
| `public/logo.webp`, `public/icons/*`, `app/icon.png`, `app/apple-icon.png` | 30,774 B; 281,868 B; small | The owner's logo; icons generated from `assets/logo-source.webp`. |
| `public/screenshots/*.webp` | 99,648 B | Manifest screenshots of the app. |

`THIRD_PARTY_NOTICES.md` also credits projects that were read but not copied (SlicerHeart, BSD 3-Clause;
LLNL cardiac_challenge, MIT; EMSDojo patient simulator, idea only) and the clinical sources. It states that
"apart from the assets listed under Included assets, no source code, data files, images or other assets
from them are included" — the two heart models are not in that list (see section 12).

Runtime dependencies (`package.json`): `next` 14, `react` 18, `three` 0.169, `@react-three/fiber` 8,
`@react-three/drei` 9, `three-mesh-bvh`, `zustand` 5, `@supabase/supabase-js` 2, `tailwindcss` 3. No fonts,
analytics or other third-party scripts are loaded from the network.

---

## 7. Tests

- **Vitest** (`vitest.config.mts`: `tests/**/*.test.ts`, node environment, alias `@` → `src`).
  Measured with `npm test` on the audited commit: **94 test files, 5,490 tests, all passed**, 19 s.
  `tests/` also holds three helper modules (`helpers.ts`, `idealRuns.ts`, `ruleFixture.ts`).
  Coverage by area: ECG engine, profiles, vector, electrodes, sweep; hemodynamics and heart sounds;
  defibrillator; Give meds (`meds.test.ts` is the largest file); the scenario engine, the six rule
  families, and **one test file per newer scenario** (`scenario-*.test.ts`, 40 files) with an ideal run
  each; courses; drill; glossary and search; quiz; scope and role notes; Back navigation; layout helpers
  (label placement, Wiggers layout, overlay layout, orbit); feedback; the cath lab catalog and its images.
  All of it is pure logic — **no React component is unit-tested**.
- **Playwright** (`playwright.config.ts`, `e2e/`): five spec files — `smoke.spec.ts` (7 tests),
  `simulator.spec.ts` (3), `search-and-courses.spec.ts` (4), `dialogs.spec.ts` (3), `cycle-box.spec.ts` (4)
  — **21 tests × 5 projects = 105** (`npx playwright test --list`). Projects: `phone` (Pixel 7),
  `phone-landscape`, `small-phone` (320×640), `tablet` (820×1180), `desktop` (1440×900). It runs against
  `next start` on port 3401 with software WebGL (SwiftShader). Not run in this audit.
- **CI** (`.github/workflows/ci.yml`): three jobs on pushes to `main`, `claude/**`, `codex/**` and on pull
  requests into `main` — typecheck · lint · test · build; the Playwright smoke test; the session-hook test.
- `npm run check` = typecheck, lint, test, build. The build type-checks with `tsconfig.build.json`
  (app only); `npm run typecheck` includes the tests.

---

## 8. Security boundaries

- **No learner accounts, no server-side state of its own.** The two API routes are static JSON.
- **Supabase** is the only backend, used only for feedback (`src/lib/feedback/`):
  - Configured by two public build variables, `NEXT_PUBLIC_SUPABASE_URL` and
    `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`feedbackBackend()` in `feedback.ts`). Without them the form
    still works and queues reports on the device, and admin sign-in says it is not switched on. No
    `.env*` file is committed.
  - **Sending** (`postReport`): a plain `fetch` `POST` to `<url>/rest/v1/cardiac_feedback` with the
    publishable key in the `apikey` header. The supabase-js client is **not** loaded for learners.
  - **What is sent** (`FeedbackReport`, built by `makeReport` and `feedbackContext()` in `context.ts`):
    `id` (a UUID made on the device, so a retry cannot duplicate), `kind` (bug / improvement / feature),
    `message` (5–4,000 characters), `contact` (optional email, at most 200), and `context`:
    `page` (where the learner was, in words), `role`, `device` (phone / tablet / desktop, plus "installed
    app"), `screen` (viewport), `build`, **`userAgent`**, **`language`**, `sentAt`. Each context field is
    clipped to 300 characters. A hidden honeypot field (`website`) silently drops bot submissions.
  - **Admin** (`admin.ts`): supabase-js is imported on demand; email + password sign-in
    (`signInWithPassword`), then a check that the account is listed in `cardiac_admins`; reads, updates and
    deletes on `cardiac_feedback`. The session is kept under `cardiosim.admin.session`. The code comments
    state that the client is not a security boundary — the database's row-level security is. The policies
    themselves live in Supabase, not in this repository, and were **not inspected** in this audit.
  - Other env vars: `NEXT_PUBLIC_BUILD_ID` (set in `next.config.js` from `VERCEL_GIT_COMMIT_SHA`) and
    `NODE_ENV`. No secret is read anywhere in `src/` or `app/`.
- **`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `<script>` tags, `next/script`:** none in `src/` or
  `app/` (searched).
- **External URLs in code:** only the credit, licence and source links in `src/data/cathImages.ts`
  (rendered as links) and the Supabase URL from the environment.
- **HTTP headers:** `next.config.js` sets only the `Cache-Control` for `/sw.js`. There is no
  Content-Security-Policy or other security header in the repository.
- **Browser APIs used:** WebGL, 2D canvas, Web Audio, `BroadcastChannel`, service worker and Cache Storage,
  `localStorage`, the History API, `navigator.setAppBadge` (admin unread count). No camera, microphone,
  location or notifications.
- `npm ci` reported audit findings in dependencies; they were not triaged here.

---

## 9. Build output

`npm run build` on the audited commit (Next.js 14.2.35):

```
Route (app)                              Size     First Load JS
┌ ○ /                                    1.42 kB        89.1 kB
├ ○ /_not-found                          873 B          88.6 kB
├ ○ /api/content/bootstrap               0 B                0 B
├ ○ /api/health                          0 B                0 B
├ ○ /apple-icon.png                      0 B                0 B
├ ○ /icon.png                            0 B                0 B
└ ○ /monitor                             1.22 kB        88.9 kB
+ First Load JS shared by all            87.7 kB
  ├ chunks/117-ab5ffc2901427046.js       31.7 kB
  ├ chunks/fd9d1056-6e8b9da6262156de.js  53.6 kB
  └ other shared chunks (total)          2.35 kB

○  (Static)  prerendered as static content
```

**The 89.1 kB figure is not what the app loads.** `app/page.tsx` imports `AppShell` dynamically, so the
route table counts only the placeholder; the real code arrives in lazy chunks straight after.

`.next/static`: 7.23 MB in all — 34 JavaScript files totalling 7,160,289 B raw, one CSS file of 65,984 B.

Largest chunks (chunk hashes change with every build; contents identified by searching the files):

| Chunk | Raw | Gzip | Contains |
| --- | --- | --- | --- |
| `314.*.js` | 2,387,640 B | 687,977 B | Case simulator: scenarios, engine, rules, Give meds |
| `101.*.js` | 2,123,839 B | 657,026 B | Content library: structures, conditions, procedures, medications, cath lab, quiz, courses |
| `b536a0f1.*.js` | 691,601 B | 169,909 B | three.js |
| `317.*.js` | 519,356 B | 154,021 B | App shell and UI, glossary, cath image registry |
| `369.*.js` | 193,918 B | 53,092 B | supabase-js (admin only, on demand) |
| `fd9d1056-*.js` | 172,834 B | 53,637 B | Next.js / React runtime (shared) |
| `324.*.js` | 159,069 B | 49,426 B | React Three Fiber / drei |
| `framework-*.js` | 139,978 B | 44,878 B | React |
| `567.*.js` | 131,366 B | 42,675 B | three.js helpers |
| `117-*.js` | 124,364 B | 31,877 B | Next.js shared |

---

## 10. Performance baseline

> **Read this first.** Every timing below was measured with Playwright driving **headless Chromium with
> software WebGL (SwiftShader)** on this container (4 CPU cores, 15 GB RAM, no GPU), against
> `next start` on `localhost:3477` — so there is no network latency and no real graphics hardware.
> "Pixel 7" is Playwright's **emulated** device profile (viewport 412×839, device scale factor 2.625,
> mobile user agent, touch) on the same container CPU; it is not a phone.
> **These are not device measurements, and frame rate on real devices was not measured.** The numbers are
> useful only for comparing later builds measured the same way on the same kind of container.

### 10.1 What is downloaded, and when

Measured on the desktop profile with service workers blocked, from the browser's resource timing
(`transferSize` = compressed bytes on the wire):

| Step | New requests | Transferred | Decoded |
| --- | --- | --- | --- |
| Open `/` and wait for the main menu to settle | 14 (+ the 2.8 kB document) | **1,853,622 B** | 6,269,823 B |
| Then open the 3D heart | 5 | **4,575,182 B** | 6,268,963 B |
| Then open the case simulator | 0 | 0 | 0 |
| Then open the electrode lab | 4 small chunks | 17,075 B | 40,612 B |

- The main menu already pulls the simulator chunk (688 kB gzip), the whole content library (656 kB),
  three.js (171 kB) and the UI chunk (155 kB): **about 1.85 MB compressed, 6.3 MB of JavaScript to parse,
  before the learner has chosen anything.**
- Opening the 3D heart downloads both heart models together (`heart_closed.glb` 2,249,414 B and
  `heart_open.glb` 2,242,042 B on the wire) even though only the exterior is shown first
  (`useGLTF.preload` for both in `HeartScene.tsx`).
- So the first visit that opens the heart costs about **6.4 MB transferred**.

### 10.2 Timings

Five runs per row, each in a fresh browser; the table gives the **median** and the range.
*Cold* = empty cache, no service worker. *Warm* = the same page loaded again in that browser (HTTP cache
and service worker in place).

- **Menu visible:** from the start of navigation until the "Learn step by step" button is visible.
- **Canvas visible:** from the click on the main menu's **3D heart** tile until the `<canvas>` in
  `#heart-drawer` is visible.
- **Heart drawn:** from the same click until the centre of the WebGL canvas first contains the textured
  heart (sampled inside the page after each frame, at about 16 ms intervals).

| Profile | Cache | Menu visible | First contentful paint | Canvas visible | Heart drawn |
| --- | --- | --- | --- | --- | --- |
| Desktop 1440×900 | cold | **880 ms** (435–1,184) | 88 ms | **396 ms** (394–448) | **2,144 ms** (1,837–3,988) |
| Desktop 1440×900 | warm | 390 ms (375–425) | 52 ms | 438 ms (376–669) | 2,284 ms (1,692–2,339) |
| Pixel 7 (emulated) | cold | **432 ms** (351–485) | 72 ms | **396 ms** (356–428) | **2,046 ms** (1,776–2,349) |
| Pixel 7 (emulated) | warm | 363 ms (359–382) | 52 ms | 377 ms (365–440) | 1,714 ms (1,657–1,957) |

Notes:

- The heart models finish downloading within about 0.3–0.5 s of the click on localhost (cold); the rest of
  the "heart drawn" time is decoding, texture upload and shader compilation in software rendering.
- Once drawn, the software renderer produced about **6–7 animation frames per second** with the exterior
  view on screen (both profiles). This is a property of SwiftShader on this container and says nothing
  about real devices.
- Not measured: real phones or tablets, real networks, time to interactive on a slow CPU, memory use,
  frame rate on real GPUs, battery, the electrode lab's or the simulator's own start-up.

---

## 11. Open work the expansion must respect

From `/fix_list.md` on the audited commit. Grouped; the file has the full wording and click paths.

**Owner actions still open** (nothing here has been verified on a real device):

- Every "try it on your phone" item is open: the simulator's ER roles and new cases, the teaching features
  (courses, trainer, quiz, tutor, glossary), the projector with a class, Give meds, the 3D heart and topic
  pages, the navigation and Back button, the cath lab cases and catalog, the monitor waveforms, and the
  install and offline flow. **The phone, tablet and PWA layouts have only ever been checked in emulated
  browsers.**
- Try the admin dashboard; optional Supabase hardening on the shared project (leaked-password protection).
- Narrow the cloud environment's network access; delete three stale branches (among them the former
  production branch); set up Codex's environment; allow the Vercel connector to change settings.

**For Codex (UI / graphics lane) — files with open polish work.** Keep changes to these small and leave a
"For Codex" note (CLAUDE.md → "Working with Codex"):

- Simulator: `src/components/simulator/` — `actionGroups.ts`, `ScenarioRunner.tsx`, `monitorKeys.ts`,
  `ScenarioPicker.tsx`, `caseList.ts`, `simStyles.ts`, `ImagingPanel.tsx`; `monitor/MonitorDisplay.tsx`;
  `home/Welcome.tsx`.
- Give meds: `meds/GiveMedication.tsx`, `MedEffectBar.tsx`, `drawMarks` in `ecg/ECGRenderer.tsx`.
- Library lists and pages: `layout/LeftPanel.tsx`, `layout/RightPanel.tsx`, `data/medicationGroups.ts`.
- Cath lab: `cathlab/CathFigure.tsx`, `cathlab/CArmDiagram.tsx`.
- Feedback and admin: `feedback/FeedbackForm.tsx`, `admin/AdminPanel.tsx`, `AdminEntry.tsx`,
  `FeedbackService.tsx`.
- Navigation: `home/HomeScreen.tsx`, `layout/TopBar.tsx`, `layout/DrawerBar.tsx`, `AppShell.tsx`,
  `app/globals.css`. Behaviour to keep: drawers slide; the reading stays visible with a drawer open; a
  phone on its side puts the heart and ECG side by side; the header is one row at every size.
  Known rough edges: with both drawers open on a phone the reading is a thin strip; the heart's overlay
  controls crowd a short drawer; the install banner covers the top of the menu on phones; the simulator's
  monitor numerics are clipped on a phone on its side.
- Accessibility follow-ups not done: 200 % zoom, keyboard-only use, resizer keyboard support, dialog focus
  lifecycle, complete tab patterns, content error / retry states, chart access, electrode keyboard
  controls, light-theme coverage.

**Requests for Claude (from Codex):** review the wiring of the six view modes, 3D label keyboard
reachability and the projector (`/monitor`).

**Code items open:**

- Check drug-card and Give-meds label wordings on DailyMed (fentanyl, nitroglycerin, amiodarone lines) —
  `src/data/content/medications.ts`, `src/lib/sim/meds.ts`.
- Case authors' open choices from the contraindication work (two mistakes charged on one act, on purpose);
  a case that redefines "sedation" needs a per-case drug list (`rules/charge.ts`).
- A frozen 12-lead per recording in the simulator: needs a renderer not tied to the shared clock
  (`ECGRenderer.tsx` is tied to it). Listed twice (2026-10-18 and 2026-11-12).
- The VT condition page shows the VT profile's cardiogenic-shock heart until Give meds is opened.
- The start hook does not list `ccr-*` branches.
- Better-fitting cath images for near matches; the licence rules for images (only CC BY / CC BY-SA / CC0 /
  public domain, check the article's own licence text, credit and link, mark crops).
- More simulator cases (EP lab, asystole, calcium-channel-blocker overdose, a second LVAD case); each needs
  its own test file and ideal run. A "terminate resuscitation" action needs case-level design.
- Move the tutor's `careField` into `scope.ts` with a test.
- `next lint` is removed in Next.js 16: migrate to the ESLint CLI before upgrading Next.
- `heart-3d-model/index.html` is an unused legacy page: remove it or keep it on purpose.

**Standing rules from CLAUDE.md that bind the expansion:** npm 11 for dependency changes (never commit a
lockfile npm 10 rewrote); role ids are not a ladder; the repository is public; `main` is production and
only an end-session merge reaches it.

---

## 12. Where documents and code disagree

| # | Document says | Code does |
| --- | --- | --- |
| 1 | README ("Feedback") and the form's own text (`FeedbackForm.tsx` line 151): the report carries where you were, your role, device, screen size and the app version — "nothing else" / "Nothing else about you." | `feedbackContext()` (`src/lib/feedback/context.ts`) also sends the browser's **`userAgent`** and **`language`**, and `sentAt`. The admin CSV export leaves them out, but they are stored with the report. |
| 2 | `THIRD_PARTY_NOTICES.md`: apart from the listed assets (the MakeHuman body and the cath images) no third-party assets are included. | `public/models/heart_closed.glb` and `heart_open.glb` (6 MB together; textured meshes whose glTF `generator` field is trimesh) are shipped with **no source or licence recorded anywhere**. Their origin could not be established from the repository. |
| 3 | README ("Your progress"): "Everything is kept on the device; Help → **Reset progress** clears it." | Reset clears four keys (progress, courses, drill, simulator best scores). It keeps the role, the welcome flag, tip and fold flags, the install-banner flag, queued feedback and an admin session (the Help screen itself says the role is kept). The button is labelled "Reset **my** progress". |
| 4 | README course table: Cardiac arrest and the defibrillator is for "EMT, paramedic, RN". | `roles: [1, 2, 4, 6, 7]` — EMT, paramedic, cath lab RN, ER nurse **and ER doctor** (`src/data/courses/cardiac-arrest.ts`). |
| 5 | README: "A lesson is 4–12 steps." | Measured: 6–12 steps. |
| 6 | README: "~190 actions" in `interventions.ts`. | 189 (consistent with "about"). |
| 7 | The build's route table: First Load JS 89.1 kB for `/`. | The main menu loads about 1.85 MB compressed (6.3 MB decoded) of JavaScript, because the app shell is a dynamic import (section 10.1). |
| 8 | `/api/health` returns a `timestamp`. | The route is statically prerendered, so the timestamp is frozen at build time. |
| 9 | `quiz.ts` header describes levels 1–7. | No question has `level` 6 or 7; the ER roles get their questions through `quizForRole`'s mapping and `alsoFor`. |
| 10 | `fix_list.md` (2026-11-12 code item) points at `src/components/panels/RightPanel.tsx`. | The file is `src/components/layout/RightPanel.tsx`; there is no `panels/` folder. |
| 11 | `Scenario.difficulty` allows `'beginner'`. | No scenario uses it (21 intermediate, 26 advanced). |
| 12 | README: glossary terms come "with … a link to the library page that teaches them". | 116 of 199 terms have a `see` link; 83 have none. |

Confirmed as stated in the README: 62 structures, 43 conditions, 44 procedures, 62 drug cards in eight
groups, 9 case studies, 66 quiz questions, 199 glossary terms, 79 catalog items in eleven groups with every
item but one (`cl-comp-stroke`) showing a real image, 114 cath images, 58 ECG profiles, 256 built-in rules,
45 read options, 26 Give-meds drugs, eight courses, the seven roles and their frameworks, keys 1–6 for the
3D views, five Playwright screen sizes.

---

## 13. What this means for the expansion

Facts from the sections above that a larger, multi-system app will run into first:

1. **Nothing is addressable.** No routes, no hash, no query; a reload returns to the main menu and no page
   can be linked or shared. All navigation state lives in about ten stores and is mirrored into history
   state by `backNav.ts`, whose `Page` type and `currentItem()` switch are written around the eight cardiac
   library sections.
2. **Everything loads up front.** The whole content library and the whole simulator are two chunks of about
   2.1 and 2.4 MB that the main menu already downloads and parses. Adding body systems to the same
   `import('@/data/content')` grows the first load in proportion.
3. **Content ids are a closed set.** `kindOf` / `openById` decide a kind by membership in `as const` id
   lists in `src/types/content.ts`, a `cl-` prefix and `CASE_DATA`. Ids share one flat namespace and are
   cardiac by assumption; a second system needs namespacing or a registry.
4. **Links are id arrays only.** Body text is plain strings; there is no inline linking and no glossary
   linking from text. Any cross-system linking has to be added as data or as a text pass.
5. **Storage is per key, unversioned in practice, with no migrations**, and "Reset my progress" names its
   keys one by one. New progress stores need to be added to that reset and need a migration story.
6. **The service worker precaches four URLs** and caches the rest as it is fetched; models are cache-first
   forever under unversioned names. Large new models need versioned file names and a deliberate offline
   plan; both heart models are fetched together today.
7. **Two shipped 3D models have no recorded licence.** This should be settled before more models are added
   under the same notices file.
8. **No real-device evidence exists** for layout, touch, install, offline or frame rate — every such check
   to date was emulated, and this audit's timings are software-rendered.
9. **Scope and roles are cardiac and US-specific** (seven roles, three settings), and role notes are
   positional tuples indexed by role id.
10. **The test suite is large and logic-only** (5,490 unit tests, 105 browser checks). It is the main
    safety net for refactoring navigation, storage or content loading; no component has a unit test.

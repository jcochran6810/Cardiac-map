# Full-body platform architecture

Status: **in progress**. CardioSim is released; the respiratory module and the lab catalog are a *preview* (built and
software-tested, not clinically reviewed); nine anatomical modules are *planned*. This file describes what is built.

## Shape: a modular monolith

One Next.js app (`heart-simulator/`), one route. CardioSim's code is unchanged in place (`src/components`, `src/lib`,
`src/data`, `src/store`). Everything new lives in two trees:

```
src/platform/            shared by every module
  registry/              systems.ts (12 modules), specialties.ts (34 pathways), types.ts (roles, readiness, layers)
  knowledge/             canonical ids, [[link]] markup, the knowledge graph (registry.ts), tools.ts
  content/               Article contract + validator
  labs/                  LabTestDefinition contract, catalog (93 tests, 10 panels), units, Lab Explorer UI
  impact/                ConditionImpactGraph contract, validator, layout
  learning/              course / case / question contracts, validators, scoring, progress store
  sources/               the source register (the only citable ids)
  atlas/                 body atlas: scene, labels, layer presets, manifest
  ui/                    PlatformScreen (router), ModuleHome, ArticleView, players, MultisystemEffects, LinkedText
  nav.ts, library.ts, search.ts
src/systems/<system>/    one folder per module: content/, learning/, lib/ (models), tools/ (UI)
src/data/impact/         one multisystem flowchart per condition (CardioSim's 43 and respiratory's 27)
```

A new module adds a folder under `src/systems/`, registers its articles in `platform/library.ts` and flips its
`readiness` in `registry/systems.ts`. Menus, search, the atlas labels and the link graph are all built from data.

## Navigation and addresses

- `useAppStore.mode`: CardioSim's `home | courses | learn | simulator`, plus `body` (the atlas, the first screen)
  and `module` (every other platform screen).
- `usePlatformStore.loc`: one string — `body`, `body/specialties`, `sys/<id>`, `node/<id>[#section]`, `spec/<id>`,
  `tool/<id>`, `labs`.
- Addresses: `/` (atlas), `/?system=<id>` (a module; `cardiovascular` is CardioSim's menu), `/?go=<loc>` (anything).
  `platform/nav.ts` is the only place that opens things: `openNode(id, anchor?)` works for any canonical id, wherever
  it lives. `lib/backNav.ts` records platform locations as history entries, so the phone's Back button works.
- CardioSim's ids are unchanged (bare slugs); new ids are `<prefix>.<slug>` (`cond.`, `anat.`, `phys.`, `find.`,
  `proc.`, `dev.`, `drug.`, `lab.`, `panel.`, `tool.`, `spec.`, `sys.`). Ids are never renamed or reused.

## Knowledge graph (see KNOWLEDGE_GRAPH_SPEC.md)

Built in memory from the content itself — never a second copy. Nodes: one per canonical concept. Edges: each page's
typed relations. Mentions: every inline `[[link]]`, which give the "Also mentioned in" backlinks.
`tests/platform-links.test.ts` fails the build on any broken link, missing section anchor or orphan page.

## Loading

The first screen loads the shell and the atlas code; body models load per visible layer (the muscles only when
asked for). The platform library (articles, labs, flowcharts) is one lazy chunk; each module's courses, cases and
questions and each tool are their own chunks. Body models are cached by the existing service worker rule for `/models/`.

## State kept on the device

| Key | Holds |
| --- | --- |
| `cardiosim.*` (existing) | CardioSim's role, progress, hints — unchanged |
| `cardiosim.platform.role` | the platform role (follows CardioSim's when it is one of its seven) |
| `cardiosim.platform.last` | last platform page, for "Continue" |
| `cardiosim.platform.progress.v1` | lessons, case runs, question history (spaced repetition) per module |
| `cardiosim.resp.abg`, `cardiosim.resp.lungsounds` | best scores of two tools |

There is no account system and no server-side progress; nothing new is sent to a server.

## Review states

Every content item carries `review: 'draft' | 'technical-review' | 'clinical-review' | 'approved' | 'retired'`.
Software cannot set `clinical-review` or `approved`. All content added by this expansion is `draft`, and every page,
tool and case shows a "Draft for education" notice.

## Decisions (ADRs)

- **ADR-001 Modular monolith, not micro-frontends.** One deployable, shared contracts, lazy chunks per module. Chosen
  because one small team maintains it and the modules link to each other on every page.
- **ADR-002 The atlas is the root; CardioSim keeps its own screens.** The heart label opens CardioSim's existing menu
  at `/?system=cardiovascular`; no CardioSim screen was rewritten. A "Body" button was added to its top bar.
- **ADR-003 Content as typed data, validated by tests.** Articles, labs, flowcharts, courses and cases are TypeScript
  data checked by validators in CI (structure, link targets, source ids, one best answer per stage …).
- **ADR-004 One atlas model per system, layer id = system id.** Keeps downloads small and lets a system be lit alone.
- **ADR-005 BodyParts3D as the baseline anatomy.** The only complete, segmented, permissively licensed (CC BY 4.0)
  whole-body dataset reachable from this environment. Its gaps are recorded, not hidden.
- **ADR-006 No server for learning data yet.** Progress is local. Accounts and sync are a later, owner-approved step.

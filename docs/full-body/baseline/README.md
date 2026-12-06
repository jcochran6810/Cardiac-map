# Baseline screenshots — production CardioSim

Screenshots of production CardioSim taken before the full-body expansion, to compare later builds against.
The inventory that goes with them is [`../AUDIT_BASELINE.md`](../AUDIT_BASELINE.md).

- **Commit:** `origin/main` at `1da6f9a8c8a854c582cef7f358434b255d41326a`
- **Date:** 2026-12-06
- **Files:** 32 JPEG images, 2.3 MB in all (largest 170 kB)

## How they were captured

- A clean detached worktree of `origin/main`; in `heart-simulator/`: `npm ci`, `npm run build`,
  `npx next start -p 3477`.
- Playwright driving headless Chromium with software WebGL — launch arguments `--use-gl=angle`,
  `--use-angle=swiftshader`, `--enable-unsafe-swiftshader`, `--ignore-gpu-blocklist`.
- Before the page loaded, `localStorage` was given `cardiosim.welcomed = 1` and
  `cardiosim.hint.ecg-leads = 1` (skips the first-visit welcome card and the ECG lead tip). Nothing else
  was preset, so the role is the default (Paramedic).
- Viewport screenshots (not full page), JPEG quality 70, device scale factor 1. The script waited 5–8 s
  after a canvas appeared before each shot. The 3D heart's first-time tip ("Got it") was dismissed before
  its shots.
- One browser context per viewport, so progress counters carry over within a viewport (for example the
  conditions list reads "2/43 studied" in the anterior STEMI shot because atrial fibrillation was opened
  first).

**These are software-rendered frames from a container, not photographs of real devices.** Colours,
anti-aliasing and the moment of the heartbeat caught in each frame will differ on real hardware. The "phone"
and "tablet" sizes are emulated (mobile user agent and touch); nothing here shows how the app looks on an
actual phone.

## Viewports

| Prefix | Viewport | Emulation |
| --- | --- | --- |
| `desktop-` | 1440×900 | Desktop Chromium |
| `phone-` | 412×915 | Pixel 7 profile, upright (mobile, touch) |
| `phone-landscape-` | 915×412 | Pixel 7 profile, on its side (mobile, touch) |
| `tablet-` | 820×1180 | Mobile, touch |

## Screenshots

How each screen was reached is given once; the same steps were used at every viewport.

| File | Screen | Viewport | What it shows |
| --- | --- | --- | --- |
| `desktop-menu.jpg` | Main menu | 1440×900 | The top of the main menu as first opened: role picker, search, the three ways to start, the course row, the first library sections |
| `desktop-heart-external.jpg` | 3D heart, full screen | 1440×900 | Menu → **3D heart** tool. Exterior view (key `1`): photoreal heart with labels, view buttons, cardiac-cycle box, camera presets |
| `desktop-heart-sectioned.jpg` | 3D heart, full screen | 1440×900 | Sectioned view (key `2`): four-chamber cut with valves and blood-flow particles |
| `desktop-heart-conduction.jpg` | 3D heart, full screen | 1440×900 | Conduction view (key `4`): translucent heart with the conduction system and its legend |
| `desktop-heart-territories.jpg` | 3D heart, full screen | 1440×900 | Territories view (key `5`): coronary perfusion territories painted on the surface, with the legend and the 17-segment bullseye |
| `desktop-ecg-12-lead.jpg` | 12-lead ECG tool | 1440×900 | Menu → **12-lead ECG**: the live 12-lead in normal sinus rhythm with its controls |
| `desktop-wiggers-pv.jpg` | Pressure & volume tool | 1440×900 | Menu → **Pressure & volume**: the Wiggers diagram and pressure–volume loop |
| `desktop-electrode-lab.jpg` | Electrode lab | 1440×900 | Menu → **Electrode lab**: the 12-lead with the 3D patient and electrode controls beside it; the 3D heart drawer is open above |
| `desktop-defibrillator.jpg` | Defibrillator | 1440×900 | Menu → **Defibrillator**: the monitor-defibrillator trainer |
| `desktop-condition-afib-12-lead.jpg` | Condition page with the 12-lead | 1440×900 | Search "atrial fibrillation" → Atrial Fibrillation, then **12-lead ECG**: the reading with the ECG drawer open on the AF tracing |
| `desktop-condition-anterior-stemi-heart.jpg` | Condition page with the heart drawer | 1440×900 | Search "anterior stemi" → Anterior STEMI, then the 3D heart drawer opened (key `H`): culprit vessels highlighted above the reading |
| `desktop-simulator-picker.jpg` | Case simulator picker | 1440×900 | Menu → **Treat a patient**: the case list for the Paramedic role |
| `desktop-course-lesson.jpg` | Course lesson | 1440×900 | Menu → **All courses** → the first lesson ("How the heart works" → "Four chambers, two pumps"), step 1: lesson text beside the 3D heart |
| `phone-menu.jpg` | Main menu | 412×915 | As above, phone layout |
| `phone-heart-external.jpg` | 3D heart, full screen | 412×915 | Exterior view; the view picker is a drop-down on phones |
| `phone-heart-sectioned.jpg` | 3D heart, full screen | 412×915 | Sectioned view |
| `phone-heart-conduction.jpg` | 3D heart, full screen | 412×915 | Conduction view |
| `phone-heart-territories.jpg` | 3D heart, full screen | 412×915 | Territories view |
| `phone-ecg-12-lead.jpg` | 12-lead ECG tool | 412×915 | The live 12-lead, phone layout |
| `phone-wiggers-pv.jpg` | Pressure & volume tool | 412×915 | Wiggers diagram and pressure–volume loop, phone layout |
| `phone-electrode-lab.jpg` | Electrode lab | 412×915 | The electrode lab under the tracing it changes |
| `phone-defibrillator.jpg` | Defibrillator | 412×915 | The monitor-defibrillator trainer, phone layout |
| `phone-condition-afib-12-lead.jpg` | Condition page with the 12-lead | 412×915 | Atrial Fibrillation with the ECG drawer open |
| `phone-condition-anterior-stemi-heart.jpg` | Condition page with the heart drawer | 412×915 | Anterior STEMI with the 3D heart drawer open |
| `phone-simulator-picker.jpg` | Case simulator picker | 412×915 | The case list, phone layout |
| `phone-course-lesson.jpg` | Course lesson | 412×915 | The first lesson's first step, phone layout |
| `phone-landscape-menu.jpg` | Main menu | 915×412 | Main menu on a phone on its side |
| `phone-landscape-heart-external.jpg` | 3D heart, full screen | 915×412 | Exterior view on a phone on its side |
| `phone-landscape-condition-afib-12-lead.jpg` | Condition page with the 12-lead | 915×412 | Atrial Fibrillation: on a phone on its side the opened ECG drawer takes the whole screen, with the interpretation beside the tracing |
| `tablet-menu.jpg` | Main menu | 820×1180 | Main menu, tablet layout |
| `tablet-heart-external.jpg` | 3D heart, full screen | 820×1180 | Exterior view, tablet layout |
| `tablet-condition-afib-12-lead.jpg` | Condition page with the 12-lead | 820×1180 | Atrial Fibrillation with the ECG drawer open, tablet layout |

## Taking them again

The capture script was a throwaway kept outside the repository. To repeat it: build and start the app as
above, then for each viewport open `/`, wait for the **Learn step by step** button, follow the steps in the
table (the view keys `1`, `2`, `4`, `5` and `H` work on every viewport through Playwright's keyboard), wait
for the canvas, and call `page.screenshot({ type: 'jpeg', quality: 70 })`.

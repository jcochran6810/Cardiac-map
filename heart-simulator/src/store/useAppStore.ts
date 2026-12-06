import { create } from 'zustand';

/**
 * The learner's role. The numbers are ids, not a ladder: 1 EMT, 2 paramedic, 3 cath lab tech, 4 cath lab RN,
 * 5 cardiologist, 6 ER nurse, 7 ER doctor. Never compare them with < or > — use ROLE_SETTING or name the roles.
 */
export type LearningLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * 3D view modes:
 *  external    – photoreal exterior with coronary vessels
 *  sectioned   – four-chamber cut specimen showing valves, chordae, septum, with blood flow
 *  xray        – translucent heart revealing internal landmarks
 *  conduction  – translucent heart with the conduction system animated from the live ECG
 *  territories – coronary perfusion territories (LAD / LCx / RCA) painted on the surface
 *  activation  – epicardial activation-time (isochronal) map of the current beat
 */
export type ViewMode = 'external' | 'sectioned' | 'xray' | 'conduction' | 'territories' | 'activation';

export type PanelCategory = 'anatomy' | 'coronary' | 'conduction' | 'conditions' | 'procedures' | 'medications' | 'cathlab' | 'cases';

/**
 * Top-level screens. CardioSim's own: its main menu ('home'), the course list, the learning workspace (library or a
 * lesson, 3D heart, ECG) and the case simulator. The platform's: the full-body atlas ('body', where the app starts)
 * and every other module's pages ('module'; which page is in usePlatformStore).
 */
export type AppMode = 'home' | 'courses' | 'learn' | 'simulator' | 'body' | 'module';

/**
 * The 3D heart slides down from the top of the learning screen and the ECG slides up from the bottom.
 *  closed – only its bar shows
 *  open   – it shares the screen with the reading
 *  full   – it takes the whole screen (the reading is hidden until it is shrunk or closed)
 */
export type DrawerState = 'closed' | 'open' | 'full';

/** Learner roles — each is held strictly to its scope of practice (see lib/scope.ts) */
export const LEVEL_LABELS: Record<LearningLevel, { short: string; long: string }> = {
  1: { short: 'EMT', long: 'EMT (NREMT · BLS)' },
  2: { short: 'Paramedic', long: 'Paramedic (NREMT · ALS)' },
  3: { short: 'Cath Lab Tech', long: 'Cath Lab Tech (RCIS)' },
  4: { short: 'Cath Lab RN', long: 'Cath Lab Nurse (RN)' },
  5: { short: 'Cardiologist', long: 'Cardiologist (incl. interventional / EP)' },
  6: { short: 'ER Nurse', long: 'Emergency Nurse (RN · ED)' },
  7: { short: 'ER Doctor', long: 'Emergency Physician (MD/DO)' },
};

/** The roles in the order every role picker lists them: the patient's path from the ambulance to the emergency department to the cath lab */
export const ROLES: readonly LearningLevel[] = [1, 2, 6, 7, 3, 4, 5];

/** Where each role works (the same names as the case simulator's settings) */
export type RoleSetting = 'field' | 'ed' | 'cathlab';
export const ROLE_SETTING: Record<LearningLevel, RoleSetting> = { 1: 'field', 2: 'field', 3: 'cathlab', 4: 'cathlab', 5: 'cathlab', 6: 'ed', 7: 'ed' };

/** A role id from anywhere outside the type system (storage, a URL): one of ROLES, or null */
export function asLearningLevel(v: unknown): LearningLevel | null {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && (ROLES as readonly number[]).includes(n) ? (n as LearningLevel) : null;
}

interface AppState {
  mode: AppMode;
  learningLevel: LearningLevel;
  viewMode: ViewMode;
  labelsVisible: boolean;
  showFlow: boolean;
  showVector: boolean;
  autoRotate: boolean;
  searchQuery: string;
  /** The library list: a column beside the reading on desktops; on tablets and phones a page of its own */
  listOpen: boolean;
  heart: DrawerState;
  ecg: DrawerState;
  rightPanelTab: string;
  activePanelCategory: PanelCategory;
  helpOpen: boolean;
  /** the glossary overlay, and the term it was opened at (from search) */
  glossaryOpen: boolean;
  glossaryTerm: string | null;
  quizOpen: boolean;
  /** tablets and phones: the library list and the reading are separate pages */
  compact: boolean;
  /** phone-sized screen (either orientation): denser controls, full-screen sheets */
  phone: boolean;
  /** phone on its side: an opened drawer takes the whole screen, and the heart and ECG sit side by side */
  short: boolean;

  setMode: (mode: AppMode) => void;
  setLearningLevel: (level: LearningLevel) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleLabels: () => void;
  toggleFlow: () => void;
  toggleVector: () => void;
  toggleAutoRotate: () => void;
  setSearchQuery: (query: string) => void;
  setListOpen: (open: boolean) => void;
  setHeart: (state: DrawerState) => void;
  setEcg: (state: DrawerState) => void;
  /** the bars' buttons: open (full on a phone on its side) or close */
  toggleHeart: () => void;
  toggleEcg: () => void;
  setRightPanelTab: (tab: string) => void;
  setActivePanelCategory: (cat: PanelCategory) => void;
  setHelpOpen: (open: boolean) => void;
  setGlossaryOpen: (open: boolean, term?: string | null) => void;
  setQuizOpen: (open: boolean) => void;
  setCompact: (compact: boolean) => void;
  setPhone: (phone: boolean) => void;
  setShort: (short: boolean) => void;
  resetView: () => void;
}

function loadLevel(): LearningLevel {
  if (typeof window === 'undefined') return 2;
  try {
    return asLearningLevel(window.localStorage.getItem('cardiosim.level')) ?? 2;
  } catch {
    return 2;
  }
}

/** drawers that setShort enlarged when the phone was turned onto its side */
let turned = { heart: false, ecg: false };

export const useAppStore = create<AppState>((set) => ({
  // the app opens on the full-body atlas; a link (/?go=…, /?system=…) is applied by AppShell before the first paint
  mode: typeof window === 'undefined' ? 'home' : 'body',
  learningLevel: loadLevel(),
  viewMode: 'external',
  labelsVisible: true,
  showFlow: true,
  showVector: false,
  autoRotate: false,
  searchQuery: '',
  listOpen: true,
  heart: 'closed',
  ecg: 'closed',
  rightPanelTab: 'overview',
  activePanelCategory: 'anatomy',
  helpOpen: false,
  glossaryOpen: false,
  glossaryTerm: null,
  quizOpen: false,
  compact: false,
  phone: false,
  short: false,

  setMode: (mode) => set({ mode }),
  setLearningLevel: (learningLevel) => {
    try { window.localStorage.setItem('cardiosim.level', String(learningLevel)); } catch { /* storage unavailable */ }
    set({ learningLevel });
  },
  setViewMode: (viewMode) => set({ viewMode }),
  toggleLabels: () => set((s) => ({ labelsVisible: !s.labelsVisible })),
  toggleFlow: () => set((s) => ({ showFlow: !s.showFlow })),
  toggleVector: () => set((s) => ({ showVector: !s.showVector })),
  toggleAutoRotate: () => set((s) => ({ autoRotate: !s.autoRotate })),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setListOpen: (listOpen) => set({ listOpen }),
  setHeart: (heart) => set({ heart }),
  setEcg: (ecg) => set({ ecg }),
  toggleHeart: () => set((s) => ({ heart: s.heart === 'closed' ? (s.short ? 'full' : 'open') : 'closed' })),
  toggleEcg: () => set((s) => ({ ecg: s.ecg === 'closed' ? (s.short ? 'full' : 'open') : 'closed' })),
  setRightPanelTab: (rightPanelTab) => set({ rightPanelTab }),
  setActivePanelCategory: (activePanelCategory) => set({ activePanelCategory, rightPanelTab: 'overview' }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  setGlossaryOpen: (glossaryOpen, term = null) => set({ glossaryOpen, glossaryTerm: glossaryOpen ? term : null }),
  setQuizOpen: (quizOpen) => set({ quizOpen }),
  setCompact: (compact) => set({ compact }),
  setPhone: (phone) => set({ phone }),
  // Turning a phone onto its side leaves no height to share: a drawer that was open beside the reading takes the
  // whole screen (as it would if opened that way), and goes back to its place when the phone is turned upright again.
  setShort: (short) => set((s) => {
    if (short === s.short) return s;
    if (short) {
      turned = { heart: s.heart === 'open', ecg: s.ecg === 'open' };
      return { short, heart: turned.heart ? 'full' : s.heart, ecg: turned.ecg ? 'full' : s.ecg };
    }
    const back = turned;
    turned = { heart: false, ecg: false };
    return { short, heart: back.heart && s.heart === 'full' ? 'open' : s.heart, ecg: back.ecg && s.ecg === 'full' ? 'open' : s.ecg };
  }),
  resetView: () => set({ viewMode: 'external', labelsVisible: true, searchQuery: '' }),
}));

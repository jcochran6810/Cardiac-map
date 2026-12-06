import { create } from 'zustand';
import { PLATFORM_ROLES, SYSTEM_IDS, type PlatformRole, type SystemId } from '@/platform/registry/types';
import { asLearningLevel, useAppStore } from '@/store/useAppStore';

/**
 * Where the learner is on the platform outside CardioSim's own screens. One short string, so it can be a history
 * entry and a link (`/?go=<loc>`):
 *   body                 the full-body atlas (the platform's home)
 *   body/specialties     the atlas page on its Specialties tab
 *   sys/<systemId>       a module's home (a planned module's page says what it will hold)
 *   node/<id>[#anchor]   a canonical page: an article or a lab test (CardioSim's own ids open in CardioSim)
 *   spec/<id>            a specialty pathway
 *   tool/<toolId>        a platform tool (CardioSim's tools open in CardioSim)
 *   labs                 the Lab Explorer
 */
export type PlatLoc = string;

export interface ParsedLoc { kind: 'body' | 'sys' | 'node' | 'spec' | 'tool' | 'labs'; id: string; anchor?: string; tab?: string }

export function parseLoc(loc: PlatLoc): ParsedLoc {
  const [head, ...rest] = loc.split('/');
  const tail = rest.join('/');
  if (head === 'sys' && (SYSTEM_IDS as readonly string[]).includes(tail)) return { kind: 'sys', id: tail };
  if (head === 'node' && tail) {
    const [id, anchor] = tail.split('#');
    return { kind: 'node', id, anchor: anchor || undefined };
  }
  if (head === 'spec' && tail) return { kind: 'spec', id: tail };
  if (head === 'tool' && tail) return { kind: 'tool', id: tail };
  if (head === 'labs') return { kind: 'labs', id: '', tab: tail || undefined };
  return { kind: 'body', id: '', tab: tail === 'specialties' ? 'specialties' : undefined };
}

const ROLE_KEY = 'cardiosim.platform.role';
const LAST_KEY = 'cardiosim.platform.last';

function loadRole(): PlatformRole {
  if (typeof window === 'undefined') return 'general';
  try {
    const saved = window.localStorage.getItem(ROLE_KEY);
    if (saved && PLATFORM_ROLES.some((r) => r.id === saved)) return saved as PlatformRole;
    // a returning CardioSim learner keeps the role they chose there
    const level = asLearningLevel(window.localStorage.getItem('cardiosim.level'));
    const match = level ? PLATFORM_ROLES.find((r) => r.cardio === level) : undefined;
    return match ? match.id : 'general';
  } catch {
    return 'general';
  }
}

export interface LastActivity { loc: PlatLoc; title: string; at: number }

function loadLast(): LastActivity | null {
  if (typeof window === 'undefined') return null;
  try {
    const v = JSON.parse(window.localStorage.getItem(LAST_KEY) ?? 'null') as LastActivity | null;
    return v && typeof v.loc === 'string' && typeof v.title === 'string' ? v : null;
  } catch {
    return null;
  }
}

interface PlatformState {
  loc: PlatLoc;
  role: PlatformRole;
  last: LastActivity | null;
  /** the atlas: the system whose anatomy is highlighted (hover, focus or selection), and which layers show */
  focus: SystemId | null;
  /** a condition whose Multisystem effects flowchart a link asked to open (CardioSim's page or an article) */
  effectsOpen: string | null;
  setEffectsOpen: (id: string | null) => void;
  setLoc: (loc: PlatLoc) => void;
  setRole: (role: PlatformRole) => void;
  setFocus: (focus: SystemId | null) => void;
  remember: (loc: PlatLoc, title: string) => void;
}

export const usePlatformStore = create<PlatformState>((set) => ({
  loc: 'body',
  role: loadRole(),
  last: loadLast(),
  focus: null,
  effectsOpen: null,
  setEffectsOpen: (effectsOpen) => set({ effectsOpen }),
  setLoc: (loc) => set({ loc }),
  setRole: (role) => {
    try { window.localStorage.setItem(ROLE_KEY, role); } catch { /* storage unavailable */ }
    // CardioSim's own role follows when the platform role is one of its seven
    const cardio = PLATFORM_ROLES.find((r) => r.id === role)?.cardio;
    if (cardio) useAppStore.getState().setLearningLevel(cardio);
    set({ role });
  },
  setFocus: (focus) => set({ focus }),
  remember: (loc, title) => {
    const last = { loc, title, at: Date.now() };
    try { window.localStorage.setItem(LAST_KEY, JSON.stringify(last)); } catch { /* storage unavailable */ }
    set({ last });
  },
}));

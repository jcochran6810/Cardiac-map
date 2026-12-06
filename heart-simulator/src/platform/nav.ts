'use client';

/**
 * One way to open anything on the platform, from a link, a label on the body, search or a URL: the caller names the
 * canonical id and never needs to know which module owns it.
 */
import { useAppStore } from '@/store/useAppStore';
import { leaveSimulator } from '@/store/useSimStore';
import { parseLoc, usePlatformStore, type PlatLoc } from '@/store/usePlatformStore';
import { openById, openTool, openTreatment, kindOf } from '@/lib/actions';
import { openTrainer } from '@/lib/drillRun';
import { kindOfId } from '@/platform/knowledge/known';
import { TOOL_BY_ID } from '@/platform/knowledge/tools';
import type { SystemId } from '@/platform/registry/types';

function showPlatform(loc: PlatLoc) {
  const app = useAppStore.getState();
  if (app.mode === 'simulator') leaveSimulator();
  usePlatformStore.getState().setLoc(loc);
  app.setMode(parseLoc(loc).kind === 'body' ? 'body' : 'module');
}

/** The platform's home: the full-body atlas */
export function goBody(tab?: 'specialties') {
  showPlatform(tab ? `body/${tab}` : 'body');
}

/** A module's home. The heart opens CardioSim's own main menu, exactly as before. */
export function openSystem(id: SystemId) {
  if (id === 'cardiovascular') {
    const app = useAppStore.getState();
    if (app.mode === 'simulator') leaveSimulator();
    app.setMode('home');
    return;
  }
  showPlatform(`sys/${id}`);
}

const CARDIO_TOOLS: Record<string, () => void> = {
  'tool.heart-3d': () => openTool('heart'),
  'tool.ecg-12-lead': () => openTool('ecg'),
  'tool.electrode-lab': () => openTool('lab'),
  'tool.defibrillator': () => openTool('defib'),
  'tool.wiggers': () => openTool('wiggers'),
  'tool.rhythm-trainer': () => openTrainer(),
  'tool.give-meds': () => openTreatment('avnrt'),
  'tool.case-simulator': () => useAppStore.getState().setMode('simulator'),
};

/** Open any canonical id (optionally at a section). False when the id is unknown: the caller shows "not found". */
export function openNode(id: string, anchor?: string): boolean {
  // CardioSim's library keeps its own reading screen
  if (kindOf(id)) {
    openById(id);
    if (anchor === 'multisystem-effects') usePlatformStore.getState().setEffectsOpen(id);
    return true;
  }
  const kind = kindOfId(id);
  if (!kind) return false;
  if (kind === 'system') {
    openSystem(id.slice(4) as SystemId);
    return true;
  }
  if (kind === 'specialty') {
    showPlatform(`spec/${id}`);
    return true;
  }
  if (kind === 'tool') {
    if (CARDIO_TOOLS[id]) CARDIO_TOOLS[id]();
    else if (id === 'tool.body-atlas') goBody();
    else if (id === 'tool.lab-explorer') showPlatform('labs');
    else if (TOOL_BY_ID[id]) showPlatform(`tool/${id}`);
    else return false;
    return true;
  }
  showPlatform(anchor ? `node/${id}#${anchor}` : `node/${id}`);
  return true;
}

/** Open a platform location string (from history or a URL). Unknown ones land on the body atlas. */
export function openLoc(loc: PlatLoc) {
  const p = parseLoc(loc);
  if (p.kind === 'node') {
    if (!openNode(p.id, p.anchor)) showPlatform(`node/${p.id}`); // the page itself says "not found" and offers search
    return;
  }
  if (p.kind === 'sys') return openSystem(p.id as SystemId);
  if (p.kind === 'spec') { if (!openNode(p.id)) goBody('specialties'); return; }
  if (p.kind === 'tool') { if (!openNode(p.id)) goBody(); return; }
  showPlatform(loc);
}

// ─── Links that can be shared ──────────────────────────────────────────────

/** The address of a platform location, or of CardioSim's menu */
export function hrefOf(loc: PlatLoc | 'cardio'): string {
  if (loc === 'cardio') return '/?system=cardiovascular';
  return loc === 'body' ? '/' : `/?go=${encodeURIComponent(loc).replace(/%2F/g, '/').replace(/%23/g, '%23')}`;
}

/** The address of a canonical id, wherever it lives */
export const hrefOfNode = (id: string, anchor?: string): string => `/?go=${encodeURIComponent(`node/${id}`).replace(/%2F/g, '/')}${anchor ? `%23${anchor}` : ''}`;

/**
 * What a URL asks for when the app starts: `/?go=<loc>` (any platform location or `node/<any canonical id>`),
 * `/?system=<id>` (a module's home), or nothing — the body atlas.
 */
export function startFromUrl(search: string) {
  let params: URLSearchParams;
  try { params = new URLSearchParams(search); } catch { return; }
  const go = params.get('go');
  const system = params.get('system');
  if (go) {
    openLoc(go);
    // On a phone the list covers the reading until the app has measured the screen, which happens after this runs:
    // once it knows the screen is small, show the CardioSim page that the link asked for, not the list.
    const p = parseLoc(go);
    if (p.kind === 'node' && kindOf(p.id)) {
      const stop = useAppStore.subscribe((app) => {
        if (!app.compact) return;
        stop();
        if (app.listOpen) app.setListOpen(false);
      });
      setTimeout(stop, 3000);
    }
    return;
  }
  if (system && kindOfId(`sys.${system}`)) return openSystem(system as SystemId);
}

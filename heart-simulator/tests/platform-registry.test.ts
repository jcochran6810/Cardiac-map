import { describe, expect, it } from 'vitest';
import { SYSTEMS, SYSTEM_BY_ID } from '@/platform/registry/systems';
import { SPECIALTIES } from '@/platform/registry/specialties';
import { LAYER_IDS, SYSTEM_IDS } from '@/platform/registry/types';
import { knownId } from '@/platform/knowledge/known';

describe('platform registry', () => {
  it('has the 11 anatomical systems plus Hematology & Laboratory Medicine, each once', () => {
    expect(SYSTEMS.map((s) => s.id).sort()).toEqual([...SYSTEM_IDS].sort());
    expect(SYSTEMS.filter((s) => s.anatomical)).toHaveLength(11);
    expect(SYSTEM_BY_ID['hematology-labs'].anatomical).toBe(false);
  });
  it('keeps CardioSim the only released module until a clinician has reviewed another', () => {
    expect(SYSTEMS.filter((s) => s.readiness === 'released').map((s) => s.id)).toEqual(['cardiovascular']);
  });
  it('every system is complete: label, description, scope, a known anchor layer', () => {
    for (const s of SYSTEMS) {
      expect(s.label.length, s.id).toBeGreaterThan(3);
      expect(s.description.length, s.id).toBeGreaterThan(40);
      expect(Object.values(s.scope).every((t) => t.length > 20), s.id).toBe(true);
      expect((LAYER_IDS as readonly string[]).includes(s.anchor.split('/')[0]), s.id).toBe(true);
      expect(s.layers.length, s.id).toBeGreaterThan(0);
    }
  });
  it('lists the 34 specialty pathways with objectives, and psychology is not called a physician specialty', () => {
    expect(SPECIALTIES).toHaveLength(34);
    const ids = SPECIALTIES.map((s) => s.id);
    expect(new Set(ids).size).toBe(34);
    for (const s of SPECIALTIES) {
      expect(s.objectives.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.systems.length, s.id).toBeGreaterThan(0);
    }
    expect(SPECIALTIES.find((s) => s.id === 'spec.psychology')?.discipline).toBe('behavioral-health discipline');
    expect(SPECIALTIES.find((s) => s.id === 'spec.psychiatry')?.discipline).toBe('physician specialty');
  });
  it('specialties curate only pages that exist (never copies, never dead links)', () => {
    const bad = SPECIALTIES.flatMap((s) => s.curated.filter((id) => !knownId(id)).map((id) => `${s.id} → ${id}`));
    expect(bad).toEqual([]);
  });
});

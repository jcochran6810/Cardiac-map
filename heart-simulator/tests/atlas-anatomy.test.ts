import { describe, expect, it } from 'vitest';
import male from '@/platform/atlas/manifest.json';
import female from '@/platform/atlas/manifest-female.json';
import { BODIES } from '@/platform/atlas/atlasData';
import { SYSTEM_IDS } from '@/platform/registry/types';

/**
 * Automated sanity checks of the two body models: orientation (Y up, facing +Z, the body's left at +X), side of the
 * unpaired organs, and head-to-foot order. This catches a mirrored or rotated build. It is NOT an anatomical review:
 * a qualified anatomist has not checked either model (docs/full-body/ANATOMY_ASSET_REGISTER.md).
 */
type Part = { id: string; center: number[]; min: number[]; max: number[] };
type Manifest = { height: number; layers: Record<string, { parts: Part[] }> };
const part = (m: Manifest, layer: string, id: string): Part => {
  const p = (m.layers[layer]?.parts ?? []).filter((x) => x.id === id)[0];
  if (!p) throw new Error(`${layer}/${id} is not in the model`);
  return p;
};

([['male', male], ['female', female]] as unknown as [keyof typeof BODIES, Manifest][]).forEach(([sex, m]) => {
  describe(`${sex} body model`, () => {
    it('stands on the floor and is as tall as its manifest says', () => {
      const skin = part(m, 'integumentary', 'skin');
      expect(Math.abs(skin.min[1])).toBeLessThan(0.01);
      expect(Math.abs(skin.max[1] - m.height)).toBeLessThan(0.02);
      expect(m.height).toBeGreaterThan(1.4);
      expect(m.height).toBeLessThan(2.0);
    });
    it('is not mirrored: heart and spleen on the body\'s left (+X), liver on its right', () => {
      expect(part(m, 'cardiovascular', 'heart').center[0]).toBeGreaterThan(0.01);
      expect(part(m, 'lymphatic-immune', 'spleen').center[0]).toBeGreaterThan(0.05);
      expect(part(m, 'digestive', 'liver').center[0]).toBeLessThan(0);
    });
    it('faces +Z: eyes in front of the brain', () => {
      expect(part(m, 'nervous', 'eyes').center[2]).toBeGreaterThan(part(m, 'nervous', 'brain').center[2] + 0.02);
    });
    it('organs are in head-to-foot order', () => {
      const y = (l: string, id: string) => part(m, l, id).center[1];
      const order = [y('nervous', 'brain'), y('digestive', 'mouth'), y('lymphatic-immune', 'thymus'), y('cardiovascular', 'heart'), y('digestive', 'liver'), y('digestive', 'small-intestine'), y('renal', 'bladder')];
      expect(order.slice().sort((a, b) => b - a)).toEqual(order);
    });
    it('every system label points inside the body', () => {
      const skin = part(m, 'integumentary', 'skin');
      SYSTEM_IDS.forEach((id) => {
        const a = BODIES[sex].anchors[id];
        expect(a, id).toBeTruthy();
        for (let i = 0; i < 3; i += 1) {
          expect(a[i], `${id} axis ${i}`).toBeGreaterThanOrEqual(skin.min[i] - 0.01);
          expect(a[i], `${id} axis ${i}`).toBeLessThanOrEqual(skin.max[i] + 0.01);
        }
      });
    });
  });
});

describe('male body model, extra organs', () => {
  it('stomach on the body\'s left', () => {
    expect(part(male as unknown as Manifest, 'digestive', 'stomach').center[0]).toBeGreaterThan(0.01);
  });
});

import { describe, expect, it } from 'vitest';
import male from '@/platform/atlas/manifest.json';
import { SYSTEM_ANCHOR } from '@/platform/atlas/atlasData';
import { SEX_DIFFERENCES } from '@/platform/sexDifferences';
import { buildGraph } from '@/platform/knowledge/registry';
import { CARDIO, PLAT } from './helpers/platformLib';
import { LAYER_IDS, SYSTEM_IDS } from '@/platform/registry/types';
import { ATLAS, PART_BY_KEY, PART_COLOR, PART_OPACITY, isFitted, layerUrl } from '@/platform/atlas/atlasData';
import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Automated sanity checks of the body model: orientation (Y up, facing +Z, the body's left at +X), side of the
 * unpaired organs, and head-to-foot order. This catches a mirrored or rotated build. It is NOT an anatomical review:
 * a qualified anatomist has not checked the model (docs/full-body/ANATOMY_ASSET_REGISTER.md).
 */
type Part = { id: string; center: number[]; min: number[]; max: number[] };
type Manifest = { height: number; layers: Record<string, { parts: Part[] }> };
const part = (m: Manifest, layer: string, id: string): Part => {
  const p = (m.layers[layer]?.parts ?? []).filter((x) => x.id === id)[0];
  if (!p) throw new Error(`${layer}/${id} is not in the model`);
  return p;
};

[male as unknown as Manifest].forEach((m) => {
  describe('body model', () => {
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
        const a = SYSTEM_ANCHOR[id];
        expect(a, id).toBeTruthy();
        for (let i = 0; i < 3; i += 1) {
          expect(a[i], `${id} axis ${i}`).toBeGreaterThanOrEqual(skin.min[i] - 0.01);
          expect(a[i], `${id} axis ${i}`).toBeLessThanOrEqual(skin.max[i] + 0.01);
        }
      });
    });
  });
});

describe('body model, extra organs', () => {
  it('stomach on the body\'s left', () => {
    expect(part(male as unknown as Manifest, 'digestive', 'stomach').center[0]).toBeGreaterThan(0.01);
  });
});

/**
 * The model files and what the app says about them. These pin the facts a build must not lose (which lung has three
 * lobes, where the spinal cord ends, which vessels are drawn blue); they are still not an anatomist's review.
 */
describe('body model, files and parts', () => {
  type Gltf = { extensionsUsed?: string[]; nodes: { name?: string; mesh?: number }[]; meshes: { primitives: { indices: number }[] }[]; accessors: { count: number }[] };
  const readGlb = (layer: string): Gltf => {
    const file = readFileSync(path.join(__dirname, '..', 'public', 'models', 'body', `${layer}.glb`));
    expect(file.toString('ascii', 0, 4), layer).toBe('glTF');
    return JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)));
  };

  it('every layer file holds exactly the parts its manifest lists, with the same number of triangles', () => {
    LAYER_IDS.forEach((layer) => {
      const gltf = readGlb(layer);
      const inFile: Record<string, number> = {};
      gltf.nodes.forEach((n) => {
        if (n.mesh === undefined || !n.name) return;
        inFile[n.name] = gltf.meshes[n.mesh].primitives.reduce((sum, p) => sum + gltf.accessors[p.indices].count / 3, 0);
      });
      const listed: Record<string, number> = {};
      ATLAS.layers[layer].parts.forEach((p) => { listed[p.id] = p.triangles; });
      expect(inFile, layer).toEqual(listed);
      expect(gltf.extensionsUsed, layer).toContain('EXT_meshopt_compression');
    });
  });

  it('a model address carries the build version, so a rebuilt model is fetched again', () => {
    expect(ATLAS.version).toMatch(/^[0-9a-f]{8}$/);
    LAYER_IDS.forEach((layer) => expect(layerUrl(layer)).toBe(`/models/body/${layer}.glb?v=${ATLAS.version}`));
  });

  it('every part has a color and every color belongs to a part', () => {
    expect(Object.keys(PART_COLOR).sort()).toEqual(Object.keys(PART_BY_KEY).sort());
    Object.keys(PART_OPACITY).forEach((key) => expect(PART_BY_KEY[key], key).toBeTruthy());
  });

  it('vessels are colored by the blood they carry: pulmonary arteries blue, pulmonary veins red', () => {
    const rgb = (key: string) => [1, 3, 5].map((i) => parseInt(PART_COLOR[key].slice(i, i + 2), 16));
    const red = (key: string) => rgb(key)[0] > rgb(key)[2] + 40;
    const blue = (key: string) => rgb(key)[2] > rgb(key)[0] + 40;
    expect(red('cardiovascular/arteries')).toBe(true);
    expect(blue('cardiovascular/veins')).toBe(true);
    expect(blue('cardiovascular/pulmonary-arteries')).toBe(true);
    expect(red('cardiovascular/pulmonary-veins')).toBe(true);
    // the portal system is purple: clearly redder than a systemic vein, clearly bluer than an artery
    expect(rgb('cardiovascular/portal-veins')[0]).toBeGreaterThan(rgb('cardiovascular/veins')[0] + 30);
    expect(rgb('cardiovascular/portal-veins')[2]).toBeGreaterThan(rgb('cardiovascular/arteries')[2] + 30);
  });

  it('heart valves are their own part, inside the heart; they are not drawn as vessels', () => {
    const heart = PART_BY_KEY['cardiovascular/heart'];
    const valves = PART_BY_KEY['cardiovascular/heart-valves'];
    for (let i = 0; i < 3; i += 1) {
      expect(valves.min[i], `axis ${i}`).toBeGreaterThan(heart.min[i] - 0.005);
      expect(valves.max[i], `axis ${i}`).toBeLessThan(heart.max[i] + 0.005);
    }
  });

  it('only the lungs and the spinal cord come from the second donor', () => {
    const fitted = Object.keys(PART_BY_KEY).filter((key) => isFitted(PART_BY_KEY[key])).sort();
    expect(fitted).toEqual(['nervous/spinal-cord', 'respiratory/lung-left-lower', 'respiratory/lung-left-upper', 'respiratory/lung-right-lower', 'respiratory/lung-right-middle', 'respiratory/lung-right-upper']);
    fitted.forEach((key) => expect(PART_BY_KEY[key].source).toContain('Visible Human Male'));
  });
});

describe('body model, lungs', () => {
  const lobe = (id: string) => PART_BY_KEY[`respiratory/${id}`];
  const fit = (id: string) => lobe(id).fit as {
    overlapDice: number; ownSegmentalBronchiInThisLobe: number; ownSegmentalBronchiInAnotherLobe: number;
    lung: { finalCm3: number; lowerBorderBelowRib: { midclavicular: number; midaxillary: number; scapular: number } };
  };
  const RIGHT = ['lung-right-upper', 'lung-right-middle', 'lung-right-lower'];
  const LEFT = ['lung-left-upper', 'lung-left-lower'];

  it('the right lung has three lobes and the left lung two, each on its own side', () => {
    const lobes = ATLAS.layers.respiratory.parts.filter((p) => p.id.indexOf('lung-') === 0).map((p) => p.id).sort();
    expect(lobes).toEqual(RIGHT.concat(LEFT).sort());
    RIGHT.forEach((id) => expect(lobe(id).center[0], id).toBeLessThan(-0.02));
    LEFT.forEach((id) => expect(lobe(id).center[0], id).toBeGreaterThan(0.02));
  });

  it('upper lobes lie above and in front of the lower lobes; the middle lobe lies in front, between them', () => {
    [['lung-right-upper', 'lung-right-lower'], ['lung-left-upper', 'lung-left-lower']].forEach(([upper, lower]) => {
      expect(lobe(upper).center[1], upper).toBeGreaterThan(lobe(lower).center[1] + 0.03);
      expect(lobe(upper).center[2], upper).toBeGreaterThan(lobe(lower).center[2]);
      expect(lobe(upper).max[1], upper).toBeGreaterThan(lobe(lower).max[1]);       // the apex belongs to the upper lobe
      expect(lobe(lower).min[1], lower).toBeLessThan(lobe(upper).min[1]);          // the base to the lower lobe
    });
    const middle = lobe('lung-right-middle');
    expect(middle.center[1]).toBeLessThan(lobe('lung-right-upper').center[1]);
    expect(middle.center[2]).toBeGreaterThan(lobe('lung-right-lower').center[2] + 0.02);
  });

  it('the heart lies between the lungs, and the left lung is the smaller one', () => {
    const heart = PART_BY_KEY['cardiovascular/heart'];
    expect(heart.center[0]).toBeGreaterThan(Math.max(...RIGHT.map((id) => lobe(id).center[0])));
    expect(heart.center[0]).toBeLessThan(Math.min(...LEFT.map((id) => lobe(id).center[0])));
    const volume = (ids: string[]) => ids.reduce((sum, id) => sum + (lobe(id).volumeCm3 ?? 0), 0);
    expect(volume(LEFT)).toBeLessThan(volume(RIGHT));
    expect(volume(LEFT) + volume(RIGHT)).toBeGreaterThan(2000);
    expect(volume(LEFT) + volume(RIGHT)).toBeLessThan(4500);
  });

  it('the lungs stop above the lowest part of the diaphragm and below the top of the trachea', () => {
    const diaphragm = PART_BY_KEY['respiratory/diaphragm'];
    const airway = PART_BY_KEY['respiratory/airway'];
    RIGHT.concat(LEFT).forEach((id) => {
      expect(lobe(id).min[1], id).toBeGreaterThan(diaphragm.min[1]);
      expect(lobe(id).max[1], id).toBeLessThan(airway.max[1]);
    });
  });

  it('the fit is recorded: overlap with this body\'s pleural space, own bronchi in the right lobe, lower border by rib', () => {
    RIGHT.concat(LEFT).forEach((id) => {
      const f = fit(id);
      expect(f.overlapDice, id).toBeGreaterThan(0.7);
      expect(f.ownSegmentalBronchiInThisLobe, id).toBeGreaterThan(0.75);
      expect(f.ownSegmentalBronchiInAnotherLobe, id).toBeLessThan(0.08);
      // surface marking in quiet breathing: 6th rib (midclavicular), 8th (midaxillary), 10th (beside the spine);
      // this body, like most scanned and cadaver bodies, is in expiration, so its border may sit up to two ribs higher
      const border = f.lung.lowerBorderBelowRib;
      expect(border.midclavicular, id).toBeGreaterThanOrEqual(5);
      expect(border.midclavicular, id).toBeLessThanOrEqual(6);
      expect(border.midaxillary, id).toBeGreaterThanOrEqual(6);
      expect(border.midaxillary, id).toBeLessThanOrEqual(8);
      expect(border.scapular, id).toBeGreaterThanOrEqual(8);
      expect(border.scapular, id).toBeLessThanOrEqual(10);
    });
  });

  it('the lungs are see-through, so the airway inside them can be seen', () => {
    RIGHT.concat(LEFT).forEach((id) => {
      expect(PART_OPACITY[`respiratory/${id}`], id).toBeGreaterThan(0.3);
      expect(PART_OPACITY[`respiratory/${id}`], id).toBeLessThan(0.9);
    });
  });
});

describe('body model, spinal cord', () => {
  const cord = PART_BY_KEY['nervous/spinal-cord'];
  const fit = cord.fit as { lowerEndAtVertebra: string; upperEndInsideMedullaMm: number; minClearanceFromBoneMm: number; verticesTouchingBone: number; maxOffsetFromCanalCentreMm: number };

  it('runs in the midline from the brainstem to the first or second lumbar vertebra', () => {
    const brainstem = PART_BY_KEY['nervous/brainstem'];
    expect(Math.abs(cord.center[0])).toBeLessThan(0.01);
    expect(cord.max[1]).toBeGreaterThan(brainstem.min[1]);            // it meets the medulla, with no gap
    expect(cord.max[1]).toBeLessThan(brainstem.min[1] + 0.02);
    expect(fit.upperEndInsideMedullaMm).toBeGreaterThan(0);
    expect(['L1', 'L2']).toContain(fit.lowerEndAtVertebra);
    expect(cord.lengthCm).toBeGreaterThan(40);                        // adult cord: about 42 to 45 cm
    expect(cord.lengthCm).toBeLessThan(48);
  });

  it('lies behind the heart and well above the pelvis', () => {
    expect(cord.max[2]).toBeLessThan(PART_BY_KEY['cardiovascular/heart'].center[2]);
    expect(cord.min[1]).toBeGreaterThan(PART_BY_KEY['renal/bladder'].max[1]);
  });

  it('stays inside the spinal canal: it does not touch bone', () => {
    expect(fit.verticesTouchingBone).toBe(0);
    expect(fit.minClearanceFromBoneMm).toBeGreaterThan(0.5);
    expect(fit.maxOffsetFromCanalCentreMm).toBeLessThan(3);
  });
});

describe('female and male differences', () => {
  const graph = buildGraph(CARDIO, PLAT);
  it('every linked page exists, and each note lists at least one page', () => {
    Object.keys(SEX_DIFFERENCES).forEach((sys) => {
      const d = SEX_DIFFERENCES[sys as keyof typeof SEX_DIFFERENCES]!;
      const links = (d.female ?? []).concat(d.male ?? [], d.both ?? []);
      expect(d.note.length, sys).toBeGreaterThan(20);
      expect(links.length, sys).toBeGreaterThan(0);
      links.forEach((l) => expect(graph.nodes[l.id], `${sys} → ${l.id}`).toBeTruthy());
    });
  });
  it('the reproductive system lists both sexes', () => {
    expect(SEX_DIFFERENCES.reproductive?.female?.length).toBeGreaterThan(0);
    expect(SEX_DIFFERENCES.reproductive?.male?.length).toBeGreaterThan(0);
  });
});

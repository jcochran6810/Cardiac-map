import { describe, expect, it } from 'vitest';
import {
  BASELINE_INPUTS, DIURETIC_CLASSES, DIURETIC_ORDER, FILTERED_LOAD, GFR_FACTOR, ISOTONIC_BAND, NEPHRON_MODEL_OMISSIONS, NEPHRON_PRESETS,
  NEPHRON_SEGMENTS, NO_DIURETICS, SEGMENT_ORDER, TREND_MILD, TREND_STRONG,
  activeSites, bloodTendency, byLevel, concentrationClassOf, effectiveHormones, explain, nephronModel, trendOf,
  type DiureticId, type HormoneLevel, type NephronInputs, type PerfusionLevel,
} from '@/systems/renal/lib/nephronTransport';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const make = (over: Partial<Omit<NephronInputs, 'diuretics'>> = {}, ...on: DiureticId[]): NephronInputs => {
  const diuretics = { ...NO_DIURETICS };
  on.forEach((id) => { diuretics[id] = true; });
  return { ...BASELINE_INPUTS, ...over, diuretics };
};
const base = nephronModel(BASELINE_INPUTS);
const LEVELS: HormoneLevel[] = [0, 1, 2];
const PERFUSIONS: PerfusionLevel[] = [0, 1, 2];

/** every combination of hormone levels and perfusion, with no diuretic, each single diuretic and a few pairs */
function everyInput(): NephronInputs[] {
  const sets: DiureticId[][] = [[], ...DIURETIC_ORDER.map((d) => [d]), ['loop', 'thiazide'], ['loop', 'mineralocorticoid-antagonist'], ['osmotic', 'loop'], DIURETIC_ORDER.slice()];
  const out: NephronInputs[] = [];
  LEVELS.forEach((adh) => LEVELS.forEach((aldosterone) => PERFUSIONS.forEach((perfusion) => sets.forEach((s) => out.push(make({ adh, aldosterone, perfusion }, ...s))))));
  return out;
}

describe('nephron model: baseline', () => {
  it('reports no change against itself', () => {
    expect(base.volumeRatio).toBeCloseTo(1);
    expect(base.sodiumRatio).toBeCloseTo(1);
    expect(base.potassiumRatio).toBeCloseTo(1);
    expect(base.acidRatio).toBeCloseTo(1);
    expect([base.volumeTrend, base.concentrationTrend, base.sodiumTrend, base.potassiumTrend, base.acidTrend]).toEqual([0, 0, 0, 0, 0]);
  });
  it('reabsorbs about two thirds proximally, a quarter in the loop, and excretes about 1% of the filtered sodium and water', () => {
    const [glom, pt, loop, dct, cd] = base.segments;
    expect(glom.sodiumLeaving).toBeCloseTo(FILTERED_LOAD);
    expect(glom.sodiumLeaving - pt.sodiumLeaving).toBeGreaterThan(60);
    expect(glom.sodiumLeaving - pt.sodiumLeaving).toBeLessThan(70);
    expect(pt.sodiumLeaving - loop.sodiumLeaving).toBeGreaterThan(20);
    expect(pt.sodiumLeaving - loop.sodiumLeaving).toBeLessThan(30);
    expect(loop.sodiumLeaving - dct.sodiumLeaving).toBeGreaterThan(3);
    expect(loop.sodiumLeaving - dct.sodiumLeaving).toBeLessThan(7);
    expect(cd.sodiumLeaving).toBeGreaterThan(0.5);
    expect(cd.sodiumLeaving).toBeLessThan(2);
    expect(cd.waterLeaving).toBeGreaterThan(0.5);
    expect(cd.waterLeaving).toBeLessThan(2);
  });
  it('keeps the fluid at plasma concentration in the proximal tubule, dilutes it in the loop and distal tubule, and concentrates it in the collecting duct', () => {
    const [, pt, loop, dct, cd] = base.segments;
    expect(pt.concentration).toBeCloseTo(1);
    expect(loop.concentration).toBeLessThan(0.5);
    expect(dct.concentration).toBeLessThan(loop.concentration);
    expect(cd.concentration).toBeGreaterThan(ISOTONIC_BAND[1]);
    expect(base.concentrationClass).toBe('concentrated');
    expect(base.gradient).toBeCloseTo(1);
  });
});

describe('nephron model: hormones', () => {
  it('ADH changes water, not sodium', () => {
    const none = nephronModel(make({ adh: 0 }));
    const high = nephronModel(make({ adh: 2 }));
    expect(none.volumeTrend).toBe(2);
    expect(none.concentrationClass).toBe('dilute');
    expect(high.volumeTrend).toBeLessThan(0);
    expect(high.urineConcentration).toBeGreaterThan(base.urineConcentration);
    expect(none.sodiumRatio).toBeCloseTo(1);
    expect(high.sodiumRatio).toBeCloseTo(1);
    expect(none.potassiumTrend).toBe(0);
  });
  it('aldosterone trades sodium for potassium and acid', () => {
    const high = nephronModel(make({ aldosterone: 2 }));
    const none = nephronModel(make({ aldosterone: 0 }));
    expect(high.sodiumTrend).toBeLessThan(0);
    expect(high.potassiumTrend).toBeGreaterThan(0);
    expect(high.acidTrend).toBeGreaterThan(0);
    expect(none.sodiumTrend).toBeGreaterThan(0);
    expect(none.potassiumTrend).toBeLessThan(0);
    expect(none.acidTrend).toBeLessThan(0);
  });
  it('a mineralocorticoid antagonist gives the same result as no aldosterone, however high aldosterone is set', () => {
    const none = nephronModel(make({ aldosterone: 0 }));
    const blocked = nephronModel(make({ aldosterone: 2 }, 'mineralocorticoid-antagonist'));
    expect(blocked.effectiveAldosterone).toBe(0);
    expect(blocked.urineSodium).toBeCloseTo(none.urineSodium);
    expect(blocked.potassiumRatio).toBeCloseTo(none.potassiumRatio);
  });
  it('interpolates hormone tables and clamps the level', () => {
    expect(byLevel([0, 10, 30], 0.5)).toBeCloseTo(5);
    expect(byLevel([0, 10, 30], 1.5)).toBeCloseTo(20);
    expect(byLevel([0, 10, 30], 5)).toBe(30);
    expect(byLevel([0, 10, 30], -1)).toBe(0);
  });
});

describe('nephron model: renal perfusion', () => {
  it('a fall in perfusion gives scanty, concentrated, sodium-poor urine, more so when marked', () => {
    const mild = nephronModel(make({ perfusion: 1 }));
    const marked = nephronModel(make({ perfusion: 2 }));
    expect(mild.volumeTrend).toBeLessThan(0);
    expect(mild.sodiumTrend).toBeLessThan(0);
    expect(marked.volumeRatio).toBeLessThan(mild.volumeRatio);
    expect(marked.sodiumRatio).toBeLessThan(mild.sodiumRatio);
    expect(marked.urineConcentration).toBeGreaterThan(base.urineConcentration);
    expect(marked.segments[0].sodiumLeaving).toBeCloseTo(FILTERED_LOAD * GFR_FACTOR[2]);
    // the share of the filtered sodium that is excreted falls too (a low fractional excretion)
    expect(marked.urineSodium / marked.segments[0].sodiumLeaving).toBeLessThan(base.urineSodium / base.segments[0].sodiumLeaving);
  });
  it('raises aldosterone and ADH by reflex, except when the hormone is set to none', () => {
    expect(effectiveHormones(make({ perfusion: 2 }))).toEqual({ adh: 2, aldosterone: 2 });
    expect(effectiveHormones(make({ perfusion: 1 })).aldosterone).toBeGreaterThan(1);
    expect(effectiveHormones(make({ perfusion: 2, adh: 0, aldosterone: 0 }))).toEqual({ adh: 0, aldosterone: 0 });
    expect(effectiveHormones(make({ perfusion: 0, adh: 2 })).adh).toBe(2);
  });
  it('lowers potassium secretion despite the high aldosterone, because little sodium reaches the collecting duct', () => {
    const marked = nephronModel(make({ perfusion: 2 }));
    expect(marked.effectiveAldosterone).toBe(2);
    expect(marked.potassiumTrend).toBeLessThan(0);
  });
});

describe('nephron model: diuretics by site', () => {
  const one = (id: DiureticId) => nephronModel(make({}, id));
  it('every class raises urine volume and none lowers sodium excretion', () => {
    DIURETIC_ORDER.forEach((id) => {
      const r = one(id);
      expect(r.volumeRatio, id).toBeGreaterThan(1);
      expect(r.sodiumRatio, id).toBeGreaterThan(1);
    });
  });
  it('ranks sodium loss: loop above thiazide above a carbonic anhydrase inhibitor', () => {
    expect(one('loop').sodiumRatio).toBeGreaterThan(one('thiazide').sodiumRatio);
    expect(one('thiazide').sodiumRatio).toBeGreaterThan(one('carbonic-anhydrase-inhibitor').sodiumRatio);
    expect(one('loop').sodiumTrend).toBe(2);
  });
  it('loop and thiazide diuretics waste potassium and acid; the potassium-sparing classes keep them', () => {
    (['loop', 'thiazide'] as DiureticId[]).forEach((id) => {
      expect(one(id).potassiumTrend, id).toBeGreaterThan(0);
      expect(one(id).acidTrend, id).toBeGreaterThan(0);
    });
    (['enac-blocker', 'mineralocorticoid-antagonist'] as DiureticId[]).forEach((id) => {
      expect(one(id).potassiumTrend, id).toBeLessThan(0);
      expect(one(id).acidTrend, id).toBeLessThan(0);
    });
  });
  it('a carbonic anhydrase inhibitor loses bicarbonate (net acid excretion falls) while potassium loss rises', () => {
    const r = one('carbonic-anhydrase-inhibitor');
    expect(r.acidTrend).toBeLessThan(0);
    expect(r.potassiumRatio).toBeGreaterThan(1);
    expect(bloodTendency('acid', r.acidTrend)).toMatch(/acidosis/);
  });
  it('a loop diuretic removes the medullary gradient: urine near plasma concentration whatever ADH does', () => {
    expect(one('loop').gradient).toBeLessThan(0.3);
    LEVELS.forEach((adh) => {
      const r = nephronModel(make({ adh }, 'loop'));
      const plain = nephronModel(make({ adh }));
      if (adh === 2) expect(r.urineConcentration).toBeLessThan(plain.urineConcentration / 2);
      if (adh === 0) expect(r.urineConcentration).toBeGreaterThan(plain.urineConcentration);
    });
    expect(one('loop').concentrationClass).toBe('isotonic');
  });
  it('a thiazide impairs dilution but not concentration', () => {
    expect(one('thiazide').gradient).toBeCloseTo(1);
    expect(one('thiazide').concentrationClass).toBe('concentrated');
    const diluteWith = nephronModel(make({ adh: 0 }, 'thiazide'));
    const dilutePlain = nephronModel(make({ adh: 0 }));
    expect(diluteWith.urineConcentration).toBeGreaterThan(dilutePlain.urineConcentration * 1.2);
  });
  it('an osmotic diuretic loses far more water than sodium', () => {
    const r = one('osmotic');
    expect(r.volumeRatio).toBeGreaterThan(r.sodiumRatio * 2);
    expect(r.gradient).toBeLessThan(base.gradient);
  });
  it('blocking two sites in a row beats either alone, and a potassium-sparing class offsets the potassium loss', () => {
    const both = nephronModel(make({}, 'loop', 'thiazide'));
    expect(both.sodiumRatio).toBeGreaterThan(one('loop').sodiumRatio);
    expect(both.sodiumRatio).toBeGreaterThan(one('thiazide').sodiumRatio);
    const spared = nephronModel(make({}, 'loop', 'enac-blocker'));
    expect(spared.potassiumRatio).toBeLessThan(one('loop').potassiumRatio);
  });
});

describe('nephron model: sanity over every combination', () => {
  const all = everyInput();
  it('never produces a negative, infinite or impossible amount', () => {
    all.forEach((inputs) => {
      const r = nephronModel(inputs);
      const tag = JSON.stringify(inputs);
      [r.urineVolume, r.urineSodium, r.urineConcentration, r.volumeRatio, r.sodiumRatio, r.potassiumRatio, r.gradient].forEach((v) => {
        expect(Number.isFinite(v), tag).toBe(true);
        expect(v, tag).toBeGreaterThanOrEqual(0);
      });
      expect(Number.isFinite(r.acidRatio), tag).toBe(true);
      expect(r.gradient, tag).toBeLessThanOrEqual(1);
      expect(r.segments.map((s) => s.id)).toEqual(SEGMENT_ORDER);
      for (let i = 1; i < r.segments.length; i += 1) {
        // nothing is added to the tubule: sodium and water only fall along the nephron
        expect(r.segments[i].sodiumLeaving, tag).toBeLessThanOrEqual(r.segments[i - 1].sodiumLeaving + 1e-9);
        expect(r.segments[i].waterLeaving, tag).toBeLessThanOrEqual(r.segments[i - 1].waterLeaving + 1e-9);
        expect(r.segments[i].concentration, tag).toBeGreaterThan(0);
      }
    });
  });
  it('more ADH never means more urine, and more aldosterone never means more sodium in it', () => {
    all.forEach((inputs) => {
      if (inputs.adh < 2) {
        const more = nephronModel({ ...inputs, adh: (inputs.adh + 1) as HormoneLevel });
        expect(more.urineVolume, JSON.stringify(inputs)).toBeLessThanOrEqual(nephronModel(inputs).urineVolume + 1e-9);
      }
      if (inputs.aldosterone < 2) {
        const more = nephronModel({ ...inputs, aldosterone: (inputs.aldosterone + 1) as HormoneLevel });
        expect(more.urineSodium, JSON.stringify(inputs)).toBeLessThanOrEqual(nephronModel(inputs).urineSodium + 1e-9);
      }
    });
  });
});

describe('nephron model: helpers', () => {
  it('trendOf is symmetric around 1', () => {
    expect(trendOf(1)).toBe(0);
    expect(trendOf(TREND_MILD)).toBe(1);
    expect(trendOf(TREND_STRONG)).toBe(2);
    expect(trendOf(1 / TREND_MILD)).toBe(-1);
    expect(trendOf(1 / TREND_STRONG)).toBe(-2);
    expect(trendOf(1.05)).toBe(0);
  });
  it('classifies urine concentration against plasma', () => {
    expect(concentrationClassOf(0.3)).toBe('dilute');
    expect(concentrationClassOf(1)).toBe('isotonic');
    expect(concentrationClassOf(3)).toBe('concentrated');
  });
  it('describes the blood-side tendency in the opposite direction to the urinary loss', () => {
    expect(bloodTendency('potassium', 2)).toMatch(/lower/);
    expect(bloodTendency('potassium', -1)).toMatch(/raise/);
    expect(bloodTendency('acid', 1)).toMatch(/alkalosis/);
    expect(bloodTendency('potassium', 0)).toMatch(/No push/);
  });
  it('lists what acts on each segment', () => {
    const none = activeSites(BASELINE_INPUTS);
    SEGMENT_ORDER.forEach((s) => expect(none[s]).toEqual([]));
    const sites = activeSites(make({ perfusion: 2, adh: 0 }, 'loop', 'thiazide', 'enac-blocker'));
    expect(sites.glomerulus.length).toBe(1);
    expect(sites['loop-of-henle']).toEqual(['Loop acting']);
    expect(sites['distal-tubule']).toEqual(['Thiazide acting']);
    expect(sites['collecting-duct'].join(' ')).toMatch(/Sodium channel blocker/);
    expect(sites['collecting-duct'].join(' ')).toMatch(/no ADH effect/);
    expect(sites['collecting-duct'].join(' ')).toMatch(/aldosterone effect high/);
  });
});

describe('nephron lab content', () => {
  const texts: string[] = [];
  NEPHRON_SEGMENTS.forEach((s) => texts.push(...s.reabsorbs, ...s.secretes, ...s.controls));
  DIURETIC_CLASSES.forEach((c) => texts.push(c.effect));
  NEPHRON_PRESETS.forEach((p) => texts.push(p.lookFor));
  everyInput().forEach((i) => explain(i).forEach((t) => { if (texts.indexOf(t) < 0) texts.push(t); }));

  it('has the five segments in order, each with transporters and a known page', () => {
    expect(NEPHRON_SEGMENTS.map((s) => s.id)).toEqual(SEGMENT_ORDER);
    NEPHRON_SEGMENTS.forEach((s) => {
      expect(knownId(s.linkId), s.linkId).toBe(true);
      s.seeAlso.forEach((id) => expect(knownId(id), id).toBe(true));
      expect(s.transporters.length, s.id).toBeGreaterThanOrEqual(2);
      s.transporters.forEach((t) => expect(t.name && t.where && t.moves.length > 20, `${s.id}: ${t.name}`).toBeTruthy());
      expect(s.reabsorbs.length && s.secretes.length && s.controls.length, s.id).toBeTruthy();
    });
  });
  it('has one class per diuretic id, each at a real segment and with a known page when linked', () => {
    expect(DIURETIC_CLASSES.map((c) => c.id)).toEqual(DIURETIC_ORDER);
    DIURETIC_CLASSES.forEach((c) => {
      expect(SEGMENT_ORDER.indexOf(c.segment), c.id).toBeGreaterThan(0);
      if (c.linkId) expect(knownId(c.linkId), c.linkId).toBe(true);
    });
  });
  it('every linked text is valid markup and links only to known ids', () => {
    texts.forEach((t) => {
      expect(markupErrors(t), t).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in: ${t}`).toBe(true));
    });
  });
  it('never gives a dose, a patient value or a prescribing instruction', () => {
    const all = texts.concat(NEPHRON_MODEL_OMISSIONS, NEPHRON_SEGMENTS.flatMap((s) => [s.job, s.share].concat(s.transporters.map((t) => t.moves))), DIURETIC_CLASSES.map((c) => c.examples));
    all.forEach((t) => {
      expect(/\d\s?(mg|mcg|g|mL|L|mmol|mEq|mOsm|units)\b/.test(t), t).toBe(false);
      expect(/\b(give|prescribe|administer|start the patient)\b/i.test(t), t).toBe(false);
    });
  });
  it('always explains the current settings, and the presets differ from baseline', () => {
    everyInput().forEach((i) => expect(explain(i).length).toBeGreaterThan(0));
    expect(explain(BASELINE_INPUTS)[0]).toMatch(/^Baseline/);
    expect(explain(make({}, 'loop', 'thiazide')).join(' ')).toMatch(/Loop plus thiazide/);
    expect(NEPHRON_PRESETS[0].inputs).toEqual(BASELINE_INPUTS);
    NEPHRON_PRESETS.slice(1).forEach((p) => {
      const r = nephronModel(p.inputs);
      expect(r.volumeTrend !== 0 || r.sodiumTrend !== 0 || r.potassiumTrend !== 0, p.id).toBe(true);
    });
    expect(new Set(NEPHRON_PRESETS.map((p) => p.id)).size).toBe(NEPHRON_PRESETS.length);
  });
});

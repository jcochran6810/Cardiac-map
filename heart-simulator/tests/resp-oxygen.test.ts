import { describe, expect, it } from 'vitest';
import {
  DEVICE_BY_ID, ESCALATION_LADDER, GENERAL_HAZARDS, OXYGEN_DEVICES, OXYGEN_SCENARIOS, ROOM_AIR, TARGET_BANDS, approximateRange,
  blendFio2, cannulaRuleOfThumb, deviceMix, deviceOptions, type OxygenDeviceId, type OxygenNeed,
} from '@/systems/respiratory/lib/oxygen';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED: OxygenDeviceId[] = ['nasal-cannula', 'simple-mask', 'venturi-mask', 'non-rebreather', 'high-flow-nasal', 'bag-valve-mask', 'cpap-niv', 'invasive-ventilation'];
const INSP_FLOWS = [15, 20, 30, 40, 60, 80, 100, 120];
const linked = (texts: string[]) => texts.flatMap((t) => refsIn(t).map((r) => r.targetId));

describe('oxygen devices', () => {
  it('cover the required devices, once each', () => {
    expect(OXYGEN_DEVICES.map((d) => d.id).sort()).toEqual(REQUIRED.slice().sort());
  });
  it('every device has every field filled', () => {
    for (const d of OXYGEN_DEVICES) {
      expect(d.title && d.short, d.id).toBeTruthy();
      for (const list of [d.howItWorks, d.whyItVaries, d.needs, d.limitsAndHazards, d.escalation]) {
        expect(list.length, d.id).toBeGreaterThan(0);
        expect(list.every((t) => t.trim().length > 20), d.id).toBe(true);
      }
      expect(d.flow.note.length, d.id).toBeGreaterThan(10);
      expect(d.flow.min, d.id).toBeLessThanOrEqual(d.flow.max);
      if (d.flow.max > 0) { expect(d.flow.typicalStart).toBeGreaterThanOrEqual(d.flow.min); expect(d.flow.typicalStart).toBeLessThanOrEqual(d.flow.max); }
      // the delivered fraction is a RANGE inside 21–100%, with a note saying it is approximate or how it is set
      expect(d.fio2.min, d.id).toBeGreaterThanOrEqual(ROOM_AIR);
      expect(d.fio2.max, d.id).toBeLessThanOrEqual(1);
      expect(d.fio2.min, d.id).toBeLessThan(d.fio2.max);
      expect(d.fio2.note.length, d.id).toBeGreaterThan(10);
      expect(d.sources.length, d.id).toBeGreaterThan(0);
      expect(d.sources.filter((s) => !SOURCE_BY_ID[s]), d.id).toEqual([]);
      if (d.minimumSafeFlow !== null) expect(d.minimumSafeFlow, d.id).toBeGreaterThanOrEqual(d.flow.min);
    }
  });
  it('every linked id is a known id', () => {
    for (const d of OXYGEN_DEVICES) {
      expect(knownId(d.linkId), `${d.id} → ${d.linkId}`).toBe(true);
      expect(d.seeAlso.filter((id) => !knownId(id)), d.id).toEqual([]);
      const texts = [...d.howItWorks, ...d.whyItVaries, ...d.needs, ...d.limitsAndHazards, ...d.escalation];
      expect(texts.flatMap((t) => markupErrors(t)), d.id).toEqual([]);
      expect(linked(texts).filter((id) => !knownId(id)), d.id).toEqual([]);
    }
    expect(DEVICE_BY_ID['cpap-niv'].linkId).toBe('cpap-niv');
    expect(DEVICE_BY_ID['invasive-ventilation'].linkId).toBe('proc.mechanical-ventilation');
    expect(linked(GENERAL_HAZARDS).filter((id) => !knownId(id))).toEqual([]);
  });
  it('the facts that keep patients safe are present', () => {
    const all = (id: OxygenDeviceId) => { const d = DEVICE_BY_ID[id]; return [...d.howItWorks, ...d.whyItVaries, ...d.needs, ...d.limitsAndHazards, ...d.escalation].join(' '); };
    expect(DEVICE_BY_ID['simple-mask'].minimumSafeFlow).toBe(5);
    expect(all('simple-mask')).toMatch(/rebreathe/);
    expect(all('non-rebreather')).toMatch(/bag/i);
    expect(all('venturi-mask')).toMatch(/fixed proportion/);
    expect(DEVICE_BY_ID['venturi-mask'].mixing).toBe('fixed-performance');
    expect(all('nasal-cannula')).toMatch(/carbon dioxide retention/);
    expect(GENERAL_HAZARDS.join(' ')).toMatch(/fire/);
    expect(GENERAL_HAZARDS.join(' ')).toMatch(/drug/);
    expect(TARGET_BANDS.standard).toMatchObject({ low: 94, high: 98, source: 'src.bts-oxygen-2017' });
    expect(TARGET_BANDS.lower).toMatchObject({ low: 88, high: 92, source: 'src.bts-oxygen-2017' });
    expect(ESCALATION_LADDER.flatMap((s) => s.devices).filter((id) => !DEVICE_BY_ID[id])).toEqual([]);
  });
});

describe('oxygen mixing model', () => {
  it('the blend is bounded 0.21–1.0 for any input', () => {
    for (const o2 of [-5, 0, 0.5, 1, 6, 15, 60, 500]) for (const insp of [-10, 0, 1, 15, 30, 60, 120, 1000]) {
      const f = blendFio2(o2, insp);
      expect(f, `${o2}/${insp}`).toBeGreaterThanOrEqual(ROOM_AIR);
      expect(f, `${o2}/${insp}`).toBeLessThanOrEqual(1);
    }
    expect(blendFio2(0, 30)).toBeCloseTo(0.21, 6);
    expect(blendFio2(30, 30)).toBe(1);
    // the formula itself: 2 L/min of oxygen in a 30 L/min breath
    expect(blendFio2(2, 30)).toBeCloseTo((2 + 28 * 0.21) / 30, 6);
  });
  it('every device mix is bounded 0.21–1.0 and its shares add up', () => {
    for (const d of OXYGEN_DEVICES) for (const flow of [0, d.flow.min, d.flow.typicalStart, d.flow.max, 200]) for (const insp of INSP_FLOWS) for (const set of [undefined, 0.21, 0.5, 1]) {
      const m = deviceMix(d.id, flow, insp, set);
      expect(m.fio2, d.id).toBeGreaterThanOrEqual(ROOM_AIR);
      expect(m.fio2, d.id).toBeLessThanOrEqual(1);
      expect(m.deviceShare + m.roomAirShare, d.id).toBeCloseTo(1, 6);
      const r = approximateRange(d.id, m);
      expect(r.low).toBeLessThanOrEqual(m.fio2 + 1e-9);
      expect(r.high).toBeGreaterThanOrEqual(m.fio2 - 1e-9);
      expect(r.low).toBeGreaterThanOrEqual(ROOM_AIR);
      expect(r.high).toBeLessThanOrEqual(1);
    }
  });
  it('falls as the patient breathes harder on low-flow devices', () => {
    for (const d of OXYGEN_DEVICES.filter((x) => x.mixing === 'low-flow')) for (const flow of [d.flow.min, d.flow.typicalStart, d.flow.max]) {
      const fs = INSP_FLOWS.map((insp) => deviceMix(d.id, flow, insp).fio2);
      expect(fs.every((f, i) => i === 0 || f <= fs[i - 1] + 1e-12), `${d.id} @ ${flow}`).toBe(true);
      expect(fs[fs.length - 1], `${d.id} @ ${flow}`).toBeLessThan(fs[0]);
      expect(deviceMix(d.id, flow, 30).dependsOnPatient).toBe(true);
    }
  });
  it('rises with oxygen flow on low-flow devices', () => {
    for (const d of OXYGEN_DEVICES.filter((x) => x.mixing === 'low-flow')) expect(deviceMix(d.id, d.flow.max, 40).fio2, d.id).toBeGreaterThan(deviceMix(d.id, d.flow.min, 40).fio2);
  });
  it('is flat for the Venturi mask, at the valve figure', () => {
    for (const valve of DEVICE_BY_ID['venturi-mask'].settings!) {
      const fs = INSP_FLOWS.map((insp) => deviceMix('venturi-mask', 4, insp, valve).fio2);
      expect(new Set(fs).size, String(valve)).toBe(1);
      expect(fs[0]).toBe(valve);
      expect(deviceMix('venturi-mask', 4, 60, valve).dependsOnPatient).toBe(false);
    }
  });
  it('quiet breathing lands inside each low-flow device’s taught range', () => {
    for (const d of OXYGEN_DEVICES.filter((x) => x.mixing === 'low-flow')) for (const flow of [d.flow.min, d.flow.max]) {
      const f = deviceMix(d.id, flow, 30).fio2;
      expect(f, `${d.id} @ ${flow}`).toBeGreaterThanOrEqual(d.fio2.min - 0.06);
      expect(f, `${d.id} @ ${flow}`).toBeLessThanOrEqual(d.fio2.max + 0.02);
    }
  });
  it('high-flow nasal oxygen holds its set fraction until the patient out-breathes the flow', () => {
    expect(deviceMix('high-flow-nasal', 50, 40, 0.6).fio2).toBeCloseTo(0.6, 6);
    expect(deviceMix('high-flow-nasal', 50, 50, 0.6).fio2).toBeCloseTo(0.6, 6);
    expect(deviceMix('high-flow-nasal', 50, 100, 0.6).fio2).toBeLessThan(0.6);
  });
  it('the cannula rule of thumb is about 4% per L/min and stays a rough guide', () => {
    expect(cannulaRuleOfThumb(1)).toBeCloseTo(0.25, 6);
    expect(cannulaRuleOfThumb(2) - cannulaRuleOfThumb(1)).toBeCloseTo(0.04, 6);
    expect(cannulaRuleOfThumb(20)).toBeLessThanOrEqual(0.45);
  });
});

describe('choosing a device', () => {
  const need = (n: Partial<OxygenNeed>): OxygenNeed => ({ breathing: 'adequate', severity: 'mild', hypercapniaRisk: false, ...n });
  it('follows the commonly taught ladder', () => {
    expect(deviceOptions(need({ severity: 'none' })).first).toEqual([]);
    expect(deviceOptions(need({})).first[0]).toBe('nasal-cannula');
    expect(deviceOptions(need({})).target).toBe('standard');
    expect(deviceOptions(need({ hypercapniaRisk: true }))).toMatchObject({ first: ['venturi-mask', 'nasal-cannula'], target: 'lower' });
    expect(deviceOptions(need({ severity: 'severe' })).first).toEqual(['non-rebreather']);
    expect(deviceOptions(need({ severity: 'critical', hypercapniaRisk: true }))).toMatchObject({ first: ['non-rebreather'], target: 'lower', callForHelp: true });
    expect(deviceOptions(need({ breathing: 'inadequate', severity: 'critical' }))).toMatchObject({ first: ['bag-valve-mask'], target: 'not-applicable', callForHelp: true });
    expect(deviceOptions(need({ severity: 'severe', failingOnReservoirMask: true })).first).toEqual(['high-flow-nasal', 'cpap-niv']);
    expect(deviceOptions(need({ vomitingRisk: true })).first).toEqual(['nasal-cannula']);
  });
  it('never suggests a mask for a patient who is not breathing adequately, and always explains itself with valid links', () => {
    for (const breathing of ['adequate', 'inadequate'] as const) for (const severity of ['none', 'mild', 'severe', 'critical'] as const) for (const hypercapniaRisk of [true, false]) for (const failingOnReservoirMask of [true, false]) for (const aboveTarget of [true, false]) {
      const a = deviceOptions({ breathing, severity, hypercapniaRisk, failingOnReservoirMask, aboveTarget });
      if (breathing === 'inadequate') expect(a.first).toEqual(['bag-valve-mask']);
      // a patient at risk of carbon dioxide retention is never aimed at the standard band
      if (hypercapniaRisk && breathing === 'adequate') expect(a.target).toBe('lower');
      expect(a.reasons.length).toBeGreaterThan(0);
      expect(a.next.length).toBeGreaterThan(10);
      expect(linked(a.reasons).filter((id) => !knownId(id))).toEqual([]);
      expect(a.first.filter((id) => !DEVICE_BY_ID[id])).toEqual([]);
    }
  });
});

describe('oxygen scenarios', () => {
  it('has at least 8, each with exactly one correct answer', () => {
    expect(OXYGEN_SCENARIOS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(OXYGEN_SCENARIOS.map((s) => s.id)).size).toBe(OXYGEN_SCENARIOS.length);
    for (const s of OXYGEN_SCENARIOS) {
      expect(s.options.filter((o) => o.correct), s.id).toHaveLength(1);
      expect(s.options.length, s.id).toBeGreaterThanOrEqual(3);
      expect(new Set(s.options.map((o) => o.label)).size, s.id).toBe(s.options.length);
      expect(s.options.every((o) => o.feedback.length > 20), s.id).toBe(true);
      expect(s.sources.filter((id) => !SOURCE_BY_ID[id]), s.id).toEqual([]);
    }
  });
  it('correct answers agree with the device data and with deviceOptions', () => {
    for (const s of OXYGEN_SCENARIOS) {
      const right = s.options.find((o) => o.correct)!;
      const advice = deviceOptions(s.need);
      if (right.device === null) expect(advice.first, s.id).toEqual([]);
      else {
        expect(advice.first, s.id).toContain(right.device);
        const d = DEVICE_BY_ID[right.device];
        if (right.flow !== undefined && d.flow.max > 0) {
          expect(right.flow, s.id).toBeGreaterThanOrEqual(d.flow.min);
          expect(right.flow, s.id).toBeLessThanOrEqual(d.flow.max);
          if (d.minimumSafeFlow !== null) expect(right.flow, s.id).toBeGreaterThanOrEqual(d.minimumSafeFlow);
        }
        if (right.setting !== undefined && d.settings) expect(d.settings, s.id).toContain(right.setting);
      }
      // the target: the advice's band, unless the answer says a saturation target does not apply
      if (right.target !== 'not-applicable') expect(right.target, s.id).toBe(advice.target);
      if (s.need.hypercapniaRisk) expect(right.target, s.id).toBe('lower');
    }
  });
  it('a simple mask below its minimum flow is never a correct answer, and is always explained when offered', () => {
    const min = DEVICE_BY_ID['simple-mask'].minimumSafeFlow!;
    let offered = 0;
    for (const s of OXYGEN_SCENARIOS) for (const o of s.options) {
      if (o.device !== 'simple-mask' || o.flow === undefined || o.flow >= min) continue;
      offered++;
      expect(o.correct, s.id).toBe(false);
      expect(o.feedback, s.id).toMatch(/minimum flow|below about 5/);
    }
    expect(offered).toBeGreaterThan(0);
    // and no option of any kind runs a device above its range
    for (const s of OXYGEN_SCENARIOS) for (const o of s.options) {
      if (!o.device || o.flow === undefined) continue;
      const d = DEVICE_BY_ID[o.device];
      if (d.flow.max > 0) expect(o.flow, `${s.id}: ${o.label}`).toBeLessThanOrEqual(d.flow.max);
    }
  });
  it('no scenario text gives a drug dose, and all links exist', () => {
    for (const s of OXYGEN_SCENARIOS) {
      const texts = [s.stem, s.takeaway, ...s.options.map((o) => o.feedback), ...s.options.map((o) => o.label)];
      expect(texts.filter((t) => /\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|units|mL)\b/i.test(t)), s.id).toEqual([]);
      expect(texts.flatMap((t) => markupErrors(t)), s.id).toEqual([]);
      expect(linked(texts).filter((id) => !knownId(id)), s.id).toEqual([]);
    }
  });
});

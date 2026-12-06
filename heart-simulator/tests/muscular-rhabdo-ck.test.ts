import { describe, expect, it } from 'vitest';
import {
  CALCIUM_LOW, CK_HALF_LIFE_HOURS, COMPARTMENT_ONSET_DELAY_HOURS, DEFAULT_SCENARIO, DELAYED_FLUID_HOUR, EARLY_FLUID_HOUR, FILTRATION_FLOOR,
  HORIZON_HOURS, POTASSIUM_HIGH, PROLONGED_COMPRESSION_HOURS, RELATED_IDS, SCOPE_NOTE, SERIES, SHORT_COMPRESSION_HOURS, SOURCE_IDS, STEP_HOURS,
  TAKEAWAYS, URINE_COLORS,
  bandOf, choiceEffects, ecgRisk, hourLabel, isReference, normalizeScenario, pointAt, referenceScenario, seriesValue, simulate, summarize,
  timelineEvents, timings, urineColorFor,
  type CompartmentCourse, type FluidTiming, type InjuryKind, type RhabdoScenario, type TrendPoint,
} from '@/systems/muscular/lib/rhabdoCk';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const INJURIES: InjuryKind[] = ['exertional', 'crush'];
const FLUIDS: FluidTiming[] = ['early', 'delayed'];
const COMPARTMENTS: CompartmentCourse[] = ['none', 'relieved-early', 'relieved-late'];
const ALL: RhabdoScenario[] = [];
INJURIES.forEach((injury) => FLUIDS.forEach((fluids) => [false, true].forEach((prolongedCompression) => COMPARTMENTS.forEach((compartment) => {
  if (injury === 'exertional' && prolongedCompression) return;
  ALL.push({ injury, fluids, prolongedCompression, compartment });
}))));
const name = (s: RhabdoScenario) => `${s.injury}/${s.fluids}/${s.prolongedCompression ? 'long' : 'short'}/${s.compartment}`;
const run = (over: Partial<RhabdoScenario> = {}) => simulate({ ...DEFAULT_SCENARIO, ...over });
const sum = (over: Partial<RhabdoScenario> = {}) => summarize(run(over));
const crush = (over: Partial<RhabdoScenario> = {}) => ({ ...DEFAULT_SCENARIO, injury: 'crush' as const, ...over });

describe('rhabdomyolysis model: shape of a run', () => {
  it('gives one point per step, from hour 0 to the horizon', () => {
    const pts = run();
    expect(pts.length).toBe(HORIZON_HOURS / STEP_HOURS + 1);
    expect(pts[0].hour).toBe(0);
    expect(pts[pts.length - 1].hour).toBe(HORIZON_HOURS);
    pts.forEach((p, i) => expect(p.hour).toBe(i * STEP_HOURS));
  });
  it('is deterministic', () => {
    ALL.forEach((s) => expect(simulate(s), name(s)).toEqual(simulate(s)));
  });
  it('starts at baseline', () => {
    ALL.forEach((s) => {
      const p = simulate(s)[0];
      expect([p.ck, p.potassium, p.calcium, p.myoglobin, p.deficit], name(s)).toEqual([0, 0, 0, 0, 0]);
      expect(p.creatinine).toBe(1);
      expect(p.kidney).toBe(1);
    });
  });
  it('keeps every value finite and inside its chart range, in every scenario', () => {
    ALL.forEach((s) => simulate(s).forEach((p) => {
      SERIES.forEach((meta) => {
        const v = seriesValue(p, meta.id);
        expect(Number.isFinite(v), `${name(s)} ${meta.id} h${p.hour}`).toBe(true);
        expect(v, `${name(s)} ${meta.id} h${p.hour}`).toBeGreaterThanOrEqual(meta.min - 1e-9);
        expect(v, `${name(s)} ${meta.id} h${p.hour}`).toBeLessThanOrEqual(meta.max);
      });
      expect(p.kidney).toBeGreaterThanOrEqual(FILTRATION_FLOOR);
      expect(p.kidney).toBeLessThanOrEqual(1);
      expect(p.deficit).toBeGreaterThanOrEqual(0);
      expect(p.deficit).toBeLessThanOrEqual(1);
      expect(p.trapped).toBeGreaterThanOrEqual(0);
    }));
  });
  it('pointAt clamps to the run', () => {
    const pts = run();
    expect(pointAt(pts, -5).hour).toBe(0);
    expect(pointAt(pts, 9999).hour).toBe(HORIZON_HOURS);
    expect(pointAt(pts, 30).hour).toBe(30);
  });
});

describe('rhabdomyolysis model: timing of the markers', () => {
  it('potassium peaks within the first day and CK between day 1 and day 3 after exertional injury', () => {
    const s = sum();
    expect(s.potassiumPeakHour).toBeLessThan(24);
    expect(s.ckPeakHour).toBeGreaterThanOrEqual(24);
    expect(s.ckPeakHour).toBeLessThanOrEqual(72);
  });
  it('potassium peaks before CK in every scenario', () => {
    ALL.forEach((s) => { const r = summarize(simulate(s)); expect(r.potassiumPeakHour, name(s)).toBeLessThan(r.ckPeakHour); });
  });
  it('CK falls no faster than its half-life once the muscle has emptied', () => {
    const pts = run();
    const a = pointAt(pts, HORIZON_HOURS - CK_HALF_LIFE_HOURS).ck, b = pointAt(pts, HORIZON_HOURS).ck;
    expect(b).toBeLessThan(a);
    expect(b).toBeGreaterThanOrEqual(a / 2 - 1e-9);
  });
  it('pigmented urine clears while CK is still raised', () => {
    const pts = run();
    const lastDark = pts.filter((p) => p.urineColor === 'tea' || p.urineColor === 'cola').pop() as TrendPoint;
    expect(lastDark).toBeTruthy();
    expect(lastDark.hour).toBeLessThan(summarize(pts).ckPeakHour);
    expect(bandOf('ck', pointAt(pts, lastDark.hour + 12).ck).id).not.toBe('usual');
  });
  it('calcium falls early, reaching its lowest point in the first two days', () => {
    ALL.forEach((s) => {
      const r = summarize(simulate(s));
      expect(r.calciumNadir, name(s)).toBeLessThan(CALCIUM_LOW);
      expect(r.calciumNadirHour, name(s)).toBeLessThan(48);
    });
  });
});

describe('rhabdomyolysis model: what the choices do', () => {
  it('fluids do not change the CK curve', () => {
    INJURIES.forEach((injury) => {
      const early = simulate({ ...DEFAULT_SCENARIO, injury, fluids: 'early' }), late = simulate({ ...DEFAULT_SCENARIO, injury, fluids: 'delayed' });
      early.forEach((p, i) => expect(late[i].ck).toBeCloseTo(p.ck, 10));
    });
  });
  it('delayed fluids give a higher creatinine peak, a lower filtration nadir and darker urine for longer, in every pairing', () => {
    ALL.filter((s) => s.fluids === 'early').forEach((s) => {
      const early = summarize(simulate(s)), late = summarize(simulate({ ...s, fluids: 'delayed' }));
      expect(late.creatininePeak, name(s)).toBeGreaterThan(early.creatininePeak);
      expect(late.kidneyNadir, name(s)).toBeLessThan(early.kidneyNadir);
      expect(late.hoursPigmentedUrine, name(s)).toBeGreaterThan(early.hoursPigmentedUrine);
      expect(late.potassiumPeak, name(s)).toBeGreaterThanOrEqual(early.potassiumPeak);
      expect(URINE_COLORS.indexOf(late.darkestUrine), name(s)).toBeGreaterThanOrEqual(URINE_COLORS.indexOf(early.darkestUrine));
    });
  });
  it('before the late fluids start, the two runs are identical when nothing else differs', () => {
    const early = run({ fluids: 'early' }), late = run({ fluids: 'delayed' });
    expect(late[EARLY_FLUID_HOUR]).toEqual({ ...early[EARLY_FLUID_HOUR], fluidsRunning: false, urineOutput: late[EARLY_FLUID_HOUR].urineOutput, urineColor: late[EARLY_FLUID_HOUR].urineColor });
    expect(late[DELAYED_FLUID_HOUR - 1].fluidsRunning).toBe(false);
    expect(late[DELAYED_FLUID_HOUR].fluidsRunning).toBe(true);
  });
  it('a compressed limb releases little until it is freed, then potassium surges', () => {
    const pts = simulate(crush({ prolongedCompression: true }));
    const before = pointAt(pts, PROLONGED_COMPRESSION_HOURS), after = pointAt(pts, PROLONGED_COMPRESSION_HOURS + 4);
    expect(before.compressed).toBe(false); // the release hour itself is perfused
    expect(pointAt(pts, PROLONGED_COMPRESSION_HOURS - 1).compressed).toBe(true);
    expect(bandOf('potassium', before.potassium).id).toBe('usual');
    expect(after.potassium).toBeGreaterThan(before.potassium * 3);
    expect(after.flux).toBeGreaterThan(pointAt(pts, PROLONGED_COMPRESSION_HOURS - 1).flux * 5);
  });
  it('longer compression means more muscle injury: higher potassium and a higher, later CK peak', () => {
    FLUIDS.forEach((fluids) => {
      const short = summarize(simulate(crush({ fluids }))), long = summarize(simulate(crush({ fluids, prolongedCompression: true })));
      expect(long.potassiumPeak).toBeGreaterThan(short.potassiumPeak);
      expect(long.ckPeak).toBeGreaterThan(short.ckPeak);
      expect(long.ckPeakHour).toBeGreaterThan(short.ckPeakHour);
    });
  });
  it('prolonged compression with late fluids is the worst crush run for potassium and the kidney', () => {
    const worst = summarize(simulate(crush({ fluids: 'delayed', prolongedCompression: true })));
    expect(worst.potassiumPeak).toBeGreaterThanOrEqual(POTASSIUM_HIGH);
    expect(worst.hoursPotassiumHigh).toBeGreaterThan(0);
    [crush(), crush({ fluids: 'delayed' }), crush({ prolongedCompression: true })].forEach((s) => {
      const r = summarize(simulate(s));
      expect(r.potassiumPeak, name(s)).toBeLessThan(worst.potassiumPeak);
      expect(r.creatininePeak, name(s)).toBeLessThan(worst.creatininePeak);
    });
  });
  it('compartment syndrome adds muscle injury: none < relieved early < relieved late, for the CK peak and its timing', () => {
    ALL.filter((s) => s.compartment === 'none').forEach((s) => {
      const none = summarize(simulate(s)), early = summarize(simulate({ ...s, compartment: 'relieved-early' })), late = summarize(simulate({ ...s, compartment: 'relieved-late' }));
      expect(early.ckPeak, name(s)).toBeGreaterThan(none.ckPeak);
      expect(late.ckPeak, name(s)).toBeGreaterThan(early.ckPeak);
      expect(late.ckPeakHour, name(s)).toBeGreaterThan(none.ckPeakHour);
      expect(late.creatininePeak, name(s)).toBeGreaterThan(none.creatininePeak);
    });
  });
  it('the calcium rebound is larger when the kidney was injured more', () => {
    const mild = sum(), severe = summarize(simulate(crush({ fluids: 'delayed', prolongedCompression: true, compartment: 'relieved-late' })));
    expect(bandOf('calcium', mild.calciumMax).id).toBe('usual');
    expect(bandOf('calcium', severe.calciumMax).id).toBe('high');
    expect(severe.calciumMax).toBeGreaterThan(mild.calciumMax);
  });
});

describe('rhabdomyolysis model: scenarios and events', () => {
  it('prolonged compression only applies to a crush injury', () => {
    const s = normalizeScenario({ ...DEFAULT_SCENARIO, prolongedCompression: true });
    expect(s.prolongedCompression).toBe(false);
    expect(simulate({ ...DEFAULT_SCENARIO, prolongedCompression: true })).toEqual(run());
    expect(normalizeScenario(crush({ prolongedCompression: true })).prolongedCompression).toBe(true);
  });
  it('the reference run is the same injury with early fluids and nothing else', () => {
    ALL.forEach((s) => {
      const r = referenceScenario(s);
      expect(r).toEqual({ injury: s.injury, fluids: 'early', prolongedCompression: false, compartment: 'none' });
      expect(isReference(r)).toBe(true);
    });
    expect(isReference({ ...DEFAULT_SCENARIO, fluids: 'delayed' })).toBe(false);
    expect(isReference({ ...DEFAULT_SCENARIO, prolongedCompression: true })).toBe(true); // ignored without a crush injury
  });
  it('lists events in time order, with the release and compartment events only when they apply', () => {
    ALL.forEach((s) => {
      const ev = timelineEvents(s);
      const ids = ev.map((e) => e.id);
      for (let i = 1; i < ev.length; i++) expect(ev[i].hour, name(s)).toBeGreaterThanOrEqual(ev[i - 1].hour);
      ev.forEach((e) => { expect(e.hour).toBeLessThanOrEqual(HORIZON_HOURS); expect(e.label.length).toBeGreaterThan(10); });
      expect(ids.indexOf('release') >= 0, name(s)).toBe(s.injury === 'crush');
      expect(ids.indexOf('compartment-onset') >= 0, name(s)).toBe(s.compartment !== 'none');
      expect(ids.indexOf('compartment-relief') >= 0, name(s)).toBe(s.compartment !== 'none');
    });
  });
  it('early fluids are running before a crushed limb is released; delayed fluids are not', () => {
    [false, true].forEach((prolongedCompression) => {
      expect(timings(crush({ prolongedCompression })).fluidStart).toBeLessThan(timings(crush({ prolongedCompression })).releaseHour as number);
      expect(timings(crush({ prolongedCompression, fluids: 'delayed' })).fluidStart).toBeGreaterThan(timings(crush({ prolongedCompression })).releaseHour as number);
    });
    expect(timings(crush()).releaseHour).toBe(SHORT_COMPRESSION_HOURS);
    expect(timings(crush({ compartment: 'relieved-early' })).compartmentStart).toBe(SHORT_COMPRESSION_HOURS + COMPARTMENT_ONSET_DELAY_HOURS);
    expect(timings(DEFAULT_SCENARIO).releaseHour).toBeNull();
  });
  it('flags the hours with raised compartment pressure, and only those', () => {
    const s = crush({ compartment: 'relieved-late' });
    const t = timings(s);
    simulate(s).forEach((p) => expect(p.compartmentPressureUp).toBe(p.hour >= (t.compartmentStart as number) && p.hour < (t.compartmentEnd as number)));
    expect(run().some((p) => p.compartmentPressureUp)).toBe(false);
  });
});

describe('rhabdomyolysis model: bands, urine and the ECG note', () => {
  it('bands are ordered and the usual band of each series contains its starting value', () => {
    const start = run()[0];
    SERIES.forEach((meta) => {
      expect(meta.min).toBeLessThan(meta.max);
      expect(meta.usual[0]).toBeGreaterThanOrEqual(meta.min);
      expect(meta.usual[1]).toBeLessThanOrEqual(meta.max);
      expect(bandOf(meta.id, seriesValue(start, meta.id)).tone, meta.id).toBe('usual');
    });
    expect(bandOf('potassium', POTASSIUM_HIGH).id).toBe('high');
    expect(bandOf('potassium', POTASSIUM_HIGH - 0.01).id).toBe('raised');
    expect(bandOf('calcium', CALCIUM_LOW).id).toBe('low');
    expect(bandOf('ck', 5).id).toBe('extreme');
    expect(bandOf('creatinine', 3).tone).toBe('danger');
    expect(bandOf('urineOutput', 0.1).id).toBe('very-low');
  });
  it('urine color follows pigment first, then concentration', () => {
    expect(urineColorFor(0, 1, 0)).toBe('yellow');
    expect(urineColorFor(0, 1.5, 0)).toBe('pale');
    expect(urineColorFor(0, 0.6, 0.5)).toBe('dark-yellow');
    expect(urineColorFor(0.2, 1, 0)).toBe('tea');
    expect(urineColorFor(0.2, 0.2, 0)).toBe('cola'); // the same pigment in less urine is darker
    expect(urineColorFor(1, 1, 0)).toBe('cola');
  });
  it('the ECG note follows the potassium band, and mentions low calcium when it is low', () => {
    const pts = simulate(crush({ fluids: 'delayed', prolongedCompression: true }));
    const levels: Record<string, number> = {};
    pts.forEach((p) => {
      const note = ecgRisk(p);
      levels[note.level] = (levels[note.level] || 0) + 1;
      const k = bandOf('potassium', p.potassium).id;
      expect(note.level).toBe(k === 'high' ? 'high' : k === 'raised' ? 'raised' : 'baseline');
      expect(/calcium/.test(note.text), `h${p.hour}`).toBe(bandOf('calcium', p.calcium).id === 'low');
      expect(markupErrors(note.text)).toEqual([]);
    });
    expect(levels.baseline && levels.raised && levels.high).toBeTruthy();
    expect(ecgRisk(run()[0]).level).toBe('baseline');
  });
  it('the reference exertional run never reaches the high potassium band', () => {
    expect(run().some((p) => ecgRisk(p).level === 'high')).toBe(false);
  });
});

describe('rhabdomyolysis model: words', () => {
  it('explains each choice that differs from the reference, and the reference itself', () => {
    ALL.forEach((s) => {
      const ids = choiceEffects(s).map((e) => e.id);
      expect(ids.indexOf('delayed-fluids') >= 0, name(s)).toBe(s.fluids === 'delayed');
      expect(ids.indexOf('prolonged-compression') >= 0, name(s)).toBe(s.prolongedCompression);
      expect(ids.indexOf('compartment') >= 0, name(s)).toBe(s.compartment !== 'none');
      expect(ids.indexOf('reference') >= 0, name(s)).toBe(isReference(s));
    });
  });
  it('all linked text is well formed and links only to known ids', () => {
    const texts = SERIES.map((m) => m.mechanism).concat(TAKEAWAYS);
    ALL.forEach((s) => {
      choiceEffects(s).forEach((e) => texts.push(e.text));
      simulate(s).forEach((p) => { if (p.hour % 12 === 0) texts.push(ecgRisk(p).text); });
    });
    texts.forEach((t) => {
      expect(markupErrors(t), t).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in: ${t.slice(0, 60)}`).toBe(true));
    });
    SERIES.forEach((m) => expect(knownId(m.linkId), m.linkId).toBe(true));
    RELATED_IDS.forEach((id) => expect(knownId(id), id).toBe(true));
    SOURCE_IDS.forEach((id) => expect(SOURCE_BY_ID[id], id).toBeTruthy());
  });
  it('never words a fluid rate, a volume, a dose or a urine-output target', () => {
    const texts = SERIES.map((m) => `${m.mechanism} ${m.axis}`).concat(TAKEAWAYS, [SCOPE_NOTE]);
    ALL.forEach((s) => { choiceEffects(s).forEach((e) => texts.push(e.text)); timelineEvents(s).forEach((e) => texts.push(e.label)); });
    const banned = /\d\s*(mL|ml|L\b|litres?|liters?|mg|mEq|mmol|units?\/|g\/|per\s+kg|\/kg|\/h\b|\/hr)/;
    texts.forEach((t) => expect(banned.test(t), t).toBe(false));
    expect(SCOPE_NOTE).toMatch(/no fluid rates, volumes or urine-output targets/);
  });
  it('labels hours with their day', () => {
    expect(hourLabel(0)).toBe('hour 0 (day 1)');
    expect(hourLabel(23)).toBe('hour 23 (day 1)');
    expect(hourLabel(24)).toBe('hour 24 (day 2)');
    expect(hourLabel(120)).toBe('hour 120 (day 6)');
  });
});

import { describe, expect, it } from 'vitest';
import {
  ANTIBODY_CLASSES, CANNOT_VACCINATE, DT, EVENT_KINDS, GRID_SIZE, IGG_HALF_LIFE, IGM_HALF_LIFE, INFECTION_NEUTRALISATION, MAX_EVENTS,
  PASSIVE_HALF_LIFE, PASSIVE_INTERFERENCE, PASSIVE_PEAK, PRESETS, PROTECTIVE_HIGH, PROTECTIVE_LOW, SCHEDULE_NOTE, T_MAX, VACCINE_BY_ID, VACCINE_TYPES,
  allLinkedText, antigenPulse, attackRateAmongSusceptible, criticalCoverage, describeAt, effectiveR, eventEffect, fixedOrder, herdGrid,
  herdThreshold, immuneFraction, indexAt, infectionFraction, orderEvents, peakOf, protectionZone, readingAt, simulate, snapTime, timeProtected,
  type EventKind, type TimelineEvent, type VaccineTypeId,
} from '@/systems/lymphatic-immune/lib/antibodyVaccine';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const ev = (list: [EventKind, number][]): TimelineEvent[] => list.map(([kind, time], i) => ({ id: `e${i}`, kind, time }));
const TYPES: VaccineTypeId[] = ['live-attenuated', 'inactivated', 'subunit-conjugate', 'mrna', 'toxoid'];
const argmax = (s: number[]) => s.reduce((best, v, i) => (v > s[best] ? i : best), 0);

describe('antibody and vaccine lab: data', () => {
  it('covers the five vaccine types of the brief, each fully described and sourced', () => {
    expect(VACCINE_TYPES.map((v) => v.id).sort()).toEqual(TYPES.slice().sort());
    for (const v of VACCINE_TYPES) {
      expect(VACCINE_BY_ID[v.id]).toBe(v);
      for (const text of [v.title, v.short, v.contains, v.presentation, v.examples]) expect(text.trim().length, v.id).toBeGreaterThan(3);
      expect(v.response.length, v.id).toBeGreaterThan(0);
      expect(v.teachingPoints.length, v.id).toBeGreaterThan(0);
      expect(v.sources.length, v.id).toBeGreaterThan(0);
      for (const s of v.sources) expect(SOURCE_BY_ID[s], `${v.id} ${s}`).toBeTruthy();
      expect(v.model.strength, v.id).toBeGreaterThan(0);
      expect(v.model.duration, v.id).toBeGreaterThan(0);
      for (const g of [v.model.memoryGain, v.model.durability]) { expect(g).toBeGreaterThan(0); expect(g).toBeLessThanOrEqual(1); }
    }
    // only the live vaccine replicates, and it is the strongest single dose in the model
    expect(VACCINE_TYPES.filter((v) => v.replicates).map((v) => v.id)).toEqual(['live-attenuated']);
  });

  it('has the four event kinds, three active and one passive', () => {
    expect(EVENT_KINDS.map((k) => k.kind)).toEqual(['primary-dose', 'booster', 'infection', 'passive-antibody']);
    expect(EVENT_KINDS.filter((k) => k.immunity === 'passive').map((k) => k.kind)).toEqual(['passive-antibody']);
    expect(new Set(EVENT_KINDS.map((k) => k.letter)).size).toBe(4);
  });

  it('describes the five antibody classes with the standard facts', () => {
    expect(ANTIBODY_CLASSES.map((c) => c.id)).toEqual(['IgM', 'IgG', 'IgA', 'IgE', 'IgD']);
    const by = (id: string) => ANTIBODY_CLASSES.filter((c) => c.id === id)[0];
    expect(by('IgM').units).toBe(5);
    expect(by('IgA').units).toBe(2);
    expect(by('IgG').units).toBe(1);
    expect(ANTIBODY_CLASSES.filter((c) => c.crossesPlacenta).map((c) => c.id)).toEqual(['IgG']);
    expect(ANTIBODY_CLASSES.filter((c) => c.modelled).map((c) => c.id)).toEqual(['IgM', 'IgG']);
    for (const c of ANTIBODY_CLASSES) { expect(c.does.length).toBeGreaterThan(0); expect(c.clinical.length).toBeGreaterThan(20); }
  });

  it('links only to known pages, with well-formed markup', () => {
    const texts = allLinkedText();
    expect(texts.length).toBeGreaterThan(40);
    let links = 0;
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) { links++; expect(knownId(r.targetId), `${r.targetId} in: ${t}`).toBe(true); }
    }
    expect(links).toBeGreaterThan(20);
  });

  it('never states a schedule: no days, weeks, months or years as intervals, no doses, and the note points to national schedules', () => {
    const texts = allLinkedText().concat(PRESETS.map((p) => `${p.title} ${p.lookFor}`), EVENT_KINDS.map((k) => k.label));
    for (const t of texts) {
      expect(/\b\d+\s*(day|week|month|year|hour)s?\b/i.test(t), t).toBe(false);
      expect(/\b\d+(\.\d+)?\s*(mg|mcg|micrograms?|ml|mL|units?\/kg|IU)\b/.test(t), t).toBe(false);
      expect(/\b(should (receive|be given|have)|is recommended|are recommended|eligible for)\b/i.test(t), t).toBe(false);
    }
    expect(SCHEDULE_NOTE).toMatch(/not an immunisation schedule/i);
    expect(SCHEDULE_NOTE).toMatch(/national immunisation schedule/i);
  });

  it('presets use known kinds, stay inside the timeline and inside the event limit', () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) {
      expect(p.events.length).toBeGreaterThan(0);
      expect(p.events.length).toBeLessThanOrEqual(MAX_EVENTS);
      for (const e of p.events) { expect(e.time).toBeGreaterThanOrEqual(0); expect(e.time).toBeLessThan(T_MAX); }
    }
  });
});

describe('antibody and vaccine lab: helpers', () => {
  it('the antigen pulse is zero before the event, peaks at 1 at its duration and then falls', () => {
    expect(antigenPulse(-1, 2)).toBe(0);
    expect(antigenPulse(0, 2)).toBe(0);
    expect(antigenPulse(2, 2)).toBeCloseTo(1, 10);
    expect(antigenPulse(1, 2)).toBeLessThan(1);
    expect(antigenPulse(6, 2)).toBeLessThan(antigenPulse(4, 2));
    expect(antigenPulse(40, 2)).toBeLessThan(1e-6);
  });

  it('snaps times to the grid and clamps them to the timeline', () => {
    expect(snapTime(3.1)).toBe(3);
    expect(snapTime(3.2)).toBe(3.25);
    expect(snapTime(-5)).toBe(0);
    expect(snapTime(1e6)).toBe(T_MAX);
    expect(snapTime(NaN)).toBe(0);
    expect(indexAt(T_MAX)).toBe(Math.round(T_MAX / DT));
  });

  it('orders events by time, passive antibody first at a tie, and keeps at most the limit', () => {
    const o = orderEvents(ev([['booster', 30], ['primary-dose', 10], ['passive-antibody', 10], ['infection', 2]]));
    expect(o.map((e) => e.kind)).toEqual(['infection', 'passive-antibody', 'primary-dose', 'booster']);
    const many = ev(Array.from({ length: 12 }, (_, i) => ['primary-dose', i * 5] as [EventKind, number]));
    expect(orderEvents(many).length).toBe(MAX_EVENTS);
    expect(simulate(many, 'inactivated').outcomes.length).toBe(MAX_EVENTS);
  });

  it('classifies levels against the illustrative band', () => {
    expect(protectionZone(0)).toBe('below');
    expect(protectionZone(PROTECTIVE_LOW)).toBe('within');
    expect(protectionZone(PROTECTIVE_HIGH - 0.01)).toBe('within');
    expect(protectionZone(PROTECTIVE_HIGH)).toBe('above');
  });

  it('antibody shrinks an infection; passive antibody blunts only a live vaccine', () => {
    expect(infectionFraction(0)).toBe(1);
    expect(infectionFraction(PROTECTIVE_HIGH)).toBeCloseTo(1 - INFECTION_NEUTRALISATION, 10);
    expect(infectionFraction(99)).toBeCloseTo(1 - INFECTION_NEUTRALISATION, 10);
    expect(infectionFraction(1)).toBeGreaterThan(infectionFraction(2));
    expect(eventEffect('primary-dose', 'live-attenuated', PASSIVE_PEAK, PASSIVE_PEAK)).toBeCloseTo(1 - PASSIVE_INTERFERENCE, 10);
    expect(eventEffect('booster', 'inactivated', PASSIVE_PEAK, PASSIVE_PEAK)).toBe(1);
    expect(eventEffect('primary-dose', 'live-attenuated', 5, 0)).toBe(1); // the person's own antibody is not counted as interference
    expect(eventEffect('passive-antibody', 'mrna', 0, 0)).toBe(0);
  });
});

describe('antibody and vaccine lab: the response model', () => {
  it('with no events nothing happens', () => {
    const sim = simulate([], 'mrna');
    expect(sim.t.length).toBe(Math.round(T_MAX / DT) + 1);
    expect(sim.t[sim.t.length - 1]).toBe(T_MAX);
    for (const s of [sim.igm, sim.iggOwn, sim.passive, sim.memory, sim.antigen]) expect(peakOf(s)).toBe(0);
    expect(describeAt(sim, 50)).toMatch(/Nothing has happened yet/);
  });

  it('is deterministic and never produces negative or non-finite values', () => {
    for (const p of PRESETS) for (const v of TYPES) {
      const a = simulate(ev(p.events.map((e) => [e.kind, e.time] as [EventKind, number])), v);
      const b = simulate(ev(p.events.map((e) => [e.kind, e.time] as [EventKind, number])), v);
      expect(a.iggTotal).toEqual(b.iggTotal);
      for (const s of [a.igm, a.iggOwn, a.passive, a.iggTotal, a.memory, a.antigen]) {
        expect(s.every((x) => isFinite(x) && x >= 0), `${p.id} ${v}`).toBe(true);
      }
      expect(peakOf(a.memory)).toBeLessThanOrEqual(1);
    }
  });

  it('primary response: nothing before the dose, IgM peaks before IgG, and memory is laid down', () => {
    for (const v of TYPES) {
      const sim = simulate(ev([['primary-dose', 10]]), v);
      expect(readingAt(sim, 10).iggTotal, v).toBe(0);
      expect(readingAt(sim, 10).igm, v).toBe(0);
      expect(argmax(sim.igm), v).toBeLessThan(argmax(sim.iggOwn));
      expect(peakOf(sim.igm), v).toBeGreaterThan(0.2);
      expect(readingAt(sim, T_MAX).memory, v).toBeGreaterThan(0.15);
      // IgM is gone long before the end; memory is not
      expect(readingAt(sim, T_MAX).igm, v).toBeLessThan(0.01);
    }
  });

  it('boosting: the second response is larger and faster than the first, from the same dose', () => {
    for (const v of TYPES) {
      const sim = simulate(ev([['primary-dose', 5], ['booster', 40]]), v);
      const first = sim.outcomes[0], second = sim.outcomes[1];
      expect(second.memoryBefore, v).toBeGreaterThan(first.memoryBefore);
      expect(second.peakIgg, v).toBeGreaterThan(first.peakIgg * 1.5);
      expect(second.timeToPeak, v).toBeLessThan(first.timeToPeak);
      // IgM does not grow the same way: the boost is an IgG phenomenon
      const igmFirst = peakOf(sim.igm.slice(0, indexAt(40))), igmSecond = peakOf(sim.igm.slice(indexAt(40)));
      expect(igmSecond / igmFirst, v).toBeLessThan(second.peakIgg / first.peakIgg);
    }
  });

  it('a "booster" with no memory behaves exactly like a primary dose (the label does nothing in the model)', () => {
    const a = simulate(ev([['booster', 12]]), 'toxoid'), b = simulate(ev([['primary-dose', 12]]), 'toxoid');
    expect(a.iggOwn).toEqual(b.iggOwn);
    expect(a.memory).toEqual(b.memory);
  });

  it('waning: antibody falls after its peak while memory hardly moves', () => {
    const sim = simulate(ev([['primary-dose', 5], ['booster', 25]]), 'inactivated');
    const peak = sim.outcomes[1].peakIgg;
    const end = readingAt(sim, T_MAX);
    expect(end.iggOwn).toBeLessThan(peak * 0.5);
    expect(end.iggOwn).toBeGreaterThan(0); // the long-lived plasma cell tail
    const memAfterBoost = readingAt(sim, 45).memory;
    expect(end.memory).toBeGreaterThan(memAfterBoost * 0.85);
  });

  it('one inactivated dose stays below the band; repeated doses lift it into the band', () => {
    const one = simulate(ev([['primary-dose', 5]]), 'inactivated');
    expect(peakOf(one.iggTotal)).toBeLessThan(PROTECTIVE_LOW);
    expect(timeProtected(one)).toBe(0);
    const three = simulate(ev([['primary-dose', 5], ['primary-dose', 20], ['booster', 60]]), 'inactivated');
    expect(peakOf(three.iggTotal)).toBeGreaterThan(PROTECTIVE_LOW);
    expect(timeProtected(three)).toBeGreaterThan(5);
  });

  it('a single live dose gives more antibody, memory and lasting antibody than a single inactivated dose', () => {
    const live = simulate(ev([['primary-dose', 5]]), 'live-attenuated'), killed = simulate(ev([['primary-dose', 5]]), 'inactivated');
    expect(peakOf(live.iggOwn)).toBeGreaterThan(peakOf(killed.iggOwn) * 2);
    expect(readingAt(live, T_MAX).memory).toBeGreaterThan(readingAt(killed, T_MAX).memory);
    expect(readingAt(live, T_MAX).iggOwn).toBeGreaterThan(readingAt(killed, T_MAX).iggOwn);
  });

  it('passive antibody: immediate, halves each half-life, no IgM, no memory, no own IgG', () => {
    const sim = simulate(ev([['passive-antibody', 10]]), 'mrna');
    expect(readingAt(sim, 10 - DT).passive).toBe(0);
    expect(readingAt(sim, 10).passive).toBeCloseTo(PASSIVE_PEAK, 10);
    const ratio = readingAt(sim, 10 + PASSIVE_HALF_LIFE).passive / readingAt(sim, 10).passive;
    expect(ratio).toBeGreaterThan(0.45);
    expect(ratio).toBeLessThan(0.55);
    expect(peakOf(sim.igm)).toBe(0);
    expect(peakOf(sim.iggOwn)).toBe(0);
    expect(peakOf(sim.memory)).toBe(0);
    expect(readingAt(sim, T_MAX).iggTotal).toBeLessThan(0.001);
    expect(readingAt(sim, 10).zone).toBe('above');
    expect(describeAt(sim, 12)).toMatch(/passive/);
    expect(describeAt(sim, 12)).toMatch(/no memory/);
    expect(sim.outcomes[0].note).toMatch(/Passive immunity/);
  });

  it('IgG outlasts IgM (the half-life ratio is the realistic part of the constants)', () => {
    expect(IGG_HALF_LIFE / IGM_HALF_LIFE).toBeGreaterThan(3);
    expect(PASSIVE_HALF_LIFE).toBe(IGG_HALF_LIFE);
  });

  it('infection burden: largest with no immunity, smaller after vaccination, after earlier infection and under passive antibody', () => {
    const naive = simulate(ev([['infection', 60]]), 'mrna').outcomes[0];
    const vaccinated = simulate(ev([['primary-dose', 5], ['primary-dose', 20], ['infection', 60]]), 'mrna').outcomes[2];
    const reinfected = simulate(ev([['infection', 5], ['infection', 60]]), 'mrna').outcomes[1];
    const covered = simulate(ev([['passive-antibody', 59.75], ['infection', 60]]), 'mrna').outcomes[1];
    const rescued = simulate(ev([['infection', 60], ['passive-antibody', 61]]), 'mrna').outcomes[0];
    expect(naive.effect).toBeLessThan(1); // the person's own response ends it
    expect(naive.effect).toBeGreaterThan(0.3);
    for (const o of [vaccinated, reinfected, covered, rescued]) expect(o.effect).toBeLessThan(naive.effect);
    expect(naive.zoneBefore).toBe('below');
    expect(covered.zoneBefore).toBe('above');
    expect(naive.note).toMatch(/primary response/);
    expect(reinfected.note).toMatch(/memory/i);
  });

  it('a natural infection also leaves memory, and its IgG response is immediate in a vaccinated host', () => {
    const naive = simulate(ev([['infection', 60]]), 'inactivated');
    const primed = simulate(ev([['primary-dose', 5], ['primary-dose', 20], ['infection', 60]]), 'inactivated');
    expect(readingAt(naive, T_MAX).memory).toBeGreaterThan(0.3);
    expect(readingAt(primed, 64).iggOwn).toBeGreaterThan(readingAt(naive, 64).iggOwn * 2);
  });

  it('passive antibody blunts a live dose but not a non-living one', () => {
    const alone = simulate(ev([['primary-dose', 10]]), 'live-attenuated');
    const blunted = simulate(ev([['passive-antibody', 10], ['primary-dose', 10]]), 'live-attenuated');
    expect(blunted.outcomes[1].effect).toBeCloseTo(1 - PASSIVE_INTERFERENCE, 5);
    expect(peakOf(blunted.iggOwn)).toBeLessThan(peakOf(alone.iggOwn) * 0.5);
    expect(readingAt(blunted, T_MAX).memory).toBeLessThan(readingAt(alone, T_MAX).memory);
    expect(blunted.outcomes[1].note).toMatch(/neutralised part/);
    const a = simulate(ev([['primary-dose', 10]]), 'toxoid'), b = simulate(ev([['passive-antibody', 10], ['primary-dose', 10]]), 'toxoid');
    expect(b.iggOwn).toEqual(a.iggOwn);
    expect(b.outcomes[1].effect).toBe(1);
  });

  it('captions follow the curves', () => {
    const sim = simulate(ev([['primary-dose', 5], ['booster', 40]]), 'inactivated');
    expect(describeAt(sim, 2)).toMatch(/Nothing has happened yet/);
    expect(describeAt(sim, 8)).toMatch(/IgM leads/);
    expect(describeAt(sim, 44)).toMatch(/rising/);
    expect(describeAt(sim, 95)).toMatch(/memory cells remain/);
    for (let t = 0; t <= T_MAX; t += 5) expect(describeAt(sim, t).length).toBeGreaterThan(30);
  });
});

describe('antibody and vaccine lab: herd protection', () => {
  it('threshold and effective R follow the textbook formulas', () => {
    expect(herdThreshold(4)).toBeCloseTo(0.75, 10);
    expect(herdThreshold(2)).toBeCloseTo(0.5, 10);
    expect(herdThreshold(1)).toBe(0);
    expect(herdThreshold(12)).toBeGreaterThan(herdThreshold(4));
    expect(effectiveR(4, 0)).toBe(4);
    expect(effectiveR(4, 0.75)).toBeCloseTo(1, 10);
    expect(effectiveR(4, 1)).toBe(0);
  });

  it('critical coverage rises with contagiousness and falls with effectiveness, and can be out of reach', () => {
    expect(criticalCoverage(2, 1, 1)).toBeCloseTo(0.5, 10);
    expect(criticalCoverage(2, 0.8, 1)).toBeCloseTo(0.625, 10);
    expect(criticalCoverage(4, 1, 1)).toBeCloseTo(0.75, 10);
    expect(criticalCoverage(12, 0.8, 1)).toBeNull();
    expect(criticalCoverage(4, 0, 1)).toBeNull();
    // with some people unable to be vaccinated, the rest must be covered more
    expect(criticalCoverage(4, 1) as number).toBeGreaterThan(0.75);
    expect(immuneFraction(1, 1)).toBeCloseTo((GRID_SIZE - CANNOT_VACCINATE) / GRID_SIZE, 10);
  });

  it('the outbreak size is zero at or below R = 1 and grows with R', () => {
    expect(attackRateAmongSusceptible(4, 0.25)).toBe(0);
    expect(attackRateAmongSusceptible(4, 0.2)).toBe(0);
    const a = attackRateAmongSusceptible(2, 1), b = attackRateAmongSusceptible(4, 1);
    expect(a).toBeGreaterThan(0.7);
    expect(a).toBeLessThan(0.9); // the final-size relation gives about 0.80 for R0 = 2
    expect(b).toBeGreaterThan(a);
    expect(a).toBeCloseTo(1 - Math.exp(-2 * a), 6);
  });

  it('the grid always holds 100 people, the right groups, and only non-immune people are infected', () => {
    for (const c of [0, 0.3, 0.6, 0.9, 1]) for (const e of [0.5, 0.9, 1]) for (const r of [2, 4, 12]) {
      const g = herdGrid(c, e, r);
      expect(g.people.length).toBe(GRID_SIZE);
      expect(g.counts['cannot-vaccinate']).toBe(CANNOT_VACCINATE);
      const vaccinated = g.counts.immune + g.counts['vaccinated-not-protected'];
      expect(vaccinated).toBe(Math.round(c * (GRID_SIZE - CANNOT_VACCINATE)));
      expect(g.counts.immune).toBe(Math.round(vaccinated * e));
      expect(g.counts.immune + g.counts['vaccinated-not-protected'] + g.counts.unvaccinated + g.counts['cannot-vaccinate']).toBe(GRID_SIZE);
      expect(g.people.filter((p) => p.infected && p.state === 'immune').length).toBe(0);
      expect(g.people.filter((p) => p.infected).length).toBe(g.infected);
      expect(g.herdProtection).toBe(g.effectiveR < 1);
      if (g.herdProtection) { expect(g.infected).toBe(0); expect(g.summary).toMatch(/dies out/); } else expect(g.summary).toMatch(/spreads/);
    }
  });

  it('raising coverage protects the people who cannot be vaccinated, and nobody swaps places', () => {
    const low = herdGrid(0.3, 0.95, 4), high = herdGrid(0.95, 0.95, 4);
    expect(low.herdProtection).toBe(false);
    expect(low.infectedCannotVaccinate).toBeGreaterThan(0);
    expect(high.herdProtection).toBe(true);
    expect(high.infectedCannotVaccinate).toBe(0);
    // the same people cannot be vaccinated at every coverage, and vaccinated people stay vaccinated as coverage rises
    const cannot = (g: typeof low) => g.people.filter((p) => p.state === 'cannot-vaccinate').map((p) => p.index);
    expect(cannot(low)).toEqual(cannot(high));
    const vaccinated = (g: typeof low) => g.people.filter((p) => p.state === 'immune' || p.state === 'vaccinated-not-protected').map((p) => p.index);
    const hi = vaccinated(high);
    for (const i of vaccinated(low)) expect(hi.indexOf(i)).toBeGreaterThanOrEqual(0);
    // a very contagious infection with an imperfect vaccine cannot be stopped by coverage alone
    expect(herdGrid(1, 0.8, 12).herdProtection).toBe(false);
    expect(herdGrid(1, 0.8, 12).criticalCoverage).toBeNull();
  });

  it('the fixed shuffle is a permutation and is repeatable', () => {
    const a = fixedOrder(GRID_SIZE, 7), b = fixedOrder(GRID_SIZE, 7);
    expect(a).toEqual(b);
    expect(a.slice().sort((x, y) => x - y)).toEqual(Array.from({ length: GRID_SIZE }, (_, i) => i));
    expect(fixedOrder(GRID_SIZE, 8)).not.toEqual(a);
  });
});

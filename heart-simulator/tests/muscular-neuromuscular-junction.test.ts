import { describe, expect, it } from 'vitest';
import {
  SAFETY_FACTOR, DECREMENT_SIGNIFICANT_PERCENT, INCREMENT_SIGNIFICANT_PERCENT, TOF_FADE_RATIO, DETECTION_THRESHOLD,
  DRAWN_VESICLES, DRAWN_RECEPTORS, DRAWN_ENZYMES,
  NORMAL_JUNCTION, SEVERITIES, PROTOCOLS, PROTOCOL_ORDER, CONDITIONS, CONDITION_BY_ID, CONDITION_ORDER,
  buildState, simulateTrain, runProtocol, firingFraction, blockedFraction,
  decrementPercent, changePercent, tofCount, tofRatio, summarise, synapseView,
  type ConditionId, type Pattern,
} from '@/systems/muscular/lib/neuromuscularJunction';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const only = (id: ConditionId, sev: Parameters<typeof buildState>[1] = 'moderate') => summarise(buildState([id], sev));

describe('firing and block helpers', () => {
  it('firingFraction is a smooth step through 0.5 at threshold', () => {
    expect(firingFraction(1)).toBeCloseTo(0.5, 6);
    expect(firingFraction(4)).toBeGreaterThan(0.99);
    expect(firingFraction(0)).toBeLessThan(0.01);
    expect(firingFraction(2)).toBeGreaterThan(firingFraction(1.5));
  });
  it('blockedFraction rises from 0 to 1 and is clamped', () => {
    expect(blockedFraction(0)).toBe(0);
    expect(blockedFraction(-5)).toBe(0);
    expect(blockedFraction(10)).toBe(1);
    expect(blockedFraction(1)).toBeGreaterThan(0);
    expect(blockedFraction(1.2)).toBeGreaterThan(blockedFraction(0.8));
  });
});

describe('the normal junction', () => {
  it('gives a full, steady response to every protocol (margin of safety)', () => {
    for (const id of PROTOCOL_ORDER) {
      const r = runProtocol(NORMAL_JUNCTION, id).responses;
      for (const v of r) expect(v).toBeGreaterThan(0.99);
    }
  });
  it('has a healthy first end-plate potential near the safety factor', () => {
    const epp = simulateTrain(NORMAL_JUNCTION, 3, 1).endplatePotentials[0];
    expect(epp).toBeCloseTo(SAFETY_FACTOR, 6);
  });
  it('is classified as normal with no fade and no decrement', () => {
    const s = summarise(NORMAL_JUNCTION);
    expect(s.pattern).toBe<Pattern>('normal');
    expect(s.tof.fade).toBe(false);
    expect(s.slow.decrementPercent).toBeLessThan(DECREMENT_SIGNIFICANT_PERCENT);
  });
});

describe('determinism and shape', () => {
  it('is deterministic: same inputs, same train', () => {
    const st = buildState(['myasthenia-gravis'], 'moderate');
    expect(simulateTrain(st, 3, 10).responses).toEqual(simulateTrain(st, 3, 10).responses);
  });
  it('every response stays within 0..1', () => {
    for (const c of CONDITION_ORDER) for (const sev of SEVERITIES) for (const id of PROTOCOL_ORDER) {
      for (const v of runProtocol(buildState([c], sev), id).responses) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
  it('produces the right number of stimuli per protocol', () => {
    expect(runProtocol(NORMAL_JUNCTION, 'slow').responses).toHaveLength(PROTOCOLS.slow.count);
    expect(runProtocol(NORMAL_JUNCTION, 'tof').responses).toHaveLength(4);
    expect(runProtocol(NORMAL_JUNCTION, 'fast').responses).toHaveLength(PROTOCOLS.fast.count);
  });
});

describe('measurements', () => {
  it('decrementPercent is positive when responses fall, null when the first is absent', () => {
    expect(decrementPercent([1, 0.9, 0.8, 0.7])).toBeCloseTo(30, 6);
    expect(decrementPercent([1, 1, 1, 1])).toBeCloseTo(0, 6);
    expect(decrementPercent([0.01, 0.01, 0.01, 0.01])).toBeNull();
  });
  it('changePercent is positive for an increment', () => {
    expect(changePercent([0.4, 1])).toBeCloseTo(150, 6);
    expect(changePercent([0.01, 1])).toBeNull();
  });
  it('tofCount and tofRatio reflect dropped twitches', () => {
    expect(tofCount([1, 0.8, 0.6, 0.4])).toBe(4);
    expect(tofCount([0.5, 0.3, 0.01, 0.01])).toBe(2);
    expect(tofRatio([1, 0.8, 0.6, 0.5])).toBeCloseTo(0.5, 6);
    expect(tofRatio([0.5, 0.3, 0.01, 0.01])).toBeNull();
  });
});

describe('disease patterns', () => {
  it('myasthenia gravis: a decrement that worsens with severity', () => {
    const mild = only('myasthenia-gravis', 'mild');
    const marked = only('myasthenia-gravis', 'marked');
    expect(mild.pattern).toBe<Pattern>('decrement');
    expect(marked.slow.decrementPercent!).toBeGreaterThan(mild.slow.decrementPercent!);
    expect(marked.slow.decrementPercent!).toBeGreaterThan(DECREMENT_SIGNIFICANT_PERCENT);
  });
  it('an acetylcholinesterase inhibitor shrinks the myasthenic decrement', () => {
    const mg = summarise(buildState(['myasthenia-gravis'], 'marked'));
    const treated = summarise(buildState(['myasthenia-gravis', 'ache-inhibitor'], 'marked'));
    expect(treated.slow.decrementPercent!).toBeLessThan(mg.slow.decrementPercent!);
  });
  it('Lambert-Eaton: small at rest, large increment with fast stimulation', () => {
    const s = only('lambert-eaton', 'moderate');
    expect(s.pattern).toBe<Pattern>('increment');
    expect(s.fast.first).toBeLessThan(0.5);
    expect(s.fast.changePercent!).toBeGreaterThan(INCREMENT_SIGNIFICANT_PERCENT);
  });
  it('botulism at the marked setting gives no response', () => {
    const s = only('botulism', 'marked');
    expect(s.pattern).toBe<Pattern>('no-response');
    expect(s.tof.count).toBe(0);
  });
  it('organophosphate: fast-stimulation response collapses as acetylcholine accumulates', () => {
    const s = only('organophosphate', 'moderate');
    expect(s.fast.last).toBeLessThan(s.fast.first);
    expect(s.fastDecrement).toBe(true);
  });
  it('non-depolarising block shows fade on the train-of-four', () => {
    const s = only('non-depolarising-block', 'mild');
    expect(s.pattern).toBe<Pattern>('decrement');
    expect(s.tof.fade).toBe(true);
    expect(s.tof.ratio!).toBeLessThan(TOF_FADE_RATIO);
  });
  it('depolarising block is a steady reduction with no fade, unhelped by an inhibitor', () => {
    const s = only('depolarising-block', 'moderate');
    expect(s.pattern).toBe<Pattern>('uniform-reduction');
    expect(s.tof.fade).toBe(false);
    const treated = only('depolarising-block', 'moderate');
    const withInh = summarise(buildState(['depolarising-block', 'ache-inhibitor'], 'moderate'));
    expect(withInh.slow.first).toBeLessThanOrEqual(treated.slow.first + 0.01);
  });
});

describe('the synapse drawing stays consistent with the model', () => {
  it('normal: everything drawn and working', () => {
    const v = synapseView(NORMAL_JUNCTION);
    expect(v.vesiclesReleasing).toBe(DRAWN_VESICLES);
    expect(v.receptorsOpen).toBe(DRAWN_RECEPTORS);
    expect(v.enzymesActive).toBe(DRAWN_ENZYMES);
    expect(v.receptorsOpen + v.receptorsBlocked + v.receptorsMissing).toBe(DRAWN_RECEPTORS);
  });
  it('myasthenia removes receptors; the counts still add up', () => {
    const v = synapseView(buildState(['myasthenia-gravis'], 'marked'));
    expect(v.receptorsMissing).toBeGreaterThan(0);
    expect(v.receptorsOpen + v.receptorsBlocked + v.receptorsMissing).toBe(DRAWN_RECEPTORS);
    expect(v.description.length).toBeGreaterThan(40);
  });
  it('a non-depolarising blocker occupies receptors; organophosphate disables enzymes', () => {
    expect(synapseView(buildState(['non-depolarising-block'], 'moderate')).receptorsBlocked).toBeGreaterThan(0);
    expect(synapseView(buildState(['organophosphate'], 'moderate')).enzymesActive).toBeLessThan(DRAWN_ENZYMES);
  });
});

describe('content integrity', () => {
  it('one info entry per condition id, each with a known canonical link', () => {
    expect(CONDITIONS).toHaveLength(CONDITION_ORDER.length);
    for (const c of CONDITIONS) {
      expect(CONDITION_BY_ID[c.id]).toBe(c);
      expect(knownId(c.linkId), c.linkId).toBe(true);
      expect(c.bedside.length).toBeGreaterThan(1);
    }
  });
  it('every inline link and see-also id is known and markup is well formed', () => {
    for (const c of CONDITIONS) {
      for (const text of [c.mechanism, c.onStimulation, ...c.bedside]) {
        expect(markupErrors(text), text).toEqual([]);
        for (const r of refsIn(text)) expect(knownId(r.targetId), r.targetId).toBe(true);
      }
      for (const id of c.seeAlso) expect(knownId(id), id).toBe(true);
    }
  });
  it('every cited source exists in the register', () => {
    for (const c of CONDITIONS) for (const s of c.sources) expect(SOURCE_BY_ID[s], s).toBeTruthy();
  });
});

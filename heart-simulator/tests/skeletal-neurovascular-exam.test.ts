import { describe, expect, it } from 'vitest';
import {
  ACTION_INFO, ACTION_ORDER, CASE_BY_ID, CATEGORY_ORDER, CHECK_BY_ID, MAX_POINTS, NV_CASES, NV_CHECKS, POINTS_ACTION,
  POINTS_ACTION_REASONABLE, POINTS_CHECKS, POINTS_STATUS, POINTS_STATUS_OVER_BY_ONE, STATUS_INFO, STATUS_ORDER, STORAGE_KEY,
  abnormalChecks, casePercent, changesSince, checksFor, classifyFlags, classifyPhase, findingFor, gradeAction, parseProgress,
  recordBest, scoreAttempt, type ActionId, type NvCase,
} from '@/systems/skeletal/lib/neurovascularExam';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const allIds = (c: NvCase) => checksFor(c.limb).map((k) => k.id);
const compartment = CASE_BY_ID['tibia-compartment-syndrome'];
const wrist = CASE_BY_ID['wrist-cast-swelling'];
const elbow = CASE_BY_ID['elbow-dislocation-pulseless'];

/** every linked-text string in the lib */
function linkedTexts(): string[] {
  const out: string[] = [];
  NV_CHECKS.forEach((k) => out.push(k.tests));
  NV_CASES.forEach((c) => {
    out.push(c.vignette);
    c.phases.forEach((p) => {
      out.push(p.why, p.actionWhy);
      p.teaching.forEach((t) => out.push(t));
      Object.keys(p.findings).forEach((id) => { const pt = p.findings[id].pointsTo; if (pt) out.push(pt); });
    });
  });
  return out;
}

describe('neurovascular checks', () => {
  it('have unique ids prefixed with their limb, and every field filled', () => {
    const ids = NV_CHECKS.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    NV_CHECKS.forEach((k) => {
      expect(k.id.indexOf(`${k.limb}.`), k.id).toBe(0);
      expect(k.label.length, k.id).toBeGreaterThan(3);
      expect(k.how.length, k.id).toBeGreaterThan(20);
      expect(k.tests.length, k.id).toBeGreaterThan(20);
      expect(k.normal.length, k.id).toBeGreaterThan(5);
    });
  });
  it('cover every element of the exam on both limbs', () => {
    (['arm', 'leg'] as const).forEach((limb) => {
      const list = checksFor(limb);
      CATEGORY_ORDER.forEach((cat) => expect(list.some((k) => k.category === cat), `${limb} ${cat}`).toBe(true));
      // at least two named pulses, three nerve territories and two movements
      expect(list.filter((k) => k.category === 'pulse').length, limb).toBeGreaterThanOrEqual(2);
      expect(list.filter((k) => k.category === 'sensation').length, limb).toBeGreaterThanOrEqual(3);
      expect(list.filter((k) => k.category === 'movement').length, limb).toBeGreaterThanOrEqual(2);
      // a passive stretch test, the compartment sign
      expect(list.some((k) => k.id === `${limb}.passive-stretch`), limb).toBe(true);
    });
  });
  it('checksFor returns one limb only, grouped in category order', () => {
    const order = checksFor('leg').map((k) => CATEGORY_ORDER.indexOf(k.category));
    expect(order).toEqual(order.slice().sort((a, b) => a - b));
    expect(checksFor('arm').every((k) => k.limb === 'arm')).toBe(true);
    expect(checksFor('arm').length + checksFor('leg').length).toBe(NV_CHECKS.length);
  });
});

describe('case scripts', () => {
  it('there are arm and leg cases, each with at least two time points and unique ids', () => {
    expect(NV_CASES.length).toBeGreaterThanOrEqual(5);
    expect(new Set(NV_CASES.map((c) => c.id)).size).toBe(NV_CASES.length);
    expect(NV_CASES.some((c) => c.limb === 'arm') && NV_CASES.some((c) => c.limb === 'leg')).toBe(true);
    NV_CASES.forEach((c) => {
      expect(c.phases.length, c.id).toBeGreaterThanOrEqual(2);
      expect(new Set(c.phases.map((p) => p.id)).size, c.id).toBe(c.phases.length);
    });
  });
  it('every scripted finding belongs to a check of the same limb and explains what an abnormal finding points to', () => {
    NV_CASES.forEach((c) => c.phases.forEach((p) => Object.keys(p.findings).forEach((id) => {
      const where = `${c.id}/${p.id}/${id}`;
      expect(CHECK_BY_ID[id], where).toBeTruthy();
      expect(CHECK_BY_ID[id].limb, where).toBe(c.limb);
      const f = p.findings[id];
      expect(f.text.length, where).toBeGreaterThan(5);
      if (f.flag !== 'ok') expect((f.pointsTo || '').length, where).toBeGreaterThan(15);
    })));
  });
  it('the scripted status of every time point equals what the flags classify to', () => {
    NV_CASES.forEach((c) => c.phases.forEach((p, i) => expect(classifyPhase(c, i), `${c.id}/${p.id}`).toBe(p.status)));
  });
  it('all three statuses and all four next steps are the right answer somewhere', () => {
    const phases = NV_CASES.reduce((all, c) => all.concat(c.phases), [] as NvCase['phases']);
    STATUS_ORDER.forEach((s) => expect(phases.some((p) => p.status === s), s).toBe(true));
    ACTION_ORDER.forEach((a) => expect(phases.some((p) => p.bestAction === a), a).toBe(true));
  });
  it('next steps are coherent: a threatened limb is escalated, nothing is loosened when nothing is on the limb', () => {
    NV_CASES.forEach((c) => c.phases.forEach((p) => {
      const where = `${c.id}/${p.id}`;
      if (p.status === 'threatened') expect(p.bestAction, where).toBe('urgent-senior-review');
      if (p.status === 'intact') expect(p.bestAction === 'record-and-recheck' || p.bestAction === 'recheck-after-splinting', where).toBe(true);
      const offered = [p.bestAction].concat(p.acceptable);
      if (p.dressing === null) expect(offered.indexOf('loosen-dressing'), where).toBe(-1);
      if (p.bestAction === 'recheck-after-splinting') expect(p.dressing, where).toBeNull();
      expect(p.acceptable.indexOf(p.bestAction), where).toBe(-1);
      expect(p.why.length, where).toBeGreaterThan(40);
      expect(p.actionWhy.length, where).toBeGreaterThan(40);
      expect(p.teaching.length, where).toBeGreaterThan(0);
    }));
  });
  it('linked text is well formed and every link target is a known id', () => {
    linkedTexts().forEach((t) => {
      expect(markupErrors(t), t).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in "${t.slice(0, 60)}"`).toBe(true));
    });
  });
  it('no scripted text contains a drug dose', () => {
    const texts = linkedTexts();
    NV_CASES.forEach((c) => c.phases.forEach((p) => { texts.push(p.context); Object.keys(p.findings).forEach((id) => texts.push(p.findings[id].text)); }));
    texts.forEach((t) => expect(/\d\s?(mg|mcg|micrograms?|ml|mL|units?)\b/.test(t), t).toBe(false));
  });
});

describe('compartment syndrome teaching case', () => {
  it('is threatened by pain and passive stretch while every pulse and the refill stay normal', () => {
    [1, 2].forEach((i) => {
      expect(compartment.phases[i].status).toBe('threatened');
      expect(findingFor(compartment, i, 'leg.pain').flag).toBe('hard');
      expect(findingFor(compartment, i, 'leg.passive-stretch').flag).toBe('hard');
      checksFor('leg').filter((k) => k.category === 'pulse' || k.id === 'leg.crt').forEach((k) => expect(findingFor(compartment, i, k.id).flag, k.id).toBe('ok'));
    });
  });
  it('explains why pulses persist and progresses after the dressing is released', () => {
    expect(compartment.phases[1].teaching.join(' ')).toMatch(/pulse/i);
    const worse = changesSince(compartment, 2).filter((ch) => ch.direction === 'worse').map((ch) => ch.checkId);
    expect(worse).toContain('leg.sens.deep-peroneal');
    expect(worse).toContain('leg.move.peroneal');
  });
  it('loosening alone earns part marks, routine re-checks are unsafe', () => {
    expect(gradeAction(compartment.phases[1], 'urgent-senior-review')).toBe('best');
    expect(gradeAction(compartment.phases[1], 'loosen-dressing')).toBe('reasonable');
    expect(gradeAction(compartment.phases[1], 'record-and-recheck')).toBe('unsafe');
    expect(gradeAction(compartment.phases[2], 'loosen-dressing')).toBe('unsafe');
  });
});

describe('findings and changes over time', () => {
  it('a check with no scripted entry shows its normal finding', () => {
    expect(findingFor(wrist, 0, 'arm.pulse.radial')).toEqual({ text: CHECK_BY_ID['arm.pulse.radial'].normal, flag: 'ok' });
    expect(abnormalChecks(wrist, 0)).toEqual([]);
  });
  it('lists the abnormal checks of a time point in check order', () => {
    expect(abnormalChecks(wrist, 1)).toEqual(['arm.pain', 'arm.crt', 'arm.color-temp', 'arm.sens.median']);
  });
  it('the first time point has no changes; later ones report direction', () => {
    expect(changesSince(wrist, 0)).toEqual([]);
    expect(changesSince(wrist, 99)).toEqual([]);
    const afterCast = changesSince(wrist, 1);
    expect(afterCast.filter((ch) => ch.direction === 'worse').map((ch) => ch.checkId)).toEqual(['arm.pain', 'arm.crt', 'arm.color-temp', 'arm.sens.median']);
    // a pulse hidden by the cast is a change, but neither better nor worse
    expect(afterCast.filter((ch) => ch.checkId === 'arm.pulse.radial')[0].direction).toBe('changed');
    const afterSplit = changesSince(wrist, 2);
    expect(afterSplit.filter((ch) => ch.direction === 'better').length).toBe(4);
    expect(afterSplit.every((ch) => ch.direction !== 'worse')).toBe(true);
  });
  it('perfusion returns after the elbow is reduced', () => {
    const better = changesSince(elbow, 1).filter((ch) => ch.direction === 'better').map((ch) => ch.checkId);
    ['arm.pulse.radial', 'arm.pulse.ulnar', 'arm.crt', 'arm.color-temp'].forEach((id) => expect(better).toContain(id));
  });
});

describe('classification', () => {
  it('any hard finding is threatened, else any soft finding is at risk, else intact', () => {
    expect(classifyFlags([])).toBe('intact');
    expect(classifyFlags(['ok', 'ok'])).toBe('intact');
    expect(classifyFlags(['ok', 'soft'])).toBe('at-risk');
    expect(classifyFlags(['soft', 'hard', 'ok'])).toBe('threatened');
  });
});

describe('grading the next step', () => {
  it('loosening is not possible when nothing is on the limb', () => {
    expect(gradeAction(wrist.phases[0], 'loosen-dressing')).toBe('not-applicable');
  });
  it('over-escalating an intact limb is not best, but never unsafe', () => {
    expect(gradeAction(wrist.phases[0], 'urgent-senior-review')).toBe('not-best');
    expect(gradeAction(wrist.phases[2], 'urgent-senior-review')).toBe('not-best');
  });
  it('leaving a tight cast on with routine re-checks is unsafe; escalating instead is reasonable', () => {
    expect(gradeAction(wrist.phases[1], 'record-and-recheck')).toBe('unsafe');
    expect(gradeAction(wrist.phases[1], 'urgent-senior-review')).toBe('reasonable');
    expect(gradeAction(wrist.phases[1], 'loosen-dressing')).toBe('best');
  });
  it('every grade for every step at every time point is defined, with exactly one best', () => {
    NV_CASES.forEach((c) => c.phases.forEach((p) => {
      const grades = ACTION_ORDER.map((a: ActionId) => gradeAction(p, a));
      expect(grades.filter((g) => g === 'best').length, `${c.id}/${p.id}`).toBe(1);
    }));
  });
});

describe('scoring', () => {
  it('the three parts add up to 100', () => {
    expect(POINTS_CHECKS + POINTS_STATUS + POINTS_ACTION).toBe(MAX_POINTS);
    expect(MAX_POINTS).toBe(100);
    expect(POINTS_STATUS_OVER_BY_ONE).toBeLessThan(POINTS_STATUS);
    expect(POINTS_ACTION_REASONABLE).toBeLessThan(POINTS_ACTION);
  });
  it('a complete check with the right judgment and step scores full marks at every time point', () => {
    NV_CASES.forEach((c) => c.phases.forEach((p, i) => {
      const r = scoreAttempt(c, i, allIds(c), p.status, p.bestAction);
      expect(r.points, `${c.id}/${p.id}`).toBe(MAX_POINTS);
      expect(r.missedAbnormal).toEqual([]);
      expect(r.missedCategories).toEqual([]);
      expect(r.statusError).toBeNull();
    }));
  });
  it('checking nothing loses the check marks and lists what was missed', () => {
    const r = scoreAttempt(wrist, 1, [], 'at-risk', 'loosen-dressing');
    expect(r.checkPoints).toBe(0);
    expect(r.points).toBe(POINTS_STATUS + POINTS_ACTION);
    expect(r.missedAbnormal).toEqual(abnormalChecks(wrist, 1));
    expect(r.missedCategories).toEqual(CATEGORY_ORDER);
  });
  it('check marks are in proportion, and ids from the other limb or repeats do not count', () => {
    const ids = allIds(wrist);
    const half = ids.slice(0, Math.floor(ids.length / 2));
    const r = scoreAttempt(wrist, 0, half.concat(half, ['leg.pain', 'nonsense']), 'intact', 'recheck-after-splinting');
    expect(r.checked).toBe(half.length);
    expect(r.total).toBe(ids.length);
    expect(r.checkPoints).toBe(Math.round((POINTS_CHECKS * half.length) / ids.length));
  });
  it('calling a threatened limb better than it is earns no judgment marks and is flagged as under-calling', () => {
    const r = scoreAttempt(compartment, 1, allIds(compartment), 'at-risk', 'urgent-senior-review');
    expect(r.statusError).toBe('under');
    expect(r.statusPoints).toBe(0);
    expect(scoreAttempt(compartment, 1, allIds(compartment), 'intact', 'urgent-senior-review').statusPoints).toBe(0);
  });
  it('over-calling by one level earns part marks, by two levels none', () => {
    const one = scoreAttempt(wrist, 1, allIds(wrist), 'threatened', 'loosen-dressing');
    expect(one.statusError).toBe('over');
    expect(one.statusPoints).toBe(POINTS_STATUS_OVER_BY_ONE);
    const two = scoreAttempt(wrist, 0, allIds(wrist), 'threatened', 'recheck-after-splinting');
    expect(two.statusError).toBe('over');
    expect(two.statusPoints).toBe(0);
  });
  it('a reasonable step earns part marks and an unsafe one none', () => {
    expect(scoreAttempt(compartment, 1, [], 'threatened', 'loosen-dressing').actionPoints).toBe(POINTS_ACTION_REASONABLE);
    expect(scoreAttempt(compartment, 1, [], 'threatened', 'record-and-recheck').actionPoints).toBe(0);
  });
  it('casePercent averages the time points', () => {
    expect(casePercent([])).toBe(0);
    const full = scoreAttempt(wrist, 0, allIds(wrist), 'intact', 'recheck-after-splinting');
    const none = scoreAttempt(wrist, 1, [], 'intact', 'record-and-recheck');
    expect(none.points).toBe(0);
    expect(casePercent([full])).toBe(100);
    expect(casePercent([full, none])).toBe(50);
  });
});

describe('practice record', () => {
  it('uses the agreed storage key', () => {
    expect(STORAGE_KEY).toBe('cardiosim.skeletal.neurovascularExam');
  });
  it('parses defensively', () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress('not json')).toEqual({});
    expect(parseProgress('[1,2]')).toEqual({});
    expect(parseProgress('"text"')).toEqual({});
    const raw = JSON.stringify({ 'wrist-cast-swelling': 82.4, 'tibia-compartment-syndrome': 140, 'elbow-dislocation-pulseless': 'x', unknown: 50 });
    expect(parseProgress(raw)).toEqual({ 'wrist-cast-swelling': 82 });
  });
  it('keeps the best percentage and does not mutate', () => {
    const a = recordBest({}, 'wrist-cast-swelling', 60);
    expect(a).toEqual({ 'wrist-cast-swelling': 60 });
    const b = recordBest(a, 'wrist-cast-swelling', 40);
    expect(b).toBe(a);
    const c = recordBest(a, 'wrist-cast-swelling', 90.6);
    expect(c).toEqual({ 'wrist-cast-swelling': 91 });
    expect(a).toEqual({ 'wrist-cast-swelling': 60 });
    expect(recordBest(a, 'unknown-case', 100)).toBe(a);
    expect(recordBest({}, 'wrist-cast-swelling', 250)).toEqual({ 'wrist-cast-swelling': 100 });
  });
});

describe('labels', () => {
  it('every status and step has a label and an explanation', () => {
    STATUS_ORDER.forEach((s) => { expect(STATUS_INFO[s].label).toBeTruthy(); expect(STATUS_INFO[s].meaning.length).toBeGreaterThan(30); });
    ACTION_ORDER.forEach((a) => { expect(ACTION_INFO[a].label).toBeTruthy(); expect(ACTION_INFO[a].detail.length).toBeGreaterThan(30); });
  });
});

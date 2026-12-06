import { describe, expect, it } from 'vitest';
import {
  ACTIONS, ACTION_DETAIL, ACTION_LABEL, ASPIRATION_AFTER_STEPS, BLEED_SCENARIOS, BLOOD_RESTORE_PCT_PER_STEP, COLLAPSE_PCT, COMPENSATED_BELOW_PCT,
  DELAY_ACTIONS, ENDOSCOPY_DELAY_STEPS, GENERAL_TRAPS, HB_EQUILIBRATION_HOURS, HR_MAX_BETA_BLOCKED, LARGE_FROM_PCT, MAX_STEPS, MODEL_LIMITS,
  PRIORITY_ACTIONS, RELATED_PAGES, SCENARIO_BY_ID, SOURCES, SPO2_AFTER_ASPIRATION, SPO2_BASE, STEP_MINUTES, STORAGE_KEY,
  applyAction, classifyLoss, debrief, effectiveLoss, firstHemoglobin, initialState, isOver, measuredHemoglobin, mentalFor, outcomeOf, parseBest,
  presentationTrend, recordBest, runActions, scenarioSeverity, timeline, vitalsFor, vitalsOf,
  type ActionId, type BleedScenario,
} from '@/systems/digestive/lib/giBleed';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const sc = (id: string): BleedScenario => SCENARIO_BY_ID[id];
const NORMAL = { baselineSystolic: 125, betaBlocked: false };
const essentials = (s: BleedScenario): ActionId[] => PRIORITY_ACTIONS.filter((a) => s.needs[a].need === 'essential');
const allText = (s: BleedScenario): string[] =>
  [s.history, s.output, s.sourceWhy, s.severityWhy].concat(s.labs, s.traps, ACTIONS.map((a) => s.needs[a].why));

describe('loss bands and vital signs', () => {
  it('classifies loss at the band edges', () => {
    expect(classifyLoss(0)).toBe('small');
    expect(classifyLoss(COMPENSATED_BELOW_PCT - 0.1)).toBe('small');
    expect(classifyLoss(COMPENSATED_BELOW_PCT)).toBe('moderate');
    expect(classifyLoss(LARGE_FROM_PCT - 0.1)).toBe('moderate');
    expect(classifyLoss(LARGE_FROM_PCT)).toBe('large');
  });
  it('heart rate and breathing rise and systolic pressure never rises as loss grows', () => {
    for (let loss = 1; loss <= 55; loss++) {
      const a = vitalsFor(loss - 1, NORMAL), b = vitalsFor(loss, NORMAL);
      expect(b.heartRate, `HR at ${loss}`).toBeGreaterThanOrEqual(a.heartRate);
      expect(b.respiratoryRate, `RR at ${loss}`).toBeGreaterThanOrEqual(a.respiratoryRate);
      expect(b.systolic, `SBP at ${loss}`).toBeLessThanOrEqual(a.systolic);
      expect(b.diastolic, `DBP below SBP at ${loss}`).toBeLessThan(b.systolic);
    }
  });
  it('holds the systolic pressure while compensating, then lets it fall', () => {
    const start = vitalsFor(0, NORMAL), edge = vitalsFor(LARGE_FROM_PCT, NORMAL), late = vitalsFor(LARGE_FROM_PCT + 10, NORMAL);
    expect(start.systolic - edge.systolic).toBeLessThan(20);
    expect(edge.systolic - late.systolic).toBeGreaterThanOrEqual(25);
  });
  it('narrows the pulse pressure before the systolic pressure falls', () => {
    const start = vitalsFor(0, NORMAL), edge = vitalsFor(LARGE_FROM_PCT, NORMAL);
    expect(edge.systolic - edge.diastolic).toBeLessThan(start.systolic - start.diastolic - 10);
  });
  it('a beta-blocker blunts the heart rate but not the pressure, breathing or mental state', () => {
    const plain = vitalsFor(35, NORMAL), blocked = vitalsFor(35, { ...NORMAL, betaBlocked: true });
    expect(plain.heartRate).toBeGreaterThan(120);
    expect(blocked.heartRate).toBeLessThanOrEqual(HR_MAX_BETA_BLOCKED);
    expect(blocked.heartRate).toBeLessThan(90);
    expect(blocked.systolic).toBe(plain.systolic);
    expect(blocked.respiratoryRate).toBe(plain.respiratoryRate);
    expect(blocked.mental).toBe(plain.mental);
  });
  it('mental state worsens in order with loss', () => {
    expect([5, 20, 35, 45].map(mentalFor)).toEqual(['alert', 'anxious', 'confused', 'drowsy']);
    expect(vitalsFor(5, NORMAL).capRefill).toBe('normal');
    expect(vitalsFor(20, NORMAL).capRefill).toBe('prolonged');
  });
  it('aspiration lowers the oxygen saturation', () => {
    expect(vitalsFor(20, NORMAL).spo2).toBe(SPO2_BASE);
    expect(vitalsFor(20, { ...NORMAL, aspirated: true }).spo2).toBe(SPO2_AFTER_ASPIRATION);
  });
});

describe('hemoglobin lag', () => {
  it('is unchanged at the moment of the bleed and fully diluted after the equilibration time', () => {
    expect(measuredHemoglobin(14, 30, 0)).toBe(14);
    expect(measuredHemoglobin(14, 30, HB_EQUILIBRATION_HOURS)).toBe(9.8);
    expect(measuredHemoglobin(14, 30, HB_EQUILIBRATION_HOURS * 3)).toBe(9.8);
  });
  it('falls steadily in between', () => {
    const early = measuredHemoglobin(14, 30, 2), mid = measuredHemoglobin(14, 30, 12);
    expect(early).toBeGreaterThan(mid);
    expect(early).toBeGreaterThan(13);
  });
  it('the ulcer scenario shows a near-normal first hemoglobin despite a moderate bleed', () => {
    const s = sc('ulcer-normal-hb');
    expect(scenarioSeverity(s)).toBe('moderate');
    expect(s.baselineHemoglobin - firstHemoglobin(s)).toBeLessThan(0.5);
  });
});

describe('scenarios', () => {
  it('have unique ids and every source is represented', () => {
    const ids = BLEED_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(Array.from(new Set(BLEED_SCENARIOS.map((s) => s.source))).sort()).toEqual(SOURCES.slice().sort());
  });
  it('cover every severity band', () => {
    expect(Array.from(new Set(BLEED_SCENARIOS.map(scenarioSeverity))).sort()).toEqual(['large', 'moderate', 'small']);
  });
  it('explain every action, and the two delays are never essential', () => {
    for (const s of BLEED_SCENARIOS) {
      for (const a of ACTIONS) {
        expect(s.needs[a].why.length, `${s.id} ${a}`).toBeGreaterThan(30);
        expect(ACTION_LABEL[a] && ACTION_DETAIL[a], a).toBeTruthy();
      }
      for (const a of DELAY_ACTIONS) expect(s.needs[a].need, `${s.id} ${a}`).not.toBe('essential');
      expect(s.needs['wait-hemoglobin'].need, s.id).toBe('delay');
      expect(s.needs.access.need, s.id).toBe('essential');
      expect(s.traps.length, s.id).toBeGreaterThan(0);
    }
  });
  it('only the variceal patient has an airway at risk, and airway protection is essential there', () => {
    for (const s of BLEED_SCENARIOS) expect(s.needs.airway.need === 'essential', s.id).toBe(s.airwayRisk);
    expect(sc('variceal-massive').airwayRisk).toBe(true);
  });
  it('use valid link markup that points at known pages', () => {
    const texts = BLEED_SCENARIOS.reduce((all, s) => all.concat(allText(s)), GENERAL_TRAPS.concat(MODEL_LIMITS));
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), r.targetId).toBe(true);
    }
    for (const id of RELATED_PAGES) expect(knownId(id), id).toBe(true);
  });
  it('contain no doses, volumes or transfusion thresholds', () => {
    const texts = BLEED_SCENARIOS.reduce((all, s) => all.concat(allText(s)), GENERAL_TRAPS.concat(MODEL_LIMITS, ACTIONS.map((a) => ACTION_DETAIL[a])));
    for (const t of texts) expect(t, t).not.toMatch(/\d\s*(mg|mcg|micrograms?|mL|ml|units?|g\/dL|g\/L|litres?)\b/);
  });
  it('the arrival trend is worsening for continuing bleeds and flat-ish for the settling one', () => {
    for (const s of BLEED_SCENARIOS) {
      const [before, arrival] = presentationTrend(s);
      expect(before.minutes).toBe(-2 * STEP_MINUTES);
      expect(arrival.vitals.systolic, s.id).toBeLessThanOrEqual(before.vitals.systolic);
      expect(arrival.vitals.respiratoryRate, s.id).toBeGreaterThanOrEqual(before.vitals.respiratoryRate);
    }
    const [b, a] = presentationTrend(sc('beta-blocked'));
    expect(a.vitals.heartRate).toBeLessThan(80);
    expect(a.vitals.mental).toBe('confused');
    expect(b.vitals.mental).toBe('anxious');
  });
});

describe('state model', () => {
  it('starts untreated and each action costs one time step', () => {
    const s = sc('ulcer-normal-hb');
    const st0 = initialState(s);
    expect(st0.step).toBe(0);
    expect(effectiveLoss(st0)).toBe(s.initialLossPct);
    const st1 = applyAction(s, st0, 'observe');
    expect(st1.step).toBe(1);
    expect(st1.lossPct).toBeCloseTo(s.initialLossPct + s.ratePct);
    expect(st0.picks).toEqual([]); // pure: the old state is untouched
  });
  it('blood does nothing without access, and runs once both are in place', () => {
    const s = sc('beta-blocked');
    const noAccess = runActions(s, ['blood', 'observe']);
    expect(noAccess.restoredPct).toBe(0);
    const both = runActions(s, ['blood', 'access', 'observe']);
    expect(both.restoredPct).toBe(2 * BLOOD_RESTORE_PCT_PER_STEP);
    expect(effectiveLoss(both)).toBeLessThan(effectiveLoss(runActions(s, ['observe', 'observe', 'observe'])));
  });
  it('endoscopy stops the bleed after its delay, and senior help brings it forward', () => {
    const s = sc('brisk-upper-red');
    const alone = runActions(s, ['endoscopy', 'observe']);
    expect(alone.controlled).toBe(false);
    expect(runActions(s, ['endoscopy', 'observe', 'observe']).controlled).toBe(ENDOSCOPY_DELAY_STEPS === 2);
    const withSenior = runActions(s, ['senior', 'endoscopy', 'observe']);
    expect(withSenior.controlled).toBe(true);
    const after = applyAction(s, withSenior, 'observe');
    expect(after.lossPct).toBe(withSenior.lossPct);
  });
  it('doing nothing in a fast bleed ends in collapse before the last step', () => {
    for (const id of ['variceal-massive', 'brisk-upper-red']) {
      const s = sc(id);
      const st = runActions(s, ['observe', 'observe', 'observe', 'observe', 'observe', 'observe']);
      expect(st.collapsed, id).toBe(true);
      expect(st.step, id).toBeLessThan(MAX_STEPS);
      expect(effectiveLoss(st), id).toBeGreaterThanOrEqual(COLLAPSE_PCT);
      expect(outcomeOf(st), id).toBe('collapsed');
      expect(applyAction(s, st, 'access'), id).toBe(st); // a finished run does not change
    }
  });
  it('an unprotected at-risk airway leads to aspiration; protecting it first does not', () => {
    const s = sc('variceal-massive');
    const late = runActions(s, ['access', 'blood']);
    expect(late.unprotectedSteps).toBe(ASPIRATION_AFTER_STEPS);
    expect(late.aspirated).toBe(true);
    expect(vitalsOf(s, late).spo2).toBe(SPO2_AFTER_ASPIRATION);
    expect(runActions(s, ['airway', 'access', 'blood', 'endoscopy', 'senior', 'observe']).aspirated).toBe(false);
    expect(runActions(sc('ulcer-normal-hb'), ['observe', 'observe', 'observe']).aspirated).toBe(false);
  });
  it('taking every essential action in a sensible order stabilises every patient with full marks', () => {
    const order: ActionId[] = ['airway', 'access', 'blood', 'endoscopy', 'senior'];
    for (const s of BLEED_SCENARIOS) {
      const picks = order.filter((a) => essentials(s).indexOf(a) >= 0);
      while (picks.length < MAX_STEPS) picks.push(s.needs.observe.need === 'delay' ? 'senior' : 'observe');
      const st = runActions(s, picks);
      expect(isOver(st), s.id).toBe(true);
      expect(outcomeOf(st), s.id).toBe('stabilised');
      const d = debrief(s, { source: s.source, severity: scenarioSeverity(s) }, st);
      expect(d.points, s.id).toBe(d.maxPoints);
    }
  });
  it('the settling lower bleed stays small even when only watched, but watching alone is not full marks', () => {
    const s = sc('diverticular-stable');
    const st = runActions(s, ['observe', 'observe', 'observe', 'observe', 'observe', 'observe']);
    expect(classifyLoss(effectiveLoss(st))).toBe('small');
    expect(outcomeOf(st)).toBe('stabilised');
    const d = debrief(s, { source: 'lower', severity: 'small' }, st);
    expect(d.points).toBeLessThan(d.maxPoints);
    expect(d.actions.filter((a) => a.id === 'access')[0].verdict).toBe('missed');
  });
  it('the timeline has one entry per step plus arrival, in five-minute steps', () => {
    const s = sc('ulcer-normal-hb');
    const t = timeline(s, ['access', 'senior', 'endoscopy']);
    expect(t.map((x) => x.minutes)).toEqual([0, 5, 10, 15]);
    expect(t[0].action).toBeNull();
    expect(t[3].action).toBe('endoscopy');
  });
});

describe('debrief', () => {
  it('marks wrong answers, lost time and missed actions', () => {
    const s = sc('ulcer-normal-hb');
    const st = runActions(s, ['wait-hemoglobin', 'observe', 'access']);
    const d = debrief(s, { source: 'lower', severity: 'small' }, st);
    expect(d.sourceCorrect).toBe(false);
    expect(d.severityCorrect).toBe(false);
    const by = (id: ActionId) => d.actions.filter((a) => a.id === id)[0];
    expect(by('wait-hemoglobin').verdict).toBe('lost-time');
    expect(by('wait-hemoglobin').takenAtStep).toBe(1);
    expect(by('access').verdict).toBe('done');
    expect(by('endoscopy').verdict).toBe('missed');
    expect(by('airway').verdict).toBe('not-chosen');
    expect(d.points).toBe(1);
    expect(d.maxPoints).toBe(4 + essentials(s).length);
  });
  it('explains blood without access and aspiration in its notes', () => {
    const s = sc('variceal-massive');
    const d = debrief(s, { source: 'variceal', severity: 'large' }, runActions(s, ['blood', 'senior']));
    expect(d.notes.some((n) => /without intravenous access/.test(n))).toBe(true);
    expect(d.notes.some((n) => /inhaled blood/.test(n))).toBe(true);
    expect(d.outcome).toBe('still-unstable');
  });
  it('unanswered questions score nothing', () => {
    const s = sc('diverticular-stable');
    const d = debrief(s, { source: null, severity: null }, initialState(s));
    expect(d.sourceCorrect || d.severityCorrect).toBe(false);
  });
});

describe('practice record', () => {
  it('uses the agreed storage key', () => {
    expect(STORAGE_KEY).toBe('cardiosim.digestive.giBleed');
  });
  it('parses defensively', () => {
    expect(parseBest(null)).toEqual({});
    expect(parseBest('not json')).toEqual({});
    expect(parseBest('[1,2]')).toEqual({});
    expect(parseBest(JSON.stringify({ 'ulcer-normal-hb': 5.7, nope: 3, 'beta-blocked': 'x', 'variceal-massive': -1 }))).toEqual({ 'ulcer-normal-hb': 5 });
  });
  it('keeps only the best score', () => {
    const a = recordBest({}, 'beta-blocked', 4);
    expect(a).toEqual({ 'beta-blocked': 4 });
    expect(recordBest(a, 'beta-blocked', 3)).toBe(a);
    expect(recordBest(a, 'beta-blocked', 6)).toEqual({ 'beta-blocked': 6 });
    expect(recordBest(a, 'unknown', 6)).toBe(a);
  });
});

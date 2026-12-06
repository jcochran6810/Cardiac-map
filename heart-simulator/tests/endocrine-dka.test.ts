import { describe, expect, it } from 'vitest';
import {
  ACTION_OPTIONS, DEFAULT_CHOICES, DKA_BANNER, DKA_CONSTANTS as C, DKA_MODEL_LIMITS, DKA_ROLE_NOTE, DKA_SCENARIOS, DKA_SEE_ALSO, DKA_SEQUENCE, DKA_SOURCES,
  FLAG_SEVERITY, FLAG_TEXT, FLUID_OPTIONS, HHS_COMPARISON, HHS_NOTE, MONITORING_OPTIONS, SCENARIO_BY_ID, TOGGLE_OPTIONS,
  allFlags, applyAction, deriveValues, flagsForStep, isResolved, labsMeasuredAt, lastMeasured, playRun, scoreRun, soundChoices, soundRun, startRun, stepRun, stepState,
  type DkaChoices, type DkaFlagId, type DkaRun, type DkaScenarioId,
} from '@/systems/endocrine/lib/dka';
import { anionGap, phFromHendersonHasselbalch, wintersExpectedPaco2 } from '@/systems/respiratory/lib/abg';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const IDS: DkaScenarioId[] = ['classic', 'low-potassium', 'euglycemic'];
const choose = (c: Partial<DkaChoices>): DkaChoices => ({ ...DEFAULT_CHOICES, ...c });
const flagIds = (run: DkaRun): DkaFlagId[] => allFlags(run).map((f) => f.id);
const ready = (id: DkaScenarioId) => applyAction(applyAction(startRun(id), 'check-potassium'), 'seek-trigger');
const repeat = (run: DkaRun, c: DkaChoices, n: number) => {
  let r = run;
  for (let i = 0; i < n; i++) r = stepRun(r, c);
  return r;
};

describe('DKA scenarios and derived values', () => {
  it('has the three scenarios, each presenting as an unresolved ketoacidosis with a wide gap', () => {
    expect(DKA_SCENARIOS.map((s) => s.id)).toEqual(IDS);
    for (const s of DKA_SCENARIOS) {
      const v = deriveValues(s.initial);
      expect(s.initial.ketones, s.id).toBeGreaterThan(3);
      expect(v.ph, s.id).toBeLessThan(C.resolvedPh);
      expect(v.hco3, s.id).toBeLessThan(C.resolvedHco3);
      expect(v.anionGap, s.id).toBeGreaterThan(20);
      expect(isResolved(s.initial), s.id).toBe(false);
      expect(SCENARIO_BY_ID[s.id]).toBe(s);
    }
  });

  it('builds the scenario traps in: a low potassium, and a near-normal glucose', () => {
    expect(SCENARIO_BY_ID['low-potassium'].initial.potassium).toBeLessThan(C.potassiumInsulinFloor);
    expect(SCENARIO_BY_ID.classic.initial.potassium).toBeGreaterThan(C.potassiumReplaceCeiling);
    expect(SCENARIO_BY_ID.euglycemic.initial.glucose).toBeLessThanOrEqual(C.glucoseAddThreshold);
  });

  it('derives acid–base values that agree with the shared ABG rules', () => {
    for (const s of DKA_SCENARIOS) {
      const v = deriveValues(s.initial);
      expect(v.paco2).toBeCloseTo(wintersExpectedPaco2(v.hco3).expected, 1);
      expect(v.ph).toBeCloseTo(phFromHendersonHasselbalch(v.paco2, v.hco3), 2);
      expect(anionGap(v.sodium, v.chloride, v.hco3)).toBeCloseTo(v.anionGap, 1);
      expect(v.anionGap).toBeCloseTo(C.gapBaseline + C.ketoacidGapPerKetone * s.initial.ketones, 1);
      // a pure high-gap acidosis at presentation
      expect(v.deltaRatio).toBeCloseTo(1, 1);
    }
  });

  it('derives sodium, osmolality and vital signs from the state', () => {
    const s = SCENARIO_BY_ID.classic.initial;
    const v = deriveValues(s);
    expect(v.sodium).toBeCloseTo(s.correctedSodium - (C.sodiumCorrectionPer100 * (s.glucose - 100)) / 100, 1);
    expect(v.osmolality).toBeCloseTo(2 * v.sodium + s.glucose / C.glucosePerOsmole, 1);
    const well = deriveValues({ ...s, volumeDeficit: 0, ketones: C.ketoneMin, glucose: 150 });
    expect(v.heartRate).toBeGreaterThan(well.heartRate);
    expect(v.systolic).toBeLessThan(well.systolic);
    expect(v.respiratoryRate).toBeGreaterThan(well.respiratoryRate);
    expect(v.mental).toBe('drowsy');
    expect(well.mental).toBe('alert');
  });
});

describe('DKA model: one hour at a time', () => {
  const s0 = SCENARIO_BY_ID.classic.initial;

  it('is deterministic and does not change its input', () => {
    const copy = { ...s0 };
    const c = choose({ fluids: 'resuscitation', insulin: true });
    expect(stepState(s0, c, true)).toEqual(stepState(s0, c, true));
    expect(s0).toEqual(copy);
    const run = startRun('classic');
    const after = stepRun(run, c);
    expect(run.records.length).toBe(1);
    expect(after.records.length).toBe(2);
    expect(after.state.hour).toBe(C.stepHours);
  });

  it('fluids alone restore volume and lower glucose a little, but ketones keep rising', () => {
    const next = stepState(s0, choose({ fluids: 'resuscitation' }), true);
    expect(next.volumeDeficit).toBeLessThan(s0.volumeDeficit);
    expect(next.glucose).toBeLessThan(s0.glucose);
    expect(s0.glucose - next.glucose).toBeLessThan(C.glucoseFallInsulin);
    expect(next.ketones).toBeGreaterThan(s0.ketones);
  });

  it('only insulin clears ketones, and it lowers potassium', () => {
    const next = stepState(s0, choose({ fluids: 'resuscitation', insulin: true }), true);
    expect(next.ketones).toBeCloseTo(s0.ketones - C.ketoneFallInsulin, 2);
    expect(next.potassium).toBeCloseTo(s0.potassium - C.potassiumFallInsulin - C.potassiumFallFluids, 2);
    const replaced = stepState(s0, choose({ fluids: 'resuscitation', insulin: true, potassium: true }), true);
    expect(replaced.potassium).toBeGreaterThan(next.potassium);
  });

  it('an untreated trigger slows ketone clearance', () => {
    const c = choose({ fluids: 'resuscitation', insulin: true });
    expect(stepState(s0, c, false).ketones).toBeGreaterThan(stepState(s0, c, true).ketones);
  });

  it('added glucose holds the level while insulin continues, and without it the glucose keeps falling', () => {
    const low = { ...s0, glucose: 160, volumeDeficit: 0 };
    const held = stepState(low, choose({ fluids: 'replacement', insulin: true, glucose: true }), true);
    const notHeld = stepState(low, choose({ fluids: 'replacement', insulin: true }), true);
    expect(held.glucose).toBe(C.glucoseHold);
    expect(stepState(held, choose({ fluids: 'replacement', insulin: true, glucose: true }), true).glucose).toBe(C.glucoseHold);
    expect(notHeld.glucose).toBeLessThan(C.glucoseHold);
    // the ketones fall the same either way: glucose is there to let insulin continue
    expect(held.ketones).toBe(notHeld.ketones);
  });

  it('saline lowers bicarbonate without widening the anion gap', () => {
    const clean = { ...s0, ketones: 0.3, chlorideLoad: 0 };
    const loaded = { ...clean, chlorideLoad: C.chlorideLoadMax };
    expect(deriveValues(loaded).anionGap).toBe(deriveValues(clean).anionGap);
    expect(deriveValues(loaded).hco3).toBeCloseTo(deriveValues(clean).hco3 - C.chlorideLoadMax, 1);
    expect(deriveValues(loaded).chloride).toBeGreaterThan(deriveValues(clean).chloride);
  });

  it('keeps every value inside its limits whatever is chosen, for the whole run', () => {
    const extremes: DkaChoices[] = [
      choose({}),
      choose({ fluids: 'resuscitation', insulin: true }),
      choose({ fluids: 'resuscitation', potassium: true, glucose: true }),
      choose({ insulin: true, glucose: true, potassium: true, monitoring: 'sparse' }),
    ];
    for (const id of IDS) for (const c of extremes) {
      let st = SCENARIO_BY_ID[id].initial;
      for (let h = 0; h < C.maxHours; h++) {
        st = stepState(st, c, false);
        const v = deriveValues(st);
        expect(st.glucose).toBeGreaterThanOrEqual(C.glucoseMin);
        expect(st.glucose).toBeLessThanOrEqual(C.glucoseMax);
        expect(st.ketones).toBeGreaterThanOrEqual(C.ketoneMin);
        expect(st.ketones).toBeLessThanOrEqual(C.ketoneMax);
        expect(st.potassium).toBeGreaterThanOrEqual(C.potassiumMin);
        expect(st.potassium).toBeLessThanOrEqual(C.potassiumMax);
        expect(st.volumeDeficit).toBeGreaterThanOrEqual(0);
        expect(st.volumeDeficit).toBeLessThanOrEqual(1);
        expect(v.hco3).toBeGreaterThanOrEqual(C.hco3Floor);
        expect(v.ph).toBeGreaterThan(6.7);
        expect(v.ph).toBeLessThan(7.5);
        expect(Number.isFinite(v.osmolality)).toBe(true);
      }
    }
  });
});

describe('DKA trainer: the sound sequence', () => {
  it('resolves every scenario with no flags and a full score', () => {
    for (const id of IDS) {
      const run = soundRun(id);
      expect(run.status, id).toBe('resolved');
      expect(flagIds(run), id).toEqual([]);
      expect(scoreRun(run).score, id).toBe(C.scoreStart);
      expect(run.state.hour, id).toBeLessThan(C.maxHours);
      expect(run.state.potassium, id).toBeGreaterThanOrEqual(C.potassiumInsulinFloor);
      expect(run.state.potassium, id).toBeLessThanOrEqual(C.potassiumHigh);
      expect(run.state.glucose, id).toBeGreaterThanOrEqual(C.hypoglycemia);
    }
  });

  it('holds insulin in the low-potassium scenario until potassium has been replaced', () => {
    const run = ready('low-potassium');
    const first = soundChoices(run);
    expect(first.insulin).toBe(false);
    expect(first.potassium).toBe(true);
    const full = soundRun('low-potassium');
    const firstInsulin = full.records.filter((r) => r.choices && r.choices.insulin)[0];
    expect(firstInsulin.hour).toBeGreaterThan(1);
  });

  it('gives glucose with insulin from the first hour in the near-normal glucose scenario', () => {
    const first = soundChoices(ready('euglycemic'));
    expect(first.insulin && first.glucose).toBe(true);
  });

  it('glucose reaches the add threshold hours before ketones clear in the classic scenario', () => {
    const run = soundRun('classic');
    const glucoseDown = run.records.filter((r) => r.state.glucose <= C.glucoseAddThreshold)[0].hour;
    expect(run.state.hour - glucoseDown).toBeGreaterThanOrEqual(3);
  });
});

describe('DKA trainer: the classic errors are flagged', () => {
  it('insulin before the potassium is known', () => {
    const run = stepRun(startRun('classic'), choose({ fluids: 'resuscitation', insulin: true }));
    expect(flagIds(run)).toContain('insulin-before-potassium');
    const checked = stepRun(applyAction(startRun('classic'), 'check-potassium'), choose({ fluids: 'resuscitation', insulin: true }));
    expect(flagIds(checked)).not.toContain('insulin-before-potassium');
  });

  it('insulin with a known low potassium, and potassium given blind or while high', () => {
    const low = stepRun(ready('low-potassium'), choose({ fluids: 'resuscitation', insulin: true, potassium: true }));
    expect(flagIds(low)).toContain('insulin-with-low-potassium');
    const blind = stepRun(startRun('classic'), choose({ fluids: 'resuscitation', potassium: true }));
    expect(flagIds(blind)).toContain('potassium-given-blind');
    const high = stepRun(ready('classic'), choose({ fluids: 'resuscitation', potassium: true }));
    expect(flagIds(high)).toContain('potassium-given-high');
    expect(flagIds(high)).not.toContain('potassium-given-blind');
  });

  it('potassium that falls unreplaced on insulin: first a caution, then a danger, then the run stops', () => {
    const c = choose({ fluids: 'replacement', insulin: true, glucose: false });
    const run = repeat(stepRun(ready('classic'), choose({ fluids: 'resuscitation' })), c, 8);
    const ids = flagIds(run);
    expect(ids).toContain('potassium-not-replaced');
    expect(ids).toContain('potassium-low');
    expect(ids.indexOf('potassium-not-replaced')).toBeLessThan(ids.indexOf('potassium-low'));
    expect(run.status).toBe('stopped');
    expect(stepRun(run, c)).toBe(run);
    expect(applyAction(run, 'seek-trigger')).toBe(run);
  });

  it('stopping insulin when the glucose looks normal while ketones persist', () => {
    let run = ready('classic');
    while (run.state.glucose > C.glucoseAddThreshold) run = stepRun(run, soundChoices(run));
    expect(run.state.ketones).toBeGreaterThan(C.resolvedKetones);
    const before = run.state.ketones;
    run = stepRun(run, choose({ fluids: 'replacement', potassium: true }));
    expect(flagIds(run)).toContain('insulin-stopped-early');
    expect(run.state.ketones).toBeGreaterThan(before);
    expect(FLAG_SEVERITY['insulin-stopped-early']).toBe('danger');
  });

  it('no added glucose once the level has come down, ending in hypoglycemia', () => {
    const run = repeat(ready('euglycemic'), choose({ fluids: 'replacement', insulin: true, potassium: true }), 2);
    const ids = flagIds(run);
    expect(ids).toContain('glucose-not-added');
    expect(ids).toContain('hypoglycemia');
    const early = stepRun(ready('classic'), choose({ fluids: 'resuscitation', glucose: true }));
    expect(flagIds(early)).toContain('glucose-added-early');
  });

  it('fluids: none while dry, insulin without them, and fast fluids kept on too long with a rapid osmolality fall', () => {
    const dry = stepRun(ready('classic'), choose({ insulin: true }));
    expect(flagIds(dry)).toContain('fluids-delayed');
    expect(flagIds(dry)).toContain('insulin-without-fluids');
    const fast = repeat(ready('classic'), choose({ fluids: 'resuscitation', insulin: true, potassium: false }), 4);
    expect(flagIds(fast)).toContain('fluids-excess');
    expect(flagIds(fast)).toContain('osmolality-fast');
    // the sound sequence never trips the osmolality limit
    for (const id of IDS) {
      const recs = soundRun(id).records;
      for (let i = 1; i < recs.length; i++) expect(recs[i - 1].values.osmolality - recs[i].values.osmolality).toBeLessThanOrEqual(C.osmolalityFallLimit);
    }
  });

  it('insulin delayed, the trigger not sought, and sparse monitoring', () => {
    const waiting = repeat(applyAction(startRun('classic'), 'check-potassium'), choose({ fluids: 'resuscitation' }), 3);
    expect(flagIds(waiting)).toContain('insulin-delayed');
    expect(flagIds(waiting).filter((f) => f === 'trigger-not-sought').length).toBe(1);
    const sparse = stepRun(ready('classic'), choose({ fluids: 'resuscitation', insulin: true, monitoring: 'sparse' }));
    expect(flagIds(sparse)).toContain('monitoring-sparse');
    expect(sparse.records[1].labsMeasured).toBe(false);
    expect(lastMeasured(sparse).hour).toBe(0);
    expect(labsMeasuredAt(C.sparseMonitoringInterval, 'sparse')).toBe(true);
    expect(labsMeasuredAt(3, 'hourly')).toBe(true);
  });

  it('flagsForStep judges a step without changing the run', () => {
    const run = startRun('classic');
    const c = choose({ insulin: true });
    const ids = flagsForStep(run, c, stepState(run.state, c, false));
    expect(ids).toContain('insulin-before-potassium');
    expect(run.records.length).toBe(1);
  });
});

describe('DKA trainer: scoring and endings', () => {
  it('doing nothing runs out of time, unresolved, with a low score', () => {
    const run = repeat(startRun('classic'), choose({}), C.maxHours + 3);
    expect(run.status).toBe('time-up');
    expect(run.state.hour).toBe(C.maxHours);
    const sc = scoreRun(run);
    expect(sc.score).toBeLessThan(scoreRun(soundRun('classic')).score - C.penaltyUnresolved);
    expect(sc.verdict).toMatch(/unresolved/);
  });

  it('penalises a danger more than a caution, a repeat only a little, and never goes below zero', () => {
    expect(C.penaltyDanger).toBeGreaterThan(C.penaltyCaution);
    const once = stepRun(startRun('classic'), choose({ fluids: 'resuscitation', insulin: true }));
    const s1 = scoreRun(once);
    expect(s1.dangers).toBe(1);
    expect(s1.score).toBe(C.scoreStart - C.penaltyDanger);
    const twice = stepRun(once, choose({ fluids: 'resuscitation', insulin: true }));
    const e = scoreRun(twice).errors.filter((x) => x.id === 'insulin-before-potassium')[0];
    expect(e.hours).toEqual([1, 2]);
    const worst = repeat(startRun('low-potassium'), choose({ insulin: true, glucose: true, potassium: true, monitoring: 'sparse' }), C.maxHours);
    expect(scoreRun(worst).score).toBeGreaterThanOrEqual(0);
    expect(scoreRun(startRun('classic')).verdict).toBe('In progress.');
  });

  it('playRun applies actions before each step', () => {
    const run = playRun('classic', [
      { actions: ['check-potassium', 'seek-trigger'], choices: choose({ fluids: 'resuscitation', insulin: true }) },
      { choices: choose({ fluids: 'resuscitation', insulin: true, potassium: true }) },
    ]);
    expect(run.potassiumKnown && run.triggerFound && run.insulinEverOn).toBe(true);
    expect(flagIds(run)).toEqual([]);
  });
});

describe('DKA trainer: words', () => {
  const texts: string[] = [
    HHS_NOTE,
    ...DKA_SCENARIOS.flatMap((s) => [s.vignette, s.trigger, s.lesson]),
    ...Object.keys(FLAG_TEXT).map((k) => FLAG_TEXT[k as DkaFlagId].text),
    ...DKA_SEQUENCE.map((s) => s.text),
  ];

  it('every link is well formed and points at a known id', () => {
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), r.targetId).toBe(true);
    }
    for (const id of DKA_SEE_ALSO) expect(knownId(id), id).toBe(true);
    for (const id of DKA_SOURCES) expect(SOURCE_BY_ID[id], id).toBeTruthy();
  });

  it('every flag has a severity, a title and an explanation', () => {
    const ids = Object.keys(FLAG_TEXT) as DkaFlagId[];
    expect(ids.sort()).toEqual((Object.keys(FLAG_SEVERITY) as DkaFlagId[]).sort());
    for (const id of ids) {
      expect(FLAG_TEXT[id].title.length, id).toBeGreaterThan(10);
      expect(FLAG_TEXT[id].text.length, id).toBeGreaterThan(60);
    }
  });

  it('names treatments without doses, rates or volumes', () => {
    const all = texts
      .concat(FLUID_OPTIONS.map((o) => `${o.label} ${o.hint}`), MONITORING_OPTIONS.map((o) => `${o.label} ${o.hint}`), TOGGLE_OPTIONS.map((o) => `${o.label} ${o.hint}`))
      .concat(ACTION_OPTIONS.map((o) => `${o.label} ${o.hint}`), HHS_COMPARISON.map((r) => `${r.dka} ${r.hhs}`), DKA_MODEL_LIMITS, [DKA_ROLE_NOTE])
      .join(' ');
    expect(all).not.toMatch(/\d\s*(units?|mL|ml|L\/h|litres?|liters?|mmol\/h|mEq\/h|mg\b|mcg|g\/h)|units?\/kg|per kg|\/kg\b|0\.9\s*%/i);
    expect(DKA_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(HHS_COMPARISON.length).toBeGreaterThanOrEqual(8);
    expect(DKA_MODEL_LIMITS.length).toBeGreaterThanOrEqual(4);
  });
});

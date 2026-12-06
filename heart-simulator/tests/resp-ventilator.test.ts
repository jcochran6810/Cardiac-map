import { describe, expect, it } from 'vitest';
import { RESPIRATORY_ARTICLE_IDS, LAB_TEST_IDS } from '@/platform/knowledge/ids';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import {
  DEFAULT_ALARM_LIMITS,
  DEFAULT_SETTINGS,
  DOPE_FIRST_RESPONSE,
  DT,
  FAULTS,
  FAULT_IDS,
  OXYGENATION_NOTES,
  PATIENT_RANGES,
  RELIEF_PRESSURE,
  SCENARIOS,
  SETTING_RANGES,
  VentilatorSim,
  describeState,
  evaluateAlarms,
  gasExchangeEstimate,
  measure,
  normalizeSettings,
  predictedBodyWeightKg,
  presetPatient,
  scenarioStates,
  simulate,
  steadyState,
  timeConstants,
  type AlarmId,
  type Change,
  type Patient,
  type VentMode,
  type VentSettings,
} from '@/systems/respiratory/lib/ventilator';

const normal = () => presetPatient('normal');
const vc = (over: Partial<VentSettings> = {}): VentSettings => ({ ...DEFAULT_SETTINGS, mode: 'vc', ...over });
const pc = (over: Partial<VentSettings> = {}): VentSettings => ({ ...DEFAULT_SETTINGS, mode: 'pc', inspiratoryPressure: 15, ...over });
const steady = (p: Patient, s: VentSettings) => {
  const b = steadyState(p, s).breath;
  if (!b) throw new Error('no breath');
  return b;
};
const alarmIds = (p: Patient, s: VentSettings, limits = DEFAULT_ALARM_LIMITS): AlarmId[] => {
  const { sim, breath } = steadyState(p, s);
  return evaluateAlarms({ breath, mode: s.mode, secondsSinceBreath: sim.secondsSinceBreath }, limits).map((a) => a.id);
};

describe('volume control', () => {
  it('delivers the set tidal volume (±2 %) and exhales it again', () => {
    for (const vt of [300, 450, 600, 800]) {
      const b = steady(normal(), vc({ tidalVolumeMl: vt }));
      expect(Math.abs(b.vtDeliveredMl - vt) / vt).toBeLessThan(0.02);
      expect(Math.abs(b.vtLungMl - vt) / vt).toBeLessThan(0.02);
      expect(Math.abs(b.vtExhaledMl - vt) / vt).toBeLessThan(0.02);
    }
  });

  it('plateau = VT / C + total PEEP and peak − plateau = flow × R', () => {
    for (const preset of ['normal', 'ards', 'obstructive'] as const) {
      const p = presetPatient(preset);
      const s = vc({ pauseTime: 0.3, rate: 12 });
      const eff = normalizeSettings(s);
      const b = steady(p, s);
      expect(b.plateauPressure).not.toBeNull();
      const plateau = b.plateauPressure as number;
      expect(Math.abs(plateau - (s.tidalVolumeMl / p.compliance + b.totalPeepStart))).toBeLessThan(0.5);
      expect(Math.abs(b.peakPressure - plateau - eff.flow * p.rInsp)).toBeLessThan(0.5);
      expect(Math.abs((b.drivingPressure as number) - s.tidalVolumeMl / p.compliance)).toBeLessThan(0.5);
    }
  });

  it('an inspiratory hold reads the same plateau as the formula', () => {
    const p = normal();
    const m = measure(p, vc());
    expect(Math.abs((m.plateau as number) - (450 / p.compliance + 5))).toBeLessThan(0.5);
    expect(m.autoPeep as number).toBeLessThan(0.2);
  });

  it('raising resistance raises peak but not plateau', () => {
    const s = vc({ pauseTime: 0.3, rate: 10 });
    const a = steady(normal(), s);
    const b = steady({ ...normal(), rInsp: 24 }, s);
    expect(b.peakPressure).toBeGreaterThan(a.peakPressure + 5);
    expect(Math.abs((b.plateauPressure as number) - (a.plateauPressure as number))).toBeLessThan(0.5);
  });

  it('lowering compliance raises peak and plateau', () => {
    const s = vc({ pauseTime: 0.3 });
    const a = steady(normal(), s);
    const b = steady({ ...normal(), compliance: 30 }, s);
    expect(b.peakPressure).toBeGreaterThan(a.peakPressure + 5);
    expect(b.plateauPressure as number).toBeGreaterThan((a.plateauPressure as number) + 5);
    expect(Math.abs(b.peakPressure - (b.plateauPressure as number) - (a.peakPressure - (a.plateauPressure as number)))).toBeLessThan(0.5);
  });

  it('has no plateau reading without a pause', () => {
    expect(steady(normal(), vc()).plateauPressure).toBeNull();
    expect(steady(normal(), vc()).drivingPressure).toBeNull();
  });

  it('minute ventilation = exhaled tidal volume × rate, and the I:E follows the settings', () => {
    for (const rate of [8, 14, 22]) {
      const b = steady(normal(), vc({ rate, tidalVolumeMl: 500 }));
      expect(Math.abs(b.rate - rate)).toBeLessThan(0.2);
      expect(Math.abs(b.minuteVentilation - (b.vtExhaledMl * b.rate) / 1000)).toBeLessThan(1e-9);
      expect(Math.abs(b.minuteVentilation - (500 * rate) / 1000)).toBeLessThan(0.02 * ((500 * rate) / 1000));
      expect(Math.abs(b.ti - 1)).toBeLessThan(0.02);
      expect(Math.abs(b.te - (60 / rate - 1))).toBeLessThan(0.02);
    }
  });

  it('mean airway pressure lies between PEEP and peak', () => {
    const b = steady(normal(), vc());
    expect(b.meanAirwayPressure).toBeGreaterThan(5);
    expect(b.meanAirwayPressure).toBeLessThan(b.peakPressure);
  });
});

describe('pressure control', () => {
  it('holds the set pressure and gives a decelerating flow', () => {
    const { samples } = simulate(normal(), pc(), 10);
    const insp = samples.filter((x) => x.phase === 'insp' && x.breath === 1);
    expect(Math.max.apply(null, insp.map((x) => x.paw))).toBeCloseTo(20, 5);
    expect(insp[2].flow).toBeGreaterThan(insp[insp.length - 1].flow * 3);
  });

  it('delivered tidal volume falls when compliance falls or resistance rises', () => {
    const s = pc({ inspiratoryTime: 0.8 });
    const a = steady(normal(), s);
    const stiff = steady({ ...normal(), compliance: 30 }, s);
    const narrow = steady({ ...normal(), rInsp: 30, rExp: 30 }, s);
    expect(stiff.vtExhaledMl).toBeLessThan(a.vtExhaledMl * 0.7);
    expect(narrow.vtExhaledMl).toBeLessThan(a.vtExhaledMl * 0.9);
    // with time to equilibrate, VT approaches pressure × compliance
    const long = steady(normal(), pc({ inspiratoryTime: 2.5, rate: 8 }));
    expect(Math.abs(long.vtLungMl - 15 * 60)).toBeLessThan(15);
  });
});

describe('expiration and auto-PEEP', () => {
  it('with a long expiratory time the volume returns to baseline and auto-PEEP is about 0', () => {
    const { samples, breaths } = simulate(presetPatient('obstructive'), vc({ rate: 5 }), 60);
    const last = breaths[breaths.length - 1];
    expect(last.autoPeep).toBeLessThan(0.1);
    expect(last.endExpiratoryFlow).toBeLessThan(0.005);
    expect(Math.abs(last.vtExhaledMl - last.vtDeliveredMl)).toBeLessThan(5);
    const endOfBreath = samples.filter((x) => x.breath === last.index);
    expect(Math.abs(endOfBreath[endOfBreath.length - 1].volume)).toBeLessThan(5);
  });

  it('high expiratory resistance and a high rate trap gas; lowering the rate lets it out', () => {
    const p = presetPatient('obstructive');
    const fast = measure(p, vc({ rate: 26, inspiratoryTime: 0.9 }));
    const slow = measure(p, vc({ rate: 10, inspiratoryTime: 0.9 }));
    expect(fast.autoPeep as number).toBeGreaterThan(1);
    expect(fast.breath?.autoPeep as number).toBeGreaterThan(1);
    expect(fast.breath?.endExpiratoryFlow as number).toBeGreaterThan(0.05);
    expect(slow.autoPeep as number).toBeLessThan((fast.autoPeep as number) / 3);
    // the expiratory hold reads what the model knows
    expect(Math.abs((fast.totalPeep as number) - (fast.breath?.totalPeep as number))).toBeLessThan(0.3);
    // trapped gas lifts the plateau by the same amount
    expect(Math.abs((fast.plateau as number) - (450 / p.compliance + (fast.totalPeep as number)))).toBeLessThan(0.6);
  });

  it('reports the time constant and the three-time-constant rule', () => {
    const tc = timeConstants(presetPatient('obstructive'));
    expect(tc.expiratory).toBeCloseTo(1.8, 6);
    expect(tc.expiratoryTimeFor95).toBeCloseTo(5.4, 6);
    // after three time constants about 95 % of the breath is out
    const { samples } = simulate(presetPatient('obstructive'), vc({ rate: 4, inspiratoryTime: 1 }), 14);
    const peakVol = Math.max.apply(null, samples.map((x) => x.volume));
    const at = samples.filter((x) => x.phase === 'exp' && x.t >= 1 + tc.expiratoryTimeFor95)[0];
    expect(at.volume / peakVol).toBeGreaterThan(0.03);
    expect(at.volume / peakVol).toBeLessThan(0.07);
  });
});

describe('pressure support', () => {
  const breathing: Patient = { ...presetPatient('normal'), effortRate: 16, effortStrength: 8 };
  const ps: VentSettings = { ...DEFAULT_SETTINGS, mode: 'ps', inspiratoryPressure: 10 };

  it('follows the patient: every breath is triggered and flow-cycled', () => {
    const { breaths } = simulate(breathing, ps, 40);
    expect(breaths.length).toBeGreaterThan(8);
    const b = breaths[breaths.length - 1];
    expect(b.triggered).toBe(true);
    expect(Math.abs(b.rate - 16)).toBeLessThan(0.5);
    expect(b.vtExhaledMl).toBeGreaterThan(250);
    expect(b.ti).toBeLessThan(2.5);
  });

  it('gives no breaths and an apnea alarm when the patient makes no effort', () => {
    const { sim, breath } = steadyState(presetPatient('normal'), ps, 40);
    expect(breath).toBeNull();
    const ids = evaluateAlarms({ breath, mode: 'ps', secondsSinceBreath: sim.secondsSinceBreath }, DEFAULT_ALARM_LIMITS).map((a) => a.id);
    expect(ids).toEqual(['apnea']);
    expect(alarmIds(breathing, ps)).not.toContain('apnea');
  });

  it('a patient can also trigger extra breaths in volume control', () => {
    const b = steady({ ...breathing, effortRate: 20 }, vc({ rate: 10 }));
    expect(b.rate).toBeGreaterThan(15);
  });
});

describe('carbon dioxide proportionality', () => {
  it('uses (VT − dead space) × rate and moves the right way', () => {
    const p = normal();
    const base = gasExchangeEstimate(p, 450, 14);
    expect(base.deadSpaceMl).toBeCloseTo(154, 6);
    expect(base.alveolarVentilation).toBeCloseTo(((450 - 154) * 14) / 1000, 6);
    expect(base.direction).toBe('steady');
    expect(Math.abs(base.paco2IllustrativeMmHg - 40)).toBeLessThan(2);
    const less = gasExchangeEstimate(p, 450, 8);
    const more = gasExchangeEstimate(p, 450, 24);
    expect(less.direction).toBe('rise');
    expect(more.direction).toBe('fall');
    expect(less.paco2Ratio).toBeGreaterThan(base.paco2Ratio);
    expect(more.paco2Ratio).toBeLessThan(base.paco2Ratio);
    // halving alveolar ventilation doubles the ratio
    expect(gasExchangeEstimate(p, 450, 7).paco2Ratio / base.paco2Ratio).toBeCloseTo(2, 6);
    // same minute ventilation, shallower breaths: less alveolar ventilation
    expect(gasExchangeEstimate(p, 250, 24).alveolarVentilation).toBeLessThan(gasExchangeEstimate(p, 500, 12).alveolarVentilation);
    // more dead space, more carbon dioxide
    expect(gasExchangeEstimate({ ...p, deadSpaceMl: 250 }, 450, 14).paco2Ratio).toBeGreaterThan(base.paco2Ratio);
    const none = gasExchangeEstimate(p, 150, 20);
    expect(none.noAlveolarVentilation).toBe(true);
    expect(isFinite(none.paco2Ratio)).toBe(true);
  });

  it('predicted body weight follows the ARDS Network formula', () => {
    expect(predictedBodyWeightKg(152.4, 'male')).toBeCloseTo(50, 6);
    expect(predictedBodyWeightKg(152.4, 'female')).toBeCloseTo(45.5, 6);
    expect(predictedBodyWeightKg(177.8, 'male')).toBeCloseTo(73, 6);
  });
});

describe('alarms', () => {
  it('are silent for normal lungs on default settings', () => {
    expect(alarmIds(normal(), vc())).toEqual([]);
    expect(alarmIds(normal(), pc())).toEqual([]);
  });

  it('fire for the right faults', () => {
    expect(alarmIds({ ...normal(), rInsp: 50 }, vc({ inspiratoryTime: 0.6 }))).toContain('high-pressure');
    expect(alarmIds({ ...normal(), compliance: 12 }, vc())).toContain('high-pressure');
    expect(alarmIds({ ...normal(), compliance: 12 }, pc())).toContain('low-tidal-volume');
    expect(alarmIds(normal(), vc({ rate: 5, tidalVolumeMl: 300 }))).toContain('low-minute-ventilation');
    expect(alarmIds(normal(), vc({ rate: 38, inspiratoryTime: 0.5 }))).toContain('high-rate');
    expect(alarmIds(presetPatient('obstructive'), vc({ rate: 26 }))).toContain('auto-peep');
    expect(alarmIds({ ...normal(), disconnected: true }, vc())).toEqual(['disconnection', 'low-tidal-volume', 'low-minute-ventilation']);
    expect(alarmIds({ ...normal(), disconnected: true }, pc())).toContain('disconnection');
    const leak = alarmIds({ ...normal(), leak: 0.02 }, vc());
    expect(leak).toContain('leak');
    expect(leak).not.toContain('disconnection');
    expect(leak).not.toContain('high-pressure');
  });

  it('respect the limits they are given', () => {
    const b = steady(normal(), vc());
    const ids = (limits: Partial<typeof DEFAULT_ALARM_LIMITS>) =>
      evaluateAlarms({ breath: b, mode: 'vc', secondsSinceBreath: 0 }, { ...DEFAULT_ALARM_LIMITS, ...limits }).map((a) => a.id);
    expect(ids({ highPressure: 15 })).toEqual(['high-pressure']);
    expect(ids({ lowExhaledVtMl: 500 })).toEqual(['low-tidal-volume']);
    expect(ids({ highRate: 12 })).toEqual(['high-rate']);
    expect(ids({ lowMinuteVentilation: 8 })).toEqual(['low-minute-ventilation']);
  });
});

describe('fault scenarios', () => {
  const changed = (delta: number, change: Change) => {
    if (change === 'up') expect(delta).toBeGreaterThan(2);
    else if (change === 'down') expect(delta).toBeLessThan(-2);
    else expect(Math.abs(delta)).toBeLessThan(1.5);
  };

  it('covers every fault once, and offers the right answer among the choices', () => {
    expect(SCENARIOS.map((s) => s.fault).sort()).toEqual(FAULT_IDS.slice().sort());
    for (const sc of SCENARIOS) {
      expect(sc.choices).toContain(sc.fault);
      expect(sc.choices.length).toBe(4);
      expect(FAULTS[sc.fault].id).toBe(sc.fault);
    }
  });

  for (const sc of SCENARIOS) {
    it(`${sc.fault}: the pressures show the pattern the explanation claims`, () => {
      const { before, after } = scenarioStates(sc);
      const a = measure(before.patient, before.settings);
      const b = measure(after.patient, after.settings);
      const pattern = FAULTS[sc.fault].pattern;
      if (!a.breath || !b.breath) throw new Error('no breath');
      changed(b.breath.peakPressure - a.breath.peakPressure, pattern.peak);
      changed((b.plateau as number) - (a.plateau as number), pattern.plateau);
      changed((b.resistiveGap as number) - (a.resistiveGap as number), pattern.gap);
      expect(b.breath.vtExhaledMl < 0.85 * b.breath.vtDeliveredMl).toBe(pattern.exhaledBelowDelivered);
      expect((b.autoPeep as number) > 1).toBe(pattern.autoPeep);
      expect(b.ineffectivePerMinute > 0).toBe(pattern.ineffectiveEfforts);
      // nothing was wrong before the fault
      expect(alarmIds(before.patient, before.settings, sc.limits)).toEqual([]);
      expect(a.autoPeep as number).toBeLessThan(1);
    });
  }

  it('each scenario raises the alarm its task describes', () => {
    const expected: Record<string, AlarmId> = {
      bronchospasm: 'high-pressure', secretions: 'high-pressure', 'kinked-tube': 'high-pressure', 'pulmonary-edema': 'high-pressure',
      pneumothorax: 'high-pressure', 'mainstem-intubation': 'high-pressure', leak: 'low-tidal-volume', disconnection: 'disconnection',
      'auto-peep': 'high-pressure', asynchrony: 'auto-peep',
    };
    for (const sc of SCENARIOS) {
      const { after } = scenarioStates(sc);
      expect(alarmIds(after.patient, after.settings, sc.limits), sc.fault).toContain(expected[sc.fault]);
    }
  });

  it('missed triggers come from auto-PEEP: they stop when the gas can escape', () => {
    const sc = SCENARIOS.filter((s) => s.fault === 'asynchrony')[0];
    const { after } = scenarioStates(sc);
    expect(measure(after.patient, after.settings).ineffectivePerMinute).toBeGreaterThan(4);
    const relieved = measure({ ...after.patient, rExp: 6, rInsp: 6 }, { ...after.settings, rate: 8 });
    expect(relieved.ineffectivePerMinute).toBe(0);
    expect(relieved.breath?.triggered).toBe(true);
  });
});

describe('teaching text', () => {
  const known: Record<string, true> = {};
  RESPIRATORY_ARTICLE_IDS.forEach((id) => { known[id] = true; });
  LAB_TEST_IDS.forEach((id) => { known[id] = true; });
  const check = (text: string) => {
    expect(markupErrors(text), text).toEqual([]);
    refsIn(text).forEach((r) => expect(known[r.targetId], `${r.targetId} in "${text}"`).toBe(true));
  };

  it('links only to pages that exist', () => {
    FAULT_IDS.forEach((id) => { FAULTS[id].explanation.forEach(check); check(FAULTS[id].signature); });
    DOPE_FIRST_RESPONSE.steps.forEach((s) => check(s.text));
    DOPE_FIRST_RESPONSE.roleLimits.forEach(check);
    check(DOPE_FIRST_RESPONSE.summary);
    OXYGENATION_NOTES.forEach(check);
    expect(DOPE_FIRST_RESPONSE.steps.map((s) => s.letter).join('')).toBe('DOPE');
  });

  it('describes the state it is given', () => {
    const p = normal();
    const text = (s: VentSettings, patient = p, extra: { plateau?: number; totalPeep?: number } = {}) => {
      const insights = describeState({ patient, settings: s, breath: steadyState(patient, s).breath, ...extra });
      insights.forEach((i) => check(i.text));
      return insights;
    };
    const big = text(vc({ tidalVolumeMl: 690 }));
    const vt = big.filter((i) => i.id === 'vt')[0];
    expect(vt.tone).toBe('warning');
    expect(vt.text).toContain('9.9 mL/kg predicted body weight');
    expect(vt.text).toContain('[[cond.ards|ARDS]]');
    expect(text(vc({ tidalVolumeMl: 450 })).filter((i) => i.id === 'vt')[0].tone).toBe('info');
    expect(text(vc({ tidalVolumeMl: 450 }), presetPatient('ards'), { plateau: 23 }).map((i) => i.id)).toContain('driving');
    expect(text(vc({ tidalVolumeMl: 700 }), presetPatient('ards'), { plateau: 33 }).map((i) => i.id)).toContain('plateau-high');
    expect(text(vc({ rate: 26 }), presetPatient('obstructive')).map((i) => i.id)).toContain('trapping');
    expect(text(vc({ rate: 26 }), presetPatient('obstructive'), { totalPeep: 11 }).map((i) => i.id)).toContain('auto-peep');
    expect(text(vc({ rate: 6 })).filter((i) => i.id === 'co2')[0].text).toContain('tend to rise');
    expect(text(vc({ rate: 30, inspiratoryTime: 0.6 })).filter((i) => i.id === 'co2')[0].text).toContain('tend to fall');
    expect(text(vc({ peep: 14 })).map((i) => i.id)).toContain('peep-bp');
    expect(text({ ...DEFAULT_SETTINGS, mode: 'ps' }).map((i) => i.id)).toContain('ps-no-effort');
    expect(text(vc(), { ...p, disconnected: true }).map((i) => i.id)).toContain('disconnected');
    expect(text(vc(), { ...p, leak: 0.02 }).map((i) => i.id)).toContain('leak');
    // a scenario hides the mechanics
    const hidden = describeState({ patient: p, settings: vc(), breath: steadyState(p, vc()).breath, revealMechanics: false });
    expect(hidden.map((i) => i.id)).not.toContain('time-constant');
  });
});

describe('numerical behaviour', () => {
  it('normalises settings into their ranges and keeps time to breathe out', () => {
    const wild = normalizeSettings({ mode: 'vc', rate: 400, tidalVolumeMl: 5000, inspiratoryPressure: -3, peep: 99, fio2: 3, inspiratoryTime: 30, pauseTime: 9, triggerSensitivity: NaN });
    expect(wild.rate).toBe(SETTING_RANGES.rate.max);
    expect(wild.tidalVolumeMl).toBe(SETTING_RANGES.tidalVolumeMl.max);
    expect(wild.inspiratoryPressure).toBe(SETTING_RANGES.inspiratoryPressure.min);
    expect(wild.peep).toBe(SETTING_RANGES.peep.max);
    expect(wild.fio2).toBe(1);
    expect(wild.triggerSensitivity).toBe(SETTING_RANGES.triggerSensitivity.def);
    expect(wild.cycleTime - wild.inspiratoryTime).toBeGreaterThanOrEqual(0.25 - 1e-9);
    expect(wild.flow).toBeLessThanOrEqual(2 + 1e-9);
  });

  it('stays finite and bounded across the allowed settings grid', () => {
    const modes: VentMode[] = ['vc', 'pc', 'ps'];
    const R = PATIENT_RANGES;
    const S = SETTING_RANGES;
    let runs = 0;
    for (const mode of modes) {
      for (const compliance of [R.compliance.min, 60, R.compliance.max]) {
        for (const resistance of [R.rInsp.min, 15, R.rInsp.max]) {
          for (const rate of [S.rate.min, 18, S.rate.max]) {
            for (const big of [false, true]) {
              for (const ti of [S.inspiratoryTime.min, S.inspiratoryTime.max]) {
                for (const effort of [0, 20]) {
                  const patient: Patient = {
                    ...normal(), compliance, rInsp: resistance, rExp: resistance, effortRate: effort ? 30 : 0, effortStrength: effort,
                    leak: big ? R.leak.max : 0,
                  };
                  const settings: VentSettings = {
                    mode, rate,
                    tidalVolumeMl: big ? S.tidalVolumeMl.max : S.tidalVolumeMl.min,
                    inspiratoryPressure: big ? S.inspiratoryPressure.max : S.inspiratoryPressure.min,
                    peep: big ? S.peep.max : S.peep.min,
                    fio2: 0.4, inspiratoryTime: ti, pauseTime: big ? S.pauseTime.max : 0,
                    triggerSensitivity: big ? S.triggerSensitivity.max : S.triggerSensitivity.min,
                  };
                  const sim = new VentilatorSim(patient, settings);
                  let bad = '';
                  sim.requestInspiratoryHold(2);
                  sim.advance(30, (x) => {
                    if (!isFinite(x.paw) || !isFinite(x.flow) || !isFinite(x.volume) || !isFinite(x.palv)) bad = 'not finite';
                    else if (x.paw > RELIEF_PRESSURE + 1e-6 || x.paw < -25) bad = `paw ${x.paw}`;
                    else if (Math.abs(x.flow) > (RELIEF_PRESSURE + 20) / R.rExp.min) bad = `flow ${x.flow}`;
                    else if (x.palv > RELIEF_PRESSURE + 1e-6 || x.palv < -25) bad = `palv ${x.palv}`;
                    else if (Math.abs(x.volume) > 12000) bad = `volume ${x.volume}`;
                  });
                  sim.requestExpiratoryHold(2);
                  sim.advance(15);
                  expect(bad, JSON.stringify({ mode, compliance, resistance, rate, big, ti, effort })).toBe('');
                  for (const b of sim.breaths) {
                    expect(isFinite(b.peakPressure) && isFinite(b.meanAirwayPressure) && isFinite(b.minuteVentilation) && isFinite(b.totalPeep)).toBe(true);
                    expect(b.vtExhaledMl).toBeGreaterThanOrEqual(0);
                    expect(b.autoPeep).toBeGreaterThanOrEqual(0);
                  }
                  runs++;
                }
              }
            }
          }
        }
      }
    }
    expect(runs).toBe(3 * 3 * 3 * 3 * 2 * 2 * 2);
  });

  it('is deterministic: the same inputs give the same samples', () => {
    const p: Patient = { ...presetPatient('obstructive'), effortRate: 18, effortStrength: 6, leak: 0.01 };
    const s = vc({ rate: 20, pauseTime: 0.2 });
    const a = simulate(p, s, 25);
    const b = simulate(p, s, 25);
    expect(a.samples.length).toBe(Math.round(25 / DT));
    expect(JSON.stringify(a.samples)).toBe(JSON.stringify(b.samples));
    expect(JSON.stringify(a.breaths)).toBe(JSON.stringify(b.breaths));
    // stepping in pieces is the same as stepping in one go
    const sim = new VentilatorSim(p, s);
    sim.advance(10); sim.advance(15);
    expect(JSON.stringify(sim.breaths)).toBe(JSON.stringify(a.breaths));
  });
});

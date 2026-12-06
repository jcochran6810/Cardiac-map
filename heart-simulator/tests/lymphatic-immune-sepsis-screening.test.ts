import { describe, expect, it } from 'vitest';
import {
  CASE_BY_ID, GENERAL_LESSONS, JUDGEMENTS, MODEL_LIMITS, NEWS2_BANDS, NEWS2_FLAG_AT, NEWS2_RESP_BANDS, NEWS2_SPO2_SCALE2_LOW_BANDS,
  NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS, NEWS2_TEMP_BANDS, POINTS_JUDGEMENT, PRIORITY_IDS, PRIORITY_WHY, QSOFA_IDS,
  RELATED_PAGES, RULE_IDS, RULE_NOTES, RULE_SOURCE, SEPSIS_CASES, SIRS_IDS, SOURCES, STORAGE_KEY,
  describeBands, flagsOf, gradeCase, gradePriorities, gradeScreen, maxPointsOf, news2, news2BandOf, news2ConsciousnessPoints, news2OxygenPoints,
  news2PulsePoints, news2RespPoints, news2Spo2Points, news2SystolicPoints, news2TempPoints, parseBest, qsofa, recordBest, screen, sirs,
  tallyRules, toFahrenheit,
  type Observations, type PriorityId, type QsofaCriterionId, type SirsCriterionId,
} from '@/systems/lymphatic-immune/lib/sepsisScreening';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

/** an unremarkable adult: no rule should count anything */
const NORMAL: Observations = {
  tempC: 37.0, heartRate: 72, respRate: 14, systolic: 124, diastolic: 78, spo2: 98, onOxygen: false, spo2Scale: 1,
  consciousness: 'alert', gcs: 15, wbc: 7.5, bandsPercent: null, paco2: null, lactate: null,
};
const withObs = (o: Partial<Observations>): Observations => ({ ...NORMAL, ...o });
const met = <Id extends string>(r: { criteria: { id: Id; met: boolean | null }[] }) => r.criteria.filter((c) => c.met === true).map((c) => c.id);

describe('SIRS criteria (ACCP/SCCM 1992)', () => {
  it('counts nothing in a normal adult', () => {
    const r = sirs(NORMAL);
    expect(r.score).toBe(0);
    expect(r.positive).toBe(false);
    expect(r.incomplete).toBe(false);
  });
  it('uses strict limits: 38.0, 36.0, 90, 20, 12 and 4 are not met; just beyond them is', () => {
    expect(sirs(withObs({ tempC: 38.0, heartRate: 90, respRate: 20, wbc: 12 })).score).toBe(0);
    expect(sirs(withObs({ tempC: 36.0, wbc: 4 })).score).toBe(0);
    expect(met(sirs(withObs({ tempC: 38.1 })))).toEqual(['temperature']);
    expect(met(sirs(withObs({ tempC: 35.9 })))).toEqual(['temperature']);
    expect(met(sirs(withObs({ heartRate: 91 })))).toEqual(['heart-rate']);
    expect(met(sirs(withObs({ respRate: 21 })))).toEqual(['breathing']);
    expect(met(sirs(withObs({ wbc: 12.1 })))).toEqual(['white-cells']);
    expect(met(sirs(withObs({ wbc: 3.9 })))).toEqual(['white-cells']);
  });
  it('accepts the alternative limbs: PaCO2 below 32 mmHg, or more than 10% immature forms', () => {
    expect(met(sirs(withObs({ respRate: 16, paco2: 31 })))).toEqual(['breathing']);
    expect(met(sirs(withObs({ respRate: 16, paco2: 32 })))).toEqual([]);
    expect(met(sirs(withObs({ wbc: 8, bandsPercent: 11 })))).toEqual(['white-cells']);
    expect(met(sirs(withObs({ wbc: 8, bandsPercent: 10 })))).toEqual([]);
  });
  it('is positive at two criteria, and marks a missing white cell count as incomplete, not met', () => {
    expect(sirs(withObs({ heartRate: 100 })).positive).toBe(false);
    expect(sirs(withObs({ heartRate: 100, respRate: 24 })).positive).toBe(true);
    const r = sirs(withObs({ heartRate: 100, wbc: null }));
    expect(r.incomplete).toBe(true);
    expect(r.criteria.filter((c) => c.id === 'white-cells')[0].met).toBeNull();
    expect(r.score).toBe(1);
  });
});

describe('qSOFA (Sepsis-3)', () => {
  it('uses inclusive limits: 22 breaths and 100 mmHg are met, 21 and 101 are not; GCS below 15 is altered', () => {
    expect(qsofa(NORMAL).score).toBe(0);
    expect(met(qsofa(withObs({ respRate: 22 })))).toEqual(['resp-rate']);
    expect(met(qsofa(withObs({ respRate: 21 })))).toEqual([]);
    expect(met(qsofa(withObs({ systolic: 100 })))).toEqual(['systolic']);
    expect(met(qsofa(withObs({ systolic: 101 })))).toEqual([]);
    expect(met(qsofa(withObs({ gcs: 14 })))).toEqual(['mentation']);
  });
  it('is positive at two of three', () => {
    expect(qsofa(withObs({ respRate: 24 })).positive).toBe(false);
    expect(qsofa(withObs({ respRate: 24, systolic: 96 })).positive).toBe(true);
    expect(qsofa(withObs({ respRate: 24, systolic: 96, gcs: 13 })).score).toBe(3);
  });
});

describe('NEWS2 (Royal College of Physicians 2017)', () => {
  it('scores respiratory rate by the published bands', () => {
    expect([8, 9, 11, 12, 20, 21, 24, 25].map(news2RespPoints)).toEqual([3, 1, 1, 0, 0, 2, 2, 3]);
  });
  it('scores oxygen saturation on scale 1', () => {
    expect([91, 92, 93, 94, 95, 96, 100].map((s) => news2Spo2Points(s, 1, false))).toEqual([3, 2, 2, 1, 1, 0, 0]);
    // scale 1 does not depend on whether oxygen is given (that is scored separately)
    expect(news2Spo2Points(97, 1, true)).toBe(0);
  });
  it('scores oxygen saturation on scale 2: low values, the 88–92% target, and too high on oxygen', () => {
    expect([83, 84, 85, 86, 87, 88, 92].map((s) => news2Spo2Points(s, 2, true))).toEqual([3, 2, 2, 1, 1, 0, 0]);
    expect([93, 94, 95, 96, 97, 100].map((s) => news2Spo2Points(s, 2, true))).toEqual([1, 1, 2, 2, 3, 3]);
    expect([93, 97, 100].map((s) => news2Spo2Points(s, 2, false))).toEqual([0, 0, 0]);
  });
  it('scores blood pressure, pulse, temperature, consciousness and oxygen by the published bands', () => {
    expect([90, 91, 100, 101, 110, 111, 219, 220].map(news2SystolicPoints)).toEqual([3, 2, 2, 1, 1, 0, 0, 3]);
    expect([40, 41, 50, 51, 90, 91, 110, 111, 130, 131].map(news2PulsePoints)).toEqual([3, 1, 1, 0, 0, 1, 1, 2, 2, 3]);
    expect([35.0, 35.1, 36.0, 36.1, 38.0, 38.1, 39.0, 39.1].map(news2TempPoints)).toEqual([3, 1, 1, 0, 0, 1, 1, 2]);
    expect(news2ConsciousnessPoints('alert')).toBe(0);
    expect((['confusion', 'voice', 'pain', 'unresponsive'] as const).map(news2ConsciousnessPoints)).toEqual([3, 3, 3, 3]);
    expect([news2OxygenPoints(false), news2OxygenPoints(true)]).toEqual([0, 2]);
  });
  it('adds seven parts and bands the aggregate: 0–4 low, a single 3 low-medium, 5–6 medium, 7 or more high', () => {
    const r = news2(NORMAL);
    expect(r.parts.length).toBe(7);
    expect(r.total).toBe(0);
    expect(r.band).toBe('low');
    expect(r.flags).toBe(false);
    expect(news2BandOf(4, false)).toBe('low');
    expect(news2BandOf(3, true)).toBe('low-medium');
    expect(news2BandOf(5, false)).toBe('medium');
    expect(news2BandOf(6, true)).toBe('medium');
    expect(news2BandOf(7, false)).toBe('high');
    // one parameter in the red band flags in this trainer even though the aggregate is below the cut-off
    const confused = news2(withObs({ consciousness: 'confusion', gcs: 14 }));
    expect(confused.total).toBe(3);
    expect(confused.band).toBe('low-medium');
    expect(confused.flags).toBe(true);
    expect(news2(withObs({ respRate: 22, heartRate: 112, tempC: 38.4 })).total).toBe(NEWS2_FLAG_AT);
  });
  it('the total always equals the sum of the parts', () => {
    SEPSIS_CASES.forEach((c) => {
      const r = news2(c.obs);
      expect(r.total, c.id).toBe(r.parts.reduce((s, p) => s + p.points, 0));
      expect(r.parts.every((p) => p.points >= 0 && p.points <= 3), c.id).toBe(true);
    });
  });
});

describe('synthetic cases', () => {
  // what each rule does with each case: SIRS score, qSOFA score, NEWS2 total. Pinned so that an edit to a case's
  // observations cannot silently change what the feedback text says.
  const EXPECTED: Record<string, [number, number, number]> = {
    'older-adult-no-fever': [2, 2, 8],
    'beta-blocker-pneumonia': [2, 0, 7],
    'neutropenic-looks-well': [1, 0, 0],
    'postoperative-cold-shock': [4, 3, 16],
    'clot-not-infection': [2, 1, 6],
    'young-adult-flu': [2, 0, 2],
    'immunosuppressed-leg': [1, 1, 3],
    'bleeding-after-surgery': [3, 2, 6],
    'copd-chest-infection': [4, 1, 7],
  };
  it('have unique ids, all three settings and all three teaching answers', () => {
    const ids = SEPSIS_CASES.map((c) => c.id);
    expect(ids.slice().sort()).toEqual(Object.keys(EXPECTED).sort());
    expect(Object.keys(CASE_BY_ID).length).toBe(ids.length);
    (['prehospital', 'emergency', 'ward'] as const).forEach((s) => expect(SEPSIS_CASES.some((c) => c.setting === s), s).toBe(true));
    JUDGEMENTS.forEach((j) => expect(SEPSIS_CASES.some((c) => c.answer === j), j).toBe(true));
  });
  it('score as the feedback text says', () => {
    SEPSIS_CASES.forEach((c) => {
      const s = screen(c.obs);
      expect([s.sirs.score, s.qsofa.score, s.news2.total], c.id).toEqual(EXPECTED[c.id]);
    });
  });
  it('are physiologically plausible and complete', () => {
    SEPSIS_CASES.forEach((c) => {
      const o = c.obs;
      expect(o.tempC > 33 && o.tempC < 41.5, c.id).toBe(true);
      expect(o.heartRate > 35 && o.heartRate < 180, c.id).toBe(true);
      expect(o.respRate > 6 && o.respRate < 45, c.id).toBe(true);
      expect(o.systolic > o.diastolic && o.diastolic > 30, c.id).toBe(true);
      expect(o.spo2 > 75 && o.spo2 <= 100, c.id).toBe(true);
      expect(o.gcs >= 3 && o.gcs <= 15, c.id).toBe(true);
      // the two descriptions of mental state agree
      expect(o.consciousness === 'alert', c.id).toBe(o.gcs === 15);
      // scale 2 only where the story gives a prescribed 88–92% target
      if (o.spo2Scale === 2) expect(c.history, c.id).toContain('88–92%');
      expect(c.history.length, c.id).toBeGreaterThan(80);
      expect(c.lookAndFeel.length, c.id).toBeGreaterThan(30);
      expect(c.lessons.length, c.id).toBeGreaterThanOrEqual(3);
      expect(c.rulesLesson.length, c.id).toBeGreaterThan(60);
      PRIORITY_IDS.forEach((p) => expect(c.priorities[p].why.length, `${c.id} ${p}`).toBeGreaterThan(20));
    });
  });
  it('the priority scripts match the teaching answer', () => {
    SEPSIS_CASES.forEach((c) => {
      const v = (p: PriorityId) => c.priorities[p].verdict;
      if (c.answer === 'act') {
        (['senior-review', 'cultures', 'lactate', 'antibiotics'] as PriorityId[]).forEach((p) => expect(v(p), `${c.id} ${p}`).toBe('needed'));
        expect(v('other-cause'), c.id).not.toBe('needed');
      } else {
        (['cultures', 'antibiotics'] as PriorityId[]).forEach((p) => expect(v(p), `${c.id} ${p}`).toBe('not-now'));
        expect(v('other-cause'), c.id).toBe(c.answer === 'other' ? 'needed' : 'not-now');
      }
      // fluid is never scripted as needed without low pressure
      if (v('fluids') === 'needed') expect(c.obs.systolic, c.id).toBeLessThanOrEqual(90);
    });
  });
  it('give no drug doses, fluid volumes or named antibiotics', () => {
    const all = JSON.stringify([SEPSIS_CASES, PRIORITY_WHY, GENERAL_LESSONS, RULE_NOTES, MODEL_LIMITS]);
    expect(all).not.toMatch(/\d\s*(mg|mcg|micrograms?|g\/kg|mL|ml|litres?|liters?|units)\b/);
    expect(all).not.toMatch(/\bmL\/kg|ml\/kg\b/);
    expect(all.toLowerCase()).not.toMatch(/cillin|ceftriaxone|cef[a-z]+|meropenem|vancomycin|gentamicin|tazobactam|floxacin|mycin\b/);
  });
  it('every link in the text is a known id, and every cited source is in the register', () => {
    const texts: string[] = GENERAL_LESSONS.concat(MODEL_LIMITS);
    RULE_IDS.forEach((r) => RULE_NOTES[r].forEach((t) => texts.push(t)));
    PRIORITY_IDS.forEach((p) => texts.push(PRIORITY_WHY[p]));
    SEPSIS_CASES.forEach((c) => {
      texts.push(c.history, c.lookAndFeel, c.answerWhy, c.rulesLesson);
      c.lessons.forEach((t) => texts.push(t));
      c.otherResults.forEach((t) => texts.push(t));
      PRIORITY_IDS.forEach((p) => texts.push(c.priorities[p].why));
      c.links.forEach((id) => expect(knownId(id), `${c.id} → ${id}`).toBe(true));
    });
    texts.forEach((t) => {
      expect(markupErrors(t), t).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in "${t.slice(0, 50)}"`).toBe(true));
    });
    RELATED_PAGES.forEach((id) => expect(knownId(id), id).toBe(true));
    SOURCES.forEach((id) => expect(SOURCE_BY_ID[id], id).toBeTruthy());
    RULE_IDS.forEach((r) => { const s = RULE_SOURCE[r]; if (s) expect(SOURCE_BY_ID[s], s).toBeTruthy(); });
  });
});

describe('what each rule catches and misses in the case set', () => {
  it('every rule misses at least one septic case and raises at least one false alarm, and each case is counted once', () => {
    const tally = tallyRules(SEPSIS_CASES);
    expect(tally.map((t) => t.rule)).toEqual(RULE_IDS);
    tally.forEach((t) => {
      expect(t.caught.length + t.missed.length + t.falseAlarms.length + t.quiet.length, t.rule).toBe(SEPSIS_CASES.length);
      expect(t.missed.length, t.rule).toBeGreaterThan(0);
      expect(t.falseAlarms.length, t.rule).toBeGreaterThan(0);
      expect(t.caught.length, t.rule).toBeGreaterThan(0);
    });
    // qSOFA misses more of the septic cases than NEWS2 does (the point of the beta-blocker and COPD cases)
    const by = (r: string) => tally.filter((t) => t.rule === r)[0];
    expect(by('qsofa').missed.length).toBeGreaterThan(by('news2').missed.length);
    expect(by('sirs').falseAlarms).toContain('young-adult-flu');
    expect(by('qsofa').missed).toContain('beta-blocker-pneumonia');
    SEPSIS_CASES.forEach((c) => {
      if (c.id === 'neutropenic-looks-well' || c.id === 'immunosuppressed-leg') {
        expect(flagsOf(screen(c.obs)), c.id).toEqual({ sirs: false, qsofa: false, news2: false });
      }
    });
  });
});

describe('grading', () => {
  const perfect = (id: string) => {
    const c = CASE_BY_ID[id];
    const s = screen(c.obs);
    return {
      screen: { sirs: met(s.sirs) as SirsCriterionId[], qsofa: met(s.qsofa) as QsofaCriterionId[], news2Band: s.news2.band },
      judgement: c.answer,
      priorities: PRIORITY_IDS.filter((p) => c.priorities[p].verdict === 'needed'),
    };
  };
  it('a perfect answer earns every point in every case, and an empty one never does', () => {
    SEPSIS_CASES.forEach((c) => {
      const g = gradeCase(c, perfect(c.id));
      expect(g.points, c.id).toBe(g.maxPoints);
      expect(g.maxPoints, c.id).toBe(maxPointsOf(c));
      const empty = gradeCase(c, { screen: { sirs: [], qsofa: [], news2Band: null }, judgement: null, priorities: [] });
      expect(empty.points, c.id).toBeLessThan(empty.maxPoints);
      expect(empty.judgementRight, c.id).toBe(false);
    });
  });
  it('the screening grade names the criteria that were ticked wrongly', () => {
    const c = CASE_BY_ID['beta-blocker-pneumonia'];
    // ticking heart rate (84: not met) and leaving temperature (38.4: met) are both errors
    const g = gradeScreen(c.obs, { sirs: ['heart-rate', 'breathing'], qsofa: [], news2Band: 'medium' });
    expect(g.sirsWrong.slice().sort()).toEqual(['heart-rate', 'temperature']);
    expect(g.qsofaWrong).toEqual([]);
    expect(g.news2Right).toBe(false);
    expect(g.points).toBe(1);
    expect(g.maxPoints).toBe(3);
  });
  it('an unavailable measurement is expected to be left unticked', () => {
    const c = CASE_BY_ID['older-adult-no-fever'];
    expect(gradeScreen(c.obs, { sirs: ['heart-rate', 'breathing'], qsofa: ['resp-rate', 'mentation'], news2Band: 'high' }).points).toBe(3);
    expect(gradeScreen(c.obs, { sirs: ['heart-rate', 'breathing', 'white-cells'], qsofa: ['resp-rate', 'mentation'], news2Band: 'high' }).sirsWrong).toEqual(['white-cells']);
  });
  it('priorities: needed ones chosen and unsuitable ones left alone score; reasonable ones neither gain nor lose', () => {
    const c = CASE_BY_ID['clot-not-infection'];
    const good = gradePriorities(c, ['senior-review', 'other-cause']);
    expect(good.points).toBe(good.maxPoints);
    const withReasonable = gradePriorities(c, ['senior-review', 'other-cause', 'lactate']);
    expect(withReasonable.points).toBe(good.points);
    const everything = gradePriorities(c, PRIORITY_IDS);
    expect(everything.points).toBe(2);
    expect(everything.items.filter((i) => i.outcome === 'chosen-not-now').map((i) => i.id).sort()).toEqual(['antibiotics', 'cultures', 'fluids', 'source-control', 'urine-output']);
    const nothing = gradePriorities(c, []);
    expect(nothing.items.filter((i) => i.outcome === 'missed-needed').map((i) => i.id).sort()).toEqual(['other-cause', 'senior-review']);
    expect(nothing.items.length).toBe(PRIORITY_IDS.length);
  });
  it('ticking every priority is not a winning strategy in the non-septic cases', () => {
    SEPSIS_CASES.filter((c) => c.answer !== 'act').forEach((c) => {
      const g = gradePriorities(c, PRIORITY_IDS);
      expect(g.points, c.id).toBeLessThan(g.maxPoints);
    });
  });
  it('the judgement is worth its points only when it matches', () => {
    const c = CASE_BY_ID['young-adult-flu'];
    const right = gradeCase(c, perfect(c.id));
    const wrong = gradeCase(c, { ...perfect(c.id), judgement: 'act' });
    expect(right.points - wrong.points).toBe(POINTS_JUDGEMENT);
  });
});

describe('helpers and stored practice state', () => {
  it('converts temperature for display', () => {
    expect(toFahrenheit(37)).toBe(98.6);
    expect(toFahrenheit(38)).toBe(100.4);
    expect(toFahrenheit(36)).toBe(96.8);
  });
  it('writes a scoring table in words', () => {
    expect(describeBands(NEWS2_RESP_BANDS)).toBe('8 or less: 3; 9–11: 1; 12–20: 0; 21–24: 2; 25 or more: 3');
    expect(describeBands(NEWS2_TEMP_BANDS, 0.1)).toBe('35.0 or less: 3; 35.1–36.0: 1; 36.1–38.0: 0; 38.1–39.0: 1; 39.1 or more: 2');
    expect(describeBands(NEWS2_SPO2_SCALE2_ON_OXYGEN_BANDS, 1, 93)).toBe('93–94: 1; 95–96: 2; 97 or more: 3');
    expect(describeBands(NEWS2_SPO2_SCALE2_LOW_BANDS)).toBe('83 or less: 3; 84–85: 2; 86–87: 1; 88–92: 0');
  });
  it('the fixed lists are complete', () => {
    expect(SIRS_IDS.length).toBe(4);
    expect(QSOFA_IDS.length).toBe(3);
    expect(NEWS2_BANDS.length).toBe(4);
    expect(PRIORITY_IDS.length).toBe(8);
    expect(STORAGE_KEY).toBe('cardiosim.lymphatic-immune.sepsisScreening');
  });
  it('parseBest keeps only known cases with possible scores and survives bad input', () => {
    const id = SEPSIS_CASES[0].id;
    const max = maxPointsOf(SEPSIS_CASES[0]);
    expect(parseBest(null)).toEqual({});
    expect(parseBest('not json')).toEqual({});
    expect(parseBest('[1,2]')).toEqual({});
    expect(parseBest(JSON.stringify({ [id]: max, nope: 3, [SEPSIS_CASES[1].id]: 999, [SEPSIS_CASES[2].id]: 'x' }))).toEqual({ [id]: max });
  });
  it('recordBest only ever raises a score and ignores unknown cases', () => {
    const id = SEPSIS_CASES[0].id;
    const a = recordBest({}, id, 4);
    expect(a).toEqual({ [id]: 4 });
    expect(recordBest(a, id, 3)).toBe(a);
    expect(recordBest(a, id, 6)).toEqual({ [id]: 6 });
    expect(recordBest(a, 'nope', 6)).toBe(a);
  });
});

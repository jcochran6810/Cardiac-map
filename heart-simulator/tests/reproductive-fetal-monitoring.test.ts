import { describe, expect, it } from 'vitest';
import {
  ABRUPT_ONSET_LIMIT_S, ACCELERATION_MIN_DURATION_S, ACCELERATION_MIN_RISE, CONTRACTIONS_MAX, DECELERATION_MIN_DEPTH, DECELERATION_TEACHING,
  EXPLORE_DEFAULT, FEATURE_TEACHING, FHR_AXIS_MAX, FHR_AXIS_MIN, FHR_GRID_MAJOR_BPM, FHR_GRID_MINOR_BPM, INTRO, LATE_LAG_S, MODEL_LIMITS,
  PAPER_BPM_PER_CM, PAPER_CM_PER_MINUTE, PRACTICE_STRIPS, PROLONGED_MAX_DURATION_S, TIME_GRID_MINOR_S,
  PROLONGED_MIN_DURATION_S, SAMPLE_STEP_S, SCOPE_NOTE, SOURCES, STEPS, STRIP_SECONDS, VARIABILITY_DRAWN_AMPLITUDE, VARIABLE_MIN_DURATION_S,
  classifyBaseline, classifyContractions, classifyVariability, clock, describeStrip, descriptionComplete, explainStep, generateStrip,
  markDescription, measureVariability, normalizeParams, onsetKind, optionLabel, roundBaseline, seededRandom, summarizeTrace,
  type DecelerationType, type Description, type Strip, type StripParams, type Variability,
} from '@/systems/reproductive/lib/fetalMonitoring';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const base: StripParams = { baseline: 140, variability: 'moderate', accelerations: false, deceleration: 'none', contractionsPer10: 4, seed: 11 };
const make = (over: Partial<StripParams>): Strip => generateStrip({ ...base, ...over });
const VARIABILITIES: Variability[] = ['absent', 'minimal', 'moderate', 'marked'];
const DECELS: DecelerationType[] = ['none', 'early', 'variable', 'late', 'prolonged'];
const SEEDS = [1, 2, 3, 17, 99, 12345];
const indexOfMin = (strip: Strip, from: number, to: number) => {
  let best = -1;
  for (let i = 0; i < strip.t.length; i++) if (strip.t[i] >= from && strip.t[i] <= to && (best < 0 || strip.fhr[i] < strip.fhr[best])) best = i;
  return best;
};

describe('single-feature classification', () => {
  it('baseline bands use 110 and 160 as the edges of normal', () => {
    expect(classifyBaseline(105)).toBe('bradycardia');
    expect(classifyBaseline(110)).toBe('normal');
    expect(classifyBaseline(160)).toBe('normal');
    expect(classifyBaseline(165)).toBe('tachycardia');
    expect(roundBaseline(142)).toBe(140);
    expect(roundBaseline(143)).toBe(145);
  });
  it('variability bands: absent, up to 5, 6 to 25, above 25', () => {
    expect(classifyVariability(0)).toBe('absent');
    expect(classifyVariability(3)).toBe('minimal');
    expect(classifyVariability(5)).toBe('minimal');
    expect(classifyVariability(6)).toBe('moderate');
    expect(classifyVariability(25)).toBe('moderate');
    expect(classifyVariability(26)).toBe('marked');
    for (const v of VARIABILITIES) expect(classifyVariability(VARIABILITY_DRAWN_AMPLITUDE[v]), v).toBe(v);
  });
  it('contraction bands: more than five in ten minutes is the top band', () => {
    expect(classifyContractions(0)).toBe('none');
    expect(classifyContractions(1)).toBe('up-to-5');
    expect(classifyContractions(5)).toBe('up-to-5');
    expect(classifyContractions(6)).toBe('more-than-5');
  });
  it('abrupt means under 30 seconds from onset to lowest point', () => {
    expect(onsetKind(ABRUPT_ONSET_LIMIT_S - 1)).toBe('abrupt');
    expect(onsetKind(ABRUPT_ONSET_LIMIT_S)).toBe('gradual');
  });
});

describe('strip generation', () => {
  it('is deterministic for a seed and changes with the seed', () => {
    const a = make({ variability: 'moderate', deceleration: 'variable' });
    const b = make({ variability: 'moderate', deceleration: 'variable' });
    expect(a.fhr).toEqual(b.fhr);
    expect(a.toco).toEqual(b.toco);
    expect(make({ seed: 12 }).fhr).not.toEqual(a.fhr);
    const r1 = seededRandom(5), r2 = seededRandom(5);
    for (let i = 0; i < 20; i++) { const v = r1(); expect(v).toBe(r2()); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
  it('the grid is the North American paper convention: 30 to 240 beats per minute, small squares of 10 seconds by 10 beats', () => {
    // 3 cm per minute and 30 beats per minute to the centimetre; a heavy line every minute and every 30 beats per minute
    expect(FHR_AXIS_MIN).toBe(30);
    expect(FHR_AXIS_MAX).toBe(240);
    expect(FHR_GRID_MAJOR_BPM).toBe(30);
    expect(FHR_GRID_MINOR_BPM).toBe(10);
    expect(TIME_GRID_MINOR_S).toBe(10);
    expect(PAPER_CM_PER_MINUTE).toBe(3);
    expect(PAPER_BPM_PER_CM).toBe(30);
    // the numbered lines are 30, 60, ... 240, so the normal baseline limits are not numbered lines but sit between them
    const numbered: number[] = [];
    for (let r = FHR_AXIS_MIN; r <= FHR_AXIS_MAX; r += FHR_GRID_MAJOR_BPM) numbered.push(r);
    expect(numbered).toEqual([30, 60, 90, 120, 150, 180, 210, 240]);
    expect(60 / TIME_GRID_MINOR_S).toBe(6);
    expect(MODEL_LIMITS.join(' ')).toMatch(/3 centimetres per minute, heart rate 30 to 240/);
  });
  it('covers ten minutes at the sample step, with values inside the grid', () => {
    for (const d of DECELS) for (const v of VARIABILITIES) {
      const s = make({ deceleration: d, variability: v, baseline: 100, accelerations: true });
      const hi = make({ deceleration: d, variability: v, baseline: 180, accelerations: true });
      expect(s.t.length).toBe(STRIP_SECONDS / SAMPLE_STEP_S + 1);
      expect(s.t[s.t.length - 1]).toBe(STRIP_SECONDS);
      expect(s.fhr.length).toBe(s.t.length);
      expect(s.toco.length).toBe(s.t.length);
      for (const strip of [s, hi]) {
        // strictly inside: nothing is flattened against the edge of the grid
        expect(Math.min(...strip.fhr), `${d} ${v}`).toBeGreaterThan(FHR_AXIS_MIN);
        expect(Math.max(...strip.fhr), `${d} ${v}`).toBeLessThan(FHR_AXIS_MAX);
        expect(Math.min(...strip.toco)).toBeGreaterThanOrEqual(0);
        expect(Math.max(...strip.toco)).toBeLessThanOrEqual(100);
      }
    }
  });
  it('draws the number of contractions asked for, in order and without overlap', () => {
    for (let n = 0; n <= CONTRACTIONS_MAX; n++) for (const seed of SEEDS) {
      const s = make({ contractionsPer10: n, seed });
      expect(s.contractions.length).toBe(n);
      expect(s.truth.contractions).toBe(classifyContractions(n));
      for (let i = 0; i < n; i++) {
        expect(s.contractions[i].start).toBeGreaterThanOrEqual(0);
        expect(s.contractions[i].end).toBeLessThanOrEqual(STRIP_SECONDS);
        if (i > 0) expect(s.contractions[i].start, `n=${n} seed=${seed}`).toBeGreaterThanOrEqual(s.contractions[i - 1].end);
      }
      // the contraction trace really peaks where the contraction is listed
      for (const c of s.contractions) expect(s.toco[Math.round(c.peak / SAMPLE_STEP_S)]).toBeGreaterThan(60);
    }
    expect(Math.max(...make({ contractionsPer10: 0 }).toco)).toBeLessThan(15);
  });
  it('the measured width of the baseline falls in the band that was asked for', () => {
    for (const v of VARIABILITIES) for (const d of DECELS) for (const seed of SEEDS) {
      const s = make({ variability: v, deceleration: d, accelerations: true, seed });
      expect(classifyVariability(measureVariability(s)), `${v} ${d} seed=${seed}`).toBe(v);
      expect(s.truth.variability).toBe(v);
    }
    expect(measureVariability(make({ variability: 'absent' }))).toBe(0);
  });
  it('accelerations meet the definition, sit clear of decelerations, and are reported as drawn', () => {
    const s = make({ accelerations: true, variability: 'absent' });
    expect(s.accelerations.length).toBeGreaterThan(0);
    expect(s.truth.accelerations).toBe('present');
    for (const a of s.accelerations) {
      expect(a.size).toBeGreaterThanOrEqual(ACCELERATION_MIN_RISE);
      expect(a.extreme - a.start).toBeLessThan(ABRUPT_ONSET_LIMIT_S);
      // time spent at least halfway up is a fair lower bound on its length
      const above = s.t.filter((time, i) => time > a.start && time < a.end && s.fhr[i] >= 140 + a.size / 2).length * SAMPLE_STEP_S;
      expect(above).toBeGreaterThanOrEqual(ACCELERATION_MIN_DURATION_S - 1);
      expect(s.fhr[Math.round(a.extreme / SAMPLE_STEP_S)]).toBeCloseTo(140 + a.size, 0);
    }
    expect(make({ accelerations: false }).truth.accelerations).toBe('absent');
    for (const d of DECELS) for (const n of [0, 3, 5, 7]) {
      const x = make({ accelerations: true, deceleration: d, contractionsPer10: n });
      for (const a of x.accelerations) for (const dec of x.decelerations) expect(a.end <= dec.start || a.start >= dec.end, `${d} n=${n}`).toBe(true);
      expect(x.truth.accelerations).toBe(x.accelerations.length > 0 ? 'present' : 'absent');
      if (x.accelerations.length === 0) expect(x.notes.join(' ')).toMatch(/No accelerations are drawn/);
    }
  });
  it('early decelerations are gradual and bottom out at the peak of the contraction', () => {
    const s = make({ deceleration: 'early', variability: 'absent' });
    expect(s.decelerations.length).toBe(s.contractions.length);
    s.contractions.forEach((c, i) => {
      const d = s.decelerations[i];
      expect(onsetKind(d.extreme - d.start)).toBe('gradual');
      expect(d.extreme).toBe(c.peak);
      // measured on the trace itself, not only in the event list
      expect(Math.abs(s.t[indexOfMin(s, c.start, c.end + 60)] - c.peak)).toBeLessThanOrEqual(1);
    });
    expect(s.truth.decelerations).toBe('early');
  });
  it('late decelerations are gradual, bottom out after the peak and recover after the contraction ends', () => {
    for (const n of [1, 4, 7]) {
      const s = make({ deceleration: 'late', variability: 'absent', contractionsPer10: n });
      expect(s.decelerations.length).toBe(n);
      s.contractions.forEach((c, i) => {
        const d = s.decelerations[i];
        expect(onsetKind(d.extreme - d.start)).toBe('gradual');
        expect(d.start).toBeGreaterThan(c.start);
        expect(d.extreme - c.peak).toBe(LATE_LAG_S);
        expect(d.end).toBeGreaterThan(c.end);
        if (d.extreme <= STRIP_SECONDS) expect(s.t[indexOfMin(s, c.start, Math.min(STRIP_SECONDS, d.end))] - c.peak).toBeGreaterThanOrEqual(LATE_LAG_S - 1);
      });
      expect(s.truth.decelerations).toBe('late');
    }
  });
  it('variable decelerations are abrupt, deep enough, of the right length, and differ from one another', () => {
    for (const seed of SEEDS) {
      const s = make({ deceleration: 'variable', variability: 'absent', seed });
      expect(s.decelerations.length).toBe(4);
      for (const d of s.decelerations) {
        expect(onsetKind(d.extreme - d.start)).toBe('abrupt');
        expect(d.size).toBeGreaterThanOrEqual(DECELERATION_MIN_DEPTH);
        expect(d.end - d.start).toBeGreaterThanOrEqual(VARIABLE_MIN_DURATION_S);
        expect(d.end - d.start).toBeLessThan(PROLONGED_MIN_DURATION_S);
        expect(140 - s.fhr[indexOfMin(s, d.start, d.end)]).toBeCloseTo(d.size, 0);
      }
      const offsets = s.decelerations.map((d, i) => d.start - s.contractions[i].start);
      expect(new Set(offsets).size, `seed=${seed}`).toBeGreaterThan(1);
    }
    // cord compression does not need a contraction: they are still drawn without any
    const alone = make({ deceleration: 'variable', contractionsPer10: 0 });
    expect(alone.decelerations.length).toBe(3);
    expect(alone.truth.decelerations).toBe('variable');
  });
  it('a prolonged deceleration is a single fall of 2 to 10 minutes', () => {
    for (const seed of SEEDS) {
      const s = make({ deceleration: 'prolonged', variability: 'absent', seed });
      expect(s.decelerations.length).toBe(1);
      const d = s.decelerations[0];
      expect(d.end - d.start).toBeGreaterThanOrEqual(PROLONGED_MIN_DURATION_S);
      expect(d.end - d.start).toBeLessThan(PROLONGED_MAX_DURATION_S);
      expect(d.end).toBeLessThanOrEqual(STRIP_SECONDS);
      const below = s.t.filter((_, i) => s.fhr[i] <= 140 - DECELERATION_MIN_DEPTH).length * SAMPLE_STEP_S;
      expect(below).toBeGreaterThanOrEqual(PROLONGED_MIN_DURATION_S);
      expect(s.truth.decelerations).toBe('prolonged');
    }
  });
  it('early and late decelerations are not drawn without contractions, and the strip says so', () => {
    for (const d of ['early', 'late'] as DecelerationType[]) {
      const s = make({ deceleration: d, contractionsPer10: 0 });
      expect(s.decelerations).toEqual([]);
      expect(s.truth.decelerations).toBe('none');
      expect(s.notes.join(' ')).toMatch(/no contractions/);
    }
  });
  it('out-of-range parameters are brought inside the model', () => {
    const p = normalizeParams({ baseline: 300, variability: 'moderate', accelerations: true, deceleration: 'none', contractionsPer10: 40, seed: 3.7 });
    expect(p.baseline).toBe(180);
    expect(p.contractionsPer10).toBe(CONTRACTIONS_MAX);
    expect(p.seed).toBe(3);
    expect(normalizeParams({ ...base, baseline: NaN, contractionsPer10: -2 }).baseline).toBe(140);
    expect(normalizeParams({ ...base, contractionsPer10: -2 }).contractionsPer10).toBe(0);
    expect(generateStrip({ ...base, baseline: 20 }).params.baseline).toBe(100);
  });
});

describe('marking a description', () => {
  const strip = make({ deceleration: 'late', variability: 'minimal', baseline: 170 });
  const right: Description = { ...strip.truth };
  it('a description equal to the generating parameters scores five of five', () => {
    const m = markDescription(strip, right);
    expect(m.correct).toBe(5);
    expect(m.total).toBe(5);
    expect(m.complete).toBe(true);
    expect(m.results.map((r) => r.step)).toEqual(['contractions', 'baseline', 'variability', 'accelerations', 'decelerations']);
  });
  it('each step is marked on its own, and a wrong step names the expected answer', () => {
    const m = markDescription(strip, { ...right, decelerations: 'early', baseline: 'normal' });
    expect(m.correct).toBe(3);
    const dec = m.results.filter((r) => r.step === 'decelerations')[0];
    expect(dec.correct).toBe(false);
    expect(dec.given).toBe('early');
    expect(dec.expected).toBe('late');
    expect(dec.expectedLabel).toBe(optionLabel('decelerations', 'late'));
    expect(dec.explanation).toMatch(/after the peak/);
    expect(m.results.filter((r) => r.step === 'baseline')[0].explanation).toMatch(/170 beats per minute/);
  });
  it('unanswered steps are not correct and the description is reported incomplete', () => {
    const m = markDescription(strip, { contractions: strip.truth.contractions });
    expect(m.complete).toBe(false);
    expect(m.correct).toBe(1);
    expect(m.results.filter((r) => !r.answered).length).toBe(4);
    expect(descriptionComplete({})).toBe(false);
    expect(descriptionComplete(right)).toBe(true);
  });
  it('gives a description only: no overall category and no action words anywhere in the output', () => {
    const banned = /category|categor(y|ies) (i|ii|iii)\b|normal trace|abnormal|pathological|suspicious|non-?reassuring|reassuring|deliver|caesarean|cesarean|call |urgent|emergency/i;
    for (const p of PRACTICE_STRIPS) {
      const s = generateStrip(p.params);
      const m = markDescription(s, { ...s.truth });
      expect(Object.keys(m).sort()).toEqual(['complete', 'correct', 'results', 'total']);
      const text = [describeStrip(s)].concat(m.results.map((r) => r.explanation), s.notes).join(' ');
      // "does not sort a strip into an overall category" in the scope note is the only place the word may appear
      expect(text, p.id).not.toMatch(banned);
    }
    expect(SCOPE_NOTE).toMatch(/does not sort a strip into an overall category/);
    expect(SCOPE_NOTE).toMatch(/trained staff and local guidelines/);
  });
  it('every explanation is a real sentence for every kind of strip', () => {
    for (const d of DECELS) for (const v of VARIABILITIES) {
      const s = make({ deceleration: d, variability: v, accelerations: d === 'none' });
      for (const step of STEPS) {
        const text = explainStep(s, step.id);
        expect(text.length, `${d} ${v} ${step.id}`).toBeGreaterThan(40);
        expect(text).not.toMatch(/undefined|NaN/);
      }
      expect(describeStrip(s)).not.toMatch(/undefined|NaN/);
    }
    expect(describeStrip(make({ deceleration: 'late', accelerations: false }))).toBe('4 contractions in 10 minutes; baseline about 140 beats per minute; moderate variability; no accelerations; 4 late decelerations, with every contraction.');
  });
});

describe('practice set, steps and teaching text', () => {
  it('the practice strips are distinct and every option of every step is the right answer at least once', () => {
    expect(new Set(PRACTICE_STRIPS.map((p) => p.id)).size).toBe(PRACTICE_STRIPS.length);
    expect(PRACTICE_STRIPS.length).toBeGreaterThanOrEqual(10);
    const truths = PRACTICE_STRIPS.map((p) => generateStrip(p.params).truth);
    for (const step of STEPS) for (const o of step.options) {
      expect(truths.some((t) => t[step.id] === o.value), `${step.id}: ${o.value}`).toBe(true);
    }
    // what a practice strip asks for is what it shows (nothing silently dropped)
    for (const p of PRACTICE_STRIPS) {
      const s = generateStrip(p.params);
      expect(s.params, p.id).toEqual(p.params);
      expect(s.notes, p.id).toEqual([]);
      expect(s.truth.decelerations, p.id).toBe(p.params.deceleration);
      expect(s.truth.accelerations, p.id).toBe(p.params.accelerations ? 'present' : 'absent');
    }
    expect(generateStrip(EXPLORE_DEFAULT).notes).toEqual([]);
  });
  it('the steps are in the order of a structured description, with unique labelled options', () => {
    expect(STEPS.map((s) => s.id)).toEqual(['contractions', 'baseline', 'variability', 'accelerations', 'decelerations']);
    for (const s of STEPS) {
      expect(s.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(s.options.map((o) => o.value)).size).toBe(s.options.length);
      for (const o of s.options) { expect(o.label.length).toBeGreaterThan(2); expect(o.hint.length).toBeGreaterThan(10); }
      expect(s.howToRead.length).toBeGreaterThan(30);
    }
  });
  it('teaching text exists for every answer, is valid markup and links only to known ids', () => {
    const texts: string[] = [INTRO, SCOPE_NOTE].concat(MODEL_LIMITS);
    for (const d of DECELS) {
      const teach = DECELERATION_TEACHING[d];
      expect(teach.title.length).toBeGreaterThan(5);
      expect(teach.physiology.length).toBeGreaterThan(0);
      texts.push(teach.shape, ...teach.physiology);
    }
    for (const step of STEPS) {
      if (step.id === 'decelerations') continue;
      const group = FEATURE_TEACHING[step.id] as Record<string, string>;
      for (const o of step.options) { expect(group[o.value], `${step.id}: ${o.value}`).toBeTruthy(); texts.push(group[o.value]); }
    }
    for (const text of texts) {
      expect(markupErrors(text), text).toEqual([]);
      for (const ref of refsIn(text)) expect(knownId(ref.targetId), ref.targetId).toBe(true);
    }
    expect(refsIn(INTRO).length).toBeGreaterThanOrEqual(3);
    expect(SOURCES.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
  });
  it('the text alternative lists the whole strip in windows without naming the answer', () => {
    const s = make({ deceleration: 'late', variability: 'absent' });
    const rows = summarizeTrace(s, 15);
    expect(rows.length).toBe(STRIP_SECONDS / 15);
    expect(rows[0].from).toBe(0);
    expect(rows[rows.length - 1].to).toBe(STRIP_SECONDS);
    for (const r of rows) expect(r.fhrLow).toBeLessThanOrEqual(r.fhrHigh);
    expect(rows.some((r) => r.contraction === 'near peak')).toBe(true);
    expect(rows.some((r) => r.contraction === 'resting')).toBe(true);
    expect(Math.min(...rows.map((r) => r.fhrLow))).toBe(120);
    expect(JSON.stringify(rows)).not.toMatch(/late|early|variable|prolonged/);
    expect(clock(0)).toBe('0:00');
    expect(clock(75)).toBe('1:15');
    expect(clock(600)).toBe('10:00');
  });
});

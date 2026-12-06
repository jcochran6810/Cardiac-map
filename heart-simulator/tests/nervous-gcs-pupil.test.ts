import { describe, expect, it } from 'vitest';
import {
  BRISK_CONSTRICTION, DILATED_FROM_MM, EMPTY_ANSWER, EMPTY_TALLY, GCS_CASES, GCS_COMPONENTS, GCS_LEVELS, GCS_MAX, GCS_TOTAL_MAX, GCS_TOTAL_MIN,
  HEAD_INJURY_BANDS, MIN_PUPIL_MM, PINPOINT_BELOW_MM, PUPIL_CHOICES, PUPIL_DRILLS, PUPIL_PATTERNS, SLUGGISH_CONSTRICTION, STORAGE_KEY, TRAPS,
  TRAP_IDS, UNEQUAL_FROM_MM,
  answerComplete, bestResponse, classifyPupils, componentFeedback, describePupils, formatGcs, gcsLabel, gcsTotal, gradeGcs, headInjuryBand,
  isValidGcsValue, parseTally, pupilDiameter, pupilResponse, pupilsEqual, recordGcs, recordPupil, responseMs, sizeDifferenceMm, tallySummary,
  type GcsScore, type PupilPair, type PupilPatternId,
} from '@/systems/nervous/lib/gcsPupil';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const pair = (r: number, rr: 'brisk' | 'sluggish' | 'fixed', l: number, lr: 'brisk' | 'sluggish' | 'fixed'): PupilPair =>
  ({ right: { restMm: r, reactivity: rr }, left: { restMm: l, reactivity: lr } });

describe('Glasgow Coma Scale scoring', () => {
  it('has the standard ranges: eye 1–4, verbal 1–5, motor 1–6, each level once, best first', () => {
    expect(GCS_MAX).toEqual({ eye: 4, verbal: 5, motor: 6 });
    for (const c of GCS_COMPONENTS) {
      const scores = GCS_LEVELS[c].map((l) => l.score);
      const expected: number[] = [];
      for (let s = GCS_MAX[c]; s >= 1; s--) expected.push(s);
      expect(scores, c).toEqual(expected);
      expect(GCS_LEVELS[c].every((l) => l.label.length > 2 && l.detail.length > 20), c).toBe(true);
    }
    expect(gcsLabel('motor', 6)).toBe('Obeys commands');
    expect(gcsLabel('motor', 3)).toBe('Abnormal flexion');
    expect(gcsLabel('motor', 2)).toBe('Extension');
    expect(gcsLabel('verbal', 4)).toBe('Confused');
    expect(gcsLabel('eye', 1)).toBe('None');
    expect(gcsLabel('verbal', 'NT')).toBe('Not testable');
  });

  it('totals run from 3 to 15', () => {
    expect(gcsTotal({ eye: 1, verbal: 1, motor: 1 })).toBe(GCS_TOTAL_MIN);
    expect(gcsTotal({ eye: 4, verbal: 5, motor: 6 })).toBe(GCS_TOTAL_MAX);
    expect(gcsTotal({ eye: 2, verbal: 2, motor: 4 })).toBe(8);
  });

  it('gives no total when a part is not testable or invalid', () => {
    expect(gcsTotal({ eye: 3, verbal: 'NT', motor: 5 })).toBeNull();
    expect(gcsTotal({ eye: 'NT', verbal: 5, motor: 6 })).toBeNull();
    expect(gcsTotal({ eye: 5, verbal: 5, motor: 6 })).toBeNull();
    expect(gcsTotal({ eye: 4, verbal: 0, motor: 6 })).toBeNull();
  });

  it('validates component values against each range', () => {
    expect(isValidGcsValue('eye', 4)).toBe(true);
    expect(isValidGcsValue('eye', 5)).toBe(false);
    expect(isValidGcsValue('verbal', 5)).toBe(true);
    expect(isValidGcsValue('motor', 6)).toBe(true);
    expect(isValidGcsValue('motor', 7)).toBe(false);
    expect(isValidGcsValue('motor', 2.5)).toBe(false);
    expect(isValidGcsValue('motor', 0)).toBe(false);
    expect(isValidGcsValue('verbal', 'NT')).toBe(true);
    expect(isValidGcsValue('verbal', '3')).toBe(false);
    expect(isValidGcsValue('verbal', null)).toBe(false);
  });

  it('formats the parts first, and the total only when complete', () => {
    expect(formatGcs({ eye: 3, verbal: 4, motor: 5 })).toBe('E3 V4 M5 = 12');
    expect(formatGcs({ eye: 3, verbal: 'NT', motor: 5 })).toBe('E3 V NT M5, no total');
  });

  it('the motor score is the best limb', () => {
    expect(bestResponse([2, 3])).toBe(3);
    expect(bestResponse([6, 1, 1, 1])).toBe(6);
    expect(bestResponse([4])).toBe(4);
    expect(bestResponse([])).toBeNull();
  });

  it('head-injury bands cover 3–15 exactly once and never apply without a total', () => {
    for (let t = GCS_TOTAL_MIN; t <= GCS_TOTAL_MAX; t++) {
      expect(HEAD_INJURY_BANDS.filter((b) => t >= b.min && t <= b.max).length, String(t)).toBe(1);
    }
    expect(headInjuryBand(15)).toBe('mild');
    expect(headInjuryBand(13)).toBe('mild');
    expect(headInjuryBand(12)).toBe('moderate');
    expect(headInjuryBand(9)).toBe('moderate');
    expect(headInjuryBand(8)).toBe('severe');
    expect(headInjuryBand(3)).toBe('severe');
    expect(headInjuryBand(null)).toBeNull();
    expect(headInjuryBand(2)).toBeNull();
    expect(headInjuryBand(16)).toBeNull();
  });
});

describe('grading', () => {
  const key: GcsScore = { eye: 3, verbal: 'NT', motor: 5 };

  it('marks each part and the whole', () => {
    const all = gradeGcs(key, { eye: 3, verbal: 'NT', motor: 5 });
    expect(all.allCorrect).toBe(true);
    expect(all.correctCount).toBe(3);
    expect(all.correctTotal).toBeNull();
    const some = gradeGcs(key, { eye: 2, verbal: 1, motor: 5 });
    expect(some.perComponent).toEqual({ eye: false, verbal: false, motor: true });
    expect(some.correctCount).toBe(1);
    expect(some.allCorrect).toBe(false);
    expect(some.difference).toEqual({ eye: -1, verbal: null, motor: 0 });
    expect(some.learnerTotal).toBe(8);
  });

  it('feedback names the kind of slip', () => {
    expect(componentFeedback('verbal', 'NT', 1)).toMatch(/could not be tested/);
    expect(componentFeedback('eye', 1, 'NT')).toMatch(/nothing prevented/i);
    expect(componentFeedback('motor', 3, 4)).toMatch(/too high/);
    expect(componentFeedback('motor', 5, 4)).toMatch(/too low/);
    expect(componentFeedback('motor', 5, 5)).toMatch(/correct/);
    expect(componentFeedback('verbal', 'NT', 'NT')).toMatch(/correct, Not testable\.$/);
  });

  it('an answer is complete only with all three valid parts', () => {
    expect(answerComplete(EMPTY_ANSWER)).toBe(false);
    expect(answerComplete({ eye: 4, verbal: null, motor: 6 })).toBe(false);
    expect(answerComplete({ eye: 4, verbal: 'NT', motor: 6 })).toBe(true);
    expect(answerComplete({ eye: 9, verbal: 5, motor: 6 })).toBe(false);
  });
});

describe('vignettes', () => {
  it('have unique ids, valid keys and every text filled', () => {
    const ids = GCS_CASES.map((c) => c.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    expect(GCS_CASES.length).toBeGreaterThanOrEqual(8);
    for (const c of GCS_CASES) {
      expect(c.title.length && c.scene.length > 20 && c.together.length > 40 && c.pupilNote.length > 10, c.id).toBeTruthy();
      for (const k of GCS_COMPONENTS) {
        expect(isValidGcsValue(k, c.correct[k]), `${c.id} ${k}`).toBe(true);
        expect(c.observed[k].length, `${c.id} ${k}`).toBeGreaterThan(20);
        expect(c.reasoning[k].length, `${c.id} ${k}`).toBeGreaterThan(15);
      }
      expect(c.traps.length, c.id).toBeGreaterThan(0);
      for (const t of c.traps) expect(TRAPS[t], `${c.id} ${t}`).toBeTruthy();
    }
  });

  it('the reasoning names the keyed score, or says not testable', () => {
    for (const c of GCS_CASES) {
      for (const k of GCS_COMPONENTS) {
        const v = c.correct[k];
        if (v === 'NT') expect(c.reasoning[k], `${c.id} ${k}`).toMatch(/not testable/);
        else {
          expect(c.reasoning[k], `${c.id} ${k}`).toContain(String(v));
          expect(c.reasoning[k].toLowerCase(), `${c.id} ${k}`).toContain(gcsLabel(k, v).toLowerCase().replace('to pressure', 'pressure').replace('to sound', 'sound'));
        }
      }
    }
  });

  it('cover the taught traps, every score of every part, and the not-testable cases', () => {
    const used: Record<string, true> = {};
    GCS_CASES.forEach((c) => c.traps.forEach((t) => { used[t] = true; }));
    for (const t of TRAP_IDS) expect(used[t], t).toBe(true);
    for (const required of ['intubated', 'aphasia', 'best-side']) expect(TRAP_IDS).toContain(required);
    for (const k of GCS_COMPONENTS) {
      for (let s = 1; s <= GCS_MAX[k]; s++) expect(GCS_CASES.some((c) => c.correct[k] === s), `${k} ${s}`).toBe(true);
    }
    expect(GCS_CASES.some((c) => c.correct.verbal === 'NT')).toBe(true);
    expect(GCS_CASES.some((c) => c.correct.eye === 'NT' && c.pupils === null)).toBe(true);
  });

  it('pupil notes agree with the modelled pupils', () => {
    const word: Record<PupilPatternId, RegExp> = {
      normal: /equal and briskly reactive/i, sluggish: /slowly/i, pinpoint: /pinpoint/i,
      'unilateral-fixed-dilated': /large and fixed/i, 'bilateral-fixed-dilated': /both large and fixed/i, other: /$^/,
    };
    for (const c of GCS_CASES) {
      if (!c.pupils) continue;
      const p = classifyPupils(c.pupils);
      expect(p, c.id).not.toBe('other');
      expect(c.pupilNote, c.id).toMatch(word[p]);
    }
  });

  it('all linked text is well formed and points at known pages', () => {
    const texts: string[] = [];
    GCS_CASES.forEach((c) => { texts.push(c.together); GCS_COMPONENTS.forEach((k) => texts.push(c.reasoning[k])); });
    TRAP_IDS.forEach((t) => texts.push(TRAPS[t].text));
    (Object.keys(PUPIL_PATTERNS) as PupilPatternId[]).forEach((p) => PUPIL_PATTERNS[p].meaning.forEach((m) => texts.push(m)));
    let links = 0;
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) { links += 1; expect(knownId(r.targetId), r.targetId).toBe(true); }
    }
    expect(links).toBeGreaterThan(15);
  });

  it('no text gives a drug dose', () => {
    const all = JSON.stringify([GCS_CASES, TRAPS, PUPIL_PATTERNS, PUPIL_DRILLS]);
    expect(all).not.toMatch(/\d\s?(mg|mcg|micrograms?|units?\/|mL)\b/i);
  });
});

describe('pupil model', () => {
  it('light off shows the resting size, clamped to what the model draws', () => {
    expect(pupilDiameter({ restMm: 3.5, reactivity: 'brisk' }, 'off')).toBe(3.5);
    expect(pupilDiameter({ restMm: 0.2, reactivity: 'brisk' }, 'off')).toBe(MIN_PUPIL_MM);
  });

  it('brisk, sluggish and fixed pupils constrict by the named fractions', () => {
    expect(pupilDiameter({ restMm: 5, reactivity: 'brisk' }, 'right')).toBeCloseTo(5 * (1 - BRISK_CONSTRICTION), 5);
    expect(pupilDiameter({ restMm: 5, reactivity: 'sluggish' }, 'left')).toBeCloseTo(5 * (1 - SLUGGISH_CONSTRICTION), 5);
    expect(pupilDiameter({ restMm: 7, reactivity: 'fixed' }, 'right')).toBe(7);
    expect(BRISK_CONSTRICTION).toBeGreaterThan(SLUGGISH_CONSTRICTION);
    expect(responseMs('sluggish')).toBeGreaterThan(responseMs('brisk'));
  });

  it('never draws a pupil below the minimum', () => {
    expect(pupilDiameter({ restMm: 1.2, reactivity: 'brisk' }, 'right')).toBe(MIN_PUPIL_MM);
    expect(pupilResponse(pair(1.2, 'brisk', 1.2, 'brisk'), 'left').right.visiblyConstricts).toBe(false);
  });

  it('light in either eye gives the same response in both pupils (direct and consensual)', () => {
    const p = pair(3.5, 'brisk', 3.5, 'brisk');
    expect(pupilResponse(p, 'right')).toEqual(pupilResponse(p, 'left'));
    expect(pupilResponse(p, 'right').left.visiblyConstricts).toBe(true);
    expect(pupilResponse(p, 'off').left.changeMm).toBe(0);
  });

  it('a fixed pupil stays put while the other still reacts to light in the fixed eye', () => {
    const p = pair(3, 'brisk', 7, 'fixed');
    const v = pupilResponse(p, 'left');
    expect(v.left.mm).toBe(7);
    expect(v.left.visiblyConstricts).toBe(false);
    expect(v.right.mm).toBeLessThan(3);
    expect(v.right.visiblyConstricts).toBe(true);
  });

  it('equality uses the named threshold', () => {
    expect(pupilsEqual(pair(4, 'brisk', 4.6, 'brisk'))).toBe(true);
    expect(pupilsEqual(pair(4, 'brisk', 4 + UNEQUAL_FROM_MM, 'brisk'))).toBe(false);
    expect(sizeDifferenceMm(pair(3, 'brisk', 7, 'fixed'))).toBe(4);
  });

  it('classifies the taught patterns', () => {
    expect(classifyPupils(pair(3.5, 'brisk', 3.5, 'brisk'))).toBe('normal');
    expect(classifyPupils(pair(4.5, 'sluggish', 4.5, 'sluggish'))).toBe('sluggish');
    expect(classifyPupils(pair(1.2, 'brisk', 1.2, 'brisk'))).toBe('pinpoint');
    expect(classifyPupils(pair(3, 'brisk', 7, 'fixed'))).toBe('unilateral-fixed-dilated');
    expect(classifyPupils(pair(7.5, 'fixed', 3.5, 'brisk'))).toBe('unilateral-fixed-dilated');
    expect(classifyPupils(pair(7, 'fixed', 7, 'fixed'))).toBe('bilateral-fixed-dilated');
  });

  it('uses the size cut-offs and calls anything else "other"', () => {
    expect(classifyPupils(pair(PINPOINT_BELOW_MM, 'brisk', PINPOINT_BELOW_MM, 'brisk'))).toBe('normal');
    expect(classifyPupils(pair(PINPOINT_BELOW_MM - 0.1, 'brisk', PINPOINT_BELOW_MM - 0.1, 'brisk'))).toBe('pinpoint');
    expect(classifyPupils(pair(3, 'brisk', DILATED_FROM_MM, 'fixed'))).toBe('unilateral-fixed-dilated');
    expect(classifyPupils(pair(3, 'brisk', DILATED_FROM_MM - 0.5, 'fixed'))).toBe('other');
    expect(classifyPupils(pair(3, 'brisk', 5, 'brisk'))).toBe('other');
    expect(classifyPupils(pair(3, 'brisk', 3, 'sluggish'))).toBe('other');
    expect(classifyPupils(pair(7, 'brisk', 7, 'brisk'))).toBe('other');
  });

  it('describes the drawing in words for each light position', () => {
    const p = pair(3, 'brisk', 7, 'fixed');
    expect(describePupils(p, 'off')).toBe("Light off. Patient's right pupil 3 mm, left pupil 7 mm; unequal.");
    const lit = describePupils(p, 'left');
    expect(lit).toContain("Light in the patient's left eye");
    expect(lit).toContain('the right pupil constricts briskly to 1.8 mm');
    expect(lit).toContain('the left pupil does not change and stays 7 mm');
    expect(describePupils(pair(1.2, 'brisk', 1.2, 'brisk'), 'right')).toContain('shows no visible change');
  });

  it('drills are unique, classifiable and cover every choice offered', () => {
    const ids = PUPIL_DRILLS.map((d) => d.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const seen: Record<string, true> = {};
    for (const d of PUPIL_DRILLS) {
      const p = classifyPupils(d.pupils);
      expect(PUPIL_CHOICES, d.id).toContain(p);
      seen[p] = true;
      expect(d.context.length > 20 && d.note.length > 20, d.id).toBe(true);
    }
    for (const c of PUPIL_CHOICES) {
      expect(seen[c], c).toBe(true);
      expect(PUPIL_PATTERNS[c].label.length && PUPIL_PATTERNS[c].describe.length > 20 && PUPIL_PATTERNS[c].meaning.length >= 2, c).toBeTruthy();
    }
    // the four patterns the brief names
    for (const c of ['normal', 'unilateral-fixed-dilated', 'pinpoint', 'sluggish']) expect(PUPIL_CHOICES).toContain(c);
  });
});

describe('running tally', () => {
  it('counts attempts, fully correct patients and correct parts', () => {
    const key: GcsScore = { eye: 2, verbal: 2, motor: 4 };
    let t = recordGcs(EMPTY_TALLY, gradeGcs(key, key));
    t = recordGcs(t, gradeGcs(key, { eye: 2, verbal: 2, motor: 5 }));
    t = recordPupil(t, true);
    t = recordPupil(t, false);
    expect(t).toEqual({ gcsAttempts: 2, gcsAllCorrect: 1, componentsCorrect: 5, pupilAttempts: 2, pupilCorrect: 1 });
    expect(EMPTY_TALLY.gcsAttempts).toBe(0); // not mutated
    expect(tallySummary(t)).toBe('Coma scale: 1 of 2 patients fully correct (5 of 6 parts). Pupils: 1 of 2 pupil patterns named correctly.');
    expect(tallySummary(EMPTY_TALLY)).toMatch(/no patients scored yet.*no pupil patterns named yet/);
  });

  it('round-trips through storage and rejects anything malformed', () => {
    const t = { gcsAttempts: 3, gcsAllCorrect: 2, componentsCorrect: 8, pupilAttempts: 4, pupilCorrect: 4 };
    expect(parseTally(JSON.stringify(t))).toEqual(t);
    expect(parseTally(null)).toEqual(EMPTY_TALLY);
    expect(parseTally('not json')).toEqual(EMPTY_TALLY);
    expect(parseTally('[]')).toEqual(EMPTY_TALLY);
    expect(parseTally(JSON.stringify({ ...t, gcsAttempts: -1 }))).toEqual(EMPTY_TALLY);
    expect(parseTally(JSON.stringify({ ...t, pupilCorrect: 9 }))).toEqual(EMPTY_TALLY);
    expect(parseTally(JSON.stringify({ ...t, componentsCorrect: 10 }))).toEqual(EMPTY_TALLY);
    expect(parseTally(JSON.stringify({ ...t, gcsAllCorrect: '2' }))).toEqual(EMPTY_TALLY);
    expect(parseTally(JSON.stringify({ gcsAttempts: 1 }))).toEqual(EMPTY_TALLY);
    expect(STORAGE_KEY).toBe('cardiosim.nervous.gcsPupil');
  });
});

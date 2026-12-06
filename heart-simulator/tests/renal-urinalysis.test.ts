import { describe, expect, it } from 'vitest';
import {
  BLOOD_PAD_PIGMENT_MIN, CASE_BY_ID, GRADED_PAD_IDS, KETONE_PAD_MIN, NORMAL_DIPSTICK, NORMAL_MICROSCOPY, PADS, PAD_BY_ID, PAD_IDS,
  PATTERNS, PATTERN_BY_ID, PATTERN_IDS, PROTEIN_PAD_HEAVY_MIN, RBC_UPPER_NORMAL_PER_HPF, SG_CONCENTRATED_MIN, STORAGE_KEY, TEACHING_BANNER,
  URINE_CASES, WBC_UPPER_NORMAL_PER_HPF,
  abnormalPads, allLinkedText, classifyReport, countWords, isAbnormal, markAttempt, microscopyLines, padLabel, parseRecord, patternOptions,
  reasoning, recordSummary, specificGravity, stripSummary,
  type Dipstick, type Microscopy, type PadId, type PatternId, type UrineReport,
} from '@/systems/renal/lib/urinalysis';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const report = (d: Partial<Dipstick> = {}, m: Partial<Microscopy> = {}): UrineReport => ({
  dipstick: { ...NORMAL_DIPSTICK, ...d }, microscopy: { ...NORMAL_MICROSCOPY, ...m },
});

describe('urinalysis pads', () => {
  it('are the ten pads of a standard strip, once each', () => {
    const expected: PadId[] = ['leukocytes', 'nitrite', 'urobilinogen', 'protein', 'ph', 'blood', 'specific-gravity', 'ketones', 'bilirubin', 'glucose'];
    expect(PAD_IDS.slice().sort()).toEqual(expected.slice().sort());
    expect(Object.keys(PAD_BY_ID).length).toBe(10);
  });
  it('every level has its own words and a color, so a reading never depends on color', () => {
    for (const p of PADS) {
      expect(p.levels.length, p.id).toBeGreaterThanOrEqual(2);
      const labels = p.levels.map((l) => l.label);
      expect(new Set(labels).size, p.id).toBe(labels.length);
      expect(p.levels.every((l) => l.label.trim().length > 0 && /^#[0-9a-f]{6}$/.test(l.color)), p.id).toBe(true);
      expect(p.short.length, p.id).toBeLessThanOrEqual(12);
    }
  });
  it('every pad explains what it detects and has false positives and false negatives', () => {
    for (const p of PADS) {
      expect(p.detects.length, p.id).toBeGreaterThan(40);
      expect(p.falsePositives.length, p.id).toBeGreaterThan(0);
      expect(p.falseNegatives.length, p.id).toBeGreaterThan(0);
      expect(knownId(p.linkId), `${p.id} → ${p.linkId}`).toBe(true);
    }
  });
  it('pH and specific gravity are context pads with numeric values in ascending order; the rest are graded', () => {
    for (const p of PADS) {
      if (p.id === 'ph' || p.id === 'specific-gravity') {
        expect(p.kind).toBe('context');
        expect(p.abnormalFrom).toBeNull();
        const values = p.levels.map((l) => l.value as number);
        expect(values.every((v, i) => typeof v === 'number' && (i === 0 || v > values[i - 1])), p.id).toBe(true);
      } else {
        expect(p.kind, p.id).toBe('graded');
        expect(p.abnormalFrom, p.id).toBeGreaterThanOrEqual(1);
        expect(p.abnormalFrom as number, p.id).toBeLessThan(p.levels.length);
      }
    }
    expect(GRADED_PAD_IDS.length).toBe(8);
  });
  it('the normal strip has no abnormal pad, and a trace of protein is not flagged but 1+ is', () => {
    expect(abnormalPads(NORMAL_DIPSTICK)).toEqual([]);
    expect(isAbnormal('protein', 1)).toBe(false);
    expect(isAbnormal('protein', 2)).toBe(true);
    expect(isAbnormal('nitrite', 1)).toBe(true);
    expect(isAbnormal('ph', 4)).toBe(false);
    expect(isAbnormal('specific-gravity', 5)).toBe(false);
  });
  it('labels clamp out-of-range levels, and the strip summary names every pad in words', () => {
    expect(padLabel('blood', 99)).toBe('3+');
    expect(padLabel('blood', -3)).toBe('negative');
    expect(padLabel('specific-gravity', 5)).toBe('1.030');
    expect(specificGravity(NORMAL_DIPSTICK)).toBeCloseTo(1.015, 5);
    const s = stripSummary(NORMAL_DIPSTICK);
    for (const p of PADS) expect(s).toContain(p.title);
    expect(abnormalPads({ ...NORMAL_DIPSTICK, blood: 2, glucose: 1 })).toEqual(['blood', 'glucose']);
  });
});

describe('microscopy report text', () => {
  it('has six lines in a fixed order and says "none seen" for empty findings', () => {
    const lines = microscopyLines(NORMAL_MICROSCOPY);
    expect(lines.length).toBe(6);
    expect(lines[0]).toMatch(/^Red blood cells: 0 to 1 per high-power field, normal shape$/);
    expect(lines[3]).toBe('Bacteria: none seen');
    expect(lines[4]).toBe('Casts: none seen');
    expect(lines[5]).toBe('Crystals: none seen');
  });
  it('names dysmorphic cells, casts and crystals in words', () => {
    const lines = microscopyLines({ ...NORMAL_MICROSCOPY, rbcPerHpf: 60, dysmorphicRbc: true, casts: ['red-cell', 'hyaline'], crystals: ['uric-acid'] });
    expect(lines[0]).toContain('42 to 60');
    expect(lines[0]).toContain('dysmorphic');
    expect(lines[4]).toBe('Casts: red cell casts; hyaline casts');
    expect(lines[5]).toContain('uric acid');
    expect(countWords(0)).toBe('none seen');
    expect(countWords(150)).toContain('more than 100');
  });
});

describe('interpretation rules', () => {
  it('an all-normal report is unremarkable', () => {
    expect(classifyReport(report())).toBe('unremarkable');
  });
  it('many squamous cells override everything else', () => {
    expect(classifyReport(report({ leukocytes: 4, nitrite: 1, blood: 4, ketones: 4 }, { squamous: 'many', wbcPerHpf: 80, bacteria: 'many', rbcPerHpf: 50, casts: ['red-cell'] }))).toBe('contaminated');
    expect(classifyReport(report({ leukocytes: 3, nitrite: 1 }, { squamous: 'moderate', wbcPerHpf: 30, bacteria: 'many' }))).toBe('infection-pattern');
  });
  it('blood pad positive without red cells is pigment; with red cells it is bleeding', () => {
    expect(classifyReport(report({ blood: BLOOD_PAD_PIGMENT_MIN }, { rbcPerHpf: RBC_UPPER_NORMAL_PER_HPF }))).toBe('pigment-no-red-cells');
    expect(classifyReport(report({ blood: BLOOD_PAD_PIGMENT_MIN }, { rbcPerHpf: RBC_UPPER_NORMAL_PER_HPF + 1 }))).toBe('non-glomerular-bleeding');
    // a trace or 1+ with no cells is below the pigment threshold
    expect(classifyReport(report({ blood: BLOOD_PAD_PIGMENT_MIN - 1 }, { rbcPerHpf: 0 }))).toBe('unremarkable');
  });
  it('red cell casts or dysmorphic red cells make bleeding glomerular', () => {
    expect(classifyReport(report({ blood: 3 }, { rbcPerHpf: 30, casts: ['red-cell'] }))).toBe('glomerular-bleeding');
    expect(classifyReport(report({ blood: 3 }, { rbcPerHpf: 30, dysmorphicRbc: true }))).toBe('glomerular-bleeding');
    expect(classifyReport(report({ blood: 3 }, { rbcPerHpf: 30 }))).toBe('non-glomerular-bleeding');
  });
  it('granular or tubular cell casts mean tubular injury; hyaline casts alone do not', () => {
    expect(classifyReport(report({}, { casts: ['granular'] }))).toBe('tubular-injury');
    expect(classifyReport(report({}, { casts: ['tubular-cell'] }))).toBe('tubular-injury');
    expect(classifyReport(report({}, { casts: ['hyaline'] }))).toBe('unremarkable');
  });
  it('infection pattern needs white cells, bacteria and a positive strip; a negative nitrite does not exclude it', () => {
    const cells = { wbcPerHpf: WBC_UPPER_NORMAL_PER_HPF + 1, bacteria: 'few' as const };
    expect(classifyReport(report({ leukocytes: 2 }, cells))).toBe('infection-pattern');
    expect(classifyReport(report({ nitrite: 1 }, cells))).toBe('infection-pattern');
    expect(classifyReport(report({ leukocytes: 2 }, { wbcPerHpf: WBC_UPPER_NORMAL_PER_HPF + 1 }))).toBe('sterile-pyuria');
    // white cells at the upper normal limit are not pyuria
    expect(classifyReport(report({ leukocytes: 1 }, { wbcPerHpf: WBC_UPPER_NORMAL_PER_HPF, bacteria: 'few' }))).toBe('unremarkable');
  });
  it('protein, ketone and specific gravity thresholds sit exactly at their named constants', () => {
    expect(classifyReport(report({ protein: PROTEIN_PAD_HEAVY_MIN }))).toBe('heavy-proteinuria');
    expect(classifyReport(report({ protein: PROTEIN_PAD_HEAVY_MIN - 1 }))).toBe('unremarkable');
    expect(classifyReport(report({ ketones: KETONE_PAD_MIN }))).toBe('ketonuria');
    expect(classifyReport(report({ ketones: KETONE_PAD_MIN - 1 }))).toBe('unremarkable');
    const sgLevels = PAD_BY_ID['specific-gravity'].levels;
    sgLevels.forEach((l, i) => {
      expect(classifyReport(report({ 'specific-gravity': i })), l.label).toBe((l.value as number) >= SG_CONCENTRATED_MIN ? 'concentrated' : 'unremarkable');
    });
  });
  it('ketones with glucose stays "ketonuria" and the reasoning tells the learner to test the blood', () => {
    const r = report({ ketones: 4, glucose: 4 });
    expect(classifyReport(r)).toBe('ketonuria');
    expect(reasoning(r).join(' ')).toContain('[[cond.diabetic-ketoacidosis]]');
    expect(reasoning(report({ ketones: 4 })).join(' ')).toContain('Glucose is negative');
  });
  it('reasoning is never empty and mentions concentration when it affects the reading', () => {
    for (const id of PATTERN_IDS) expect(PATTERN_BY_ID[id].id).toBe(id);
    expect(reasoning(report()).length).toBeGreaterThan(0);
    expect(reasoning(report({ protein: 4, 'specific-gravity': 5 })).join(' ')).toContain('also concentrated');
    expect(reasoning(report({ leukocytes: 2 }, { wbcPerHpf: 20, bacteria: 'many' })).join(' ')).toContain('does not argue against infection');
  });
});

describe('patterns', () => {
  it('have unique ids, a meaning, a next question and known links', () => {
    expect(new Set(PATTERN_IDS).size).toBe(PATTERNS.length);
    for (const p of PATTERNS) {
      expect(p.title && p.short, p.id).toBeTruthy();
      expect(p.meaning.length, p.id).toBeGreaterThan(60);
      expect(p.nextQuestion.length, p.id).toBeGreaterThan(20);
      expect(p.links.length, p.id).toBeGreaterThan(0);
      expect(p.links.filter((l) => !knownId(l)), p.id).toEqual([]);
    }
  });
  it('never recommend an antibiotic or any other treatment', () => {
    const text = allLinkedText().concat(URINE_CASES.map((c) => c.history)).join(' ').toLowerCase();
    for (const word of ['prescribe', 'mg', 'trimethoprim', 'nitrofurantoin', 'ciprofloxacin', 'treat with', 'start antibiotics', 'give antibiotics']) {
      expect(new RegExp(`\\b${word}\\b`).test(text), word).toBe(false);
    }
  });
});

describe('practice cases', () => {
  it('have unique ids and every answer is what the rules return', () => {
    expect(URINE_CASES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(URINE_CASES.map((c) => c.id)).size).toBe(URINE_CASES.length);
    for (const c of URINE_CASES) {
      expect(classifyReport(c), c.id).toBe(c.pattern);
      expect(CASE_BY_ID[c.id]).toBe(c);
    }
  });
  it('cover every pattern at least once', () => {
    const seen = new Set(URINE_CASES.map((c) => c.pattern));
    expect(PATTERN_IDS.filter((id) => !seen.has(id))).toEqual([]);
  });
  it('every strip level is a valid index for its pad', () => {
    for (const c of URINE_CASES) {
      for (const id of PAD_IDS) {
        const level = c.dipstick[id];
        expect(Number.isInteger(level) && level >= 0 && level < PAD_BY_ID[id].levels.length, `${c.id} ${id}`).toBe(true);
      }
      expect(c.history.length, c.id).toBeGreaterThan(40);
    }
  });
  it('each trap is a different pattern from the answer, with a reason', () => {
    for (const c of URINE_CASES) {
      expect(c.trap.pattern, c.id).not.toBe(c.pattern);
      expect(c.trap.why.length, c.id).toBeGreaterThan(40);
      expect(c.takeaway.length, c.id).toBeGreaterThan(40);
    }
  });
  it('the answer options always include the answer and the trap, without duplicates, in a stable order', () => {
    for (const c of URINE_CASES) {
      const options = patternOptions(c);
      expect(options.length, c.id).toBe(6);
      expect(new Set(options).size, c.id).toBe(6);
      expect(options, c.id).toContain(c.pattern);
      expect(options, c.id).toContain(c.trap.pattern);
      expect(patternOptions(c), c.id).toEqual(options);
    }
    expect(patternOptions(URINE_CASES[0], 99).length).toBe(PATTERNS.length);
  });
  it('all linked text parses and links only to known ids', () => {
    const texts = allLinkedText();
    expect(texts.length).toBeGreaterThan(80);
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), `${r.targetId} in: ${t}`).toBe(true);
    }
  });
});

describe('marking an attempt', () => {
  const c = CASE_BY_ID.cystitis;
  it('a perfect attempt scores every graded pad and the pattern', () => {
    const m = markAttempt(c, abnormalPads(c.dipstick), c.pattern);
    expect(m.padsCorrect).toBe(m.padsTotal);
    expect(m.padsTotal).toBe(GRADED_PAD_IDS.length);
    expect(m.missed).toEqual([]);
    expect(m.overcalled).toEqual([]);
    expect(m.patternCorrect).toBe(true);
    expect(m.fellForTrap).toBe(false);
  });
  it('reports missed and overcalled pads separately', () => {
    const m = markAttempt(c, ['leukocytes', 'glucose'], c.pattern);
    expect(m.missed).toEqual(['nitrite', 'blood']);
    expect(m.overcalled).toEqual(['glucose']);
    expect(m.padsCorrect).toBe(m.padsTotal - 3);
  });
  it('recognises the trap, a different wrong answer and no answer', () => {
    const trap = markAttempt(c, [], c.trap.pattern);
    expect(trap.patternCorrect).toBe(false);
    expect(trap.fellForTrap).toBe(true);
    const other: PatternId = 'ketonuria';
    expect(markAttempt(c, [], other).fellForTrap).toBe(false);
    const none = markAttempt(c, [], null);
    expect(none.patternCorrect).toBe(false);
    expect(none.fellForTrap).toBe(false);
    expect(none.expected).toBe(c.pattern);
  });
  it('context pads cannot be flagged', () => {
    const m = markAttempt(c, ['ph', 'specific-gravity'], c.pattern);
    expect(m.pads.some((p) => p.id === 'ph' || p.id === 'specific-gravity')).toBe(false);
    expect(m.overcalled).toEqual([]);
  });
});

describe('practice record', () => {
  it('parses defensively', () => {
    expect(parseRecord(null)).toEqual({});
    expect(parseRecord('not json')).toEqual({});
    expect(parseRecord('[1,2]')).toEqual({});
    expect(parseRecord(JSON.stringify({ cystitis: true, rhabdo: false, nope: true, stone: 'yes' }))).toEqual({ cystitis: true, rhabdo: false });
  });
  it('summarises attempts', () => {
    expect(recordSummary({})).toEqual({ attempted: 0, correct: 0, total: URINE_CASES.length });
    expect(recordSummary({ cystitis: true, rhabdo: false })).toEqual({ attempted: 2, correct: 1, total: URINE_CASES.length });
  });
  it('uses the agreed storage key and banner', () => {
    expect(STORAGE_KEY).toBe('cardiosim.renal.urinalysis');
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
  });
});

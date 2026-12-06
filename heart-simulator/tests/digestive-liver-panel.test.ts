import { describe, expect, it } from 'vitest';
import {
  ALBUMIN_LOWER_G_DL, ALBUMIN_RANGE, ALP_UPPER_U_L, ALT_UPPER_U_L, AMINOTRANSFERASE_MARKED_ABOVE, AMINOTRANSFERASE_MODERATE_MIN, ANALYTES,
  ANALYTE_BY_ID, AST_ALT_RATIO_FLAG, AST_UPPER_U_L, BILIRUBIN_UPPER_MG_DL, FLAG_TEXT, GGT_UPPER_U_L, INR_ACUTE_FAILURE_MIN, INR_RANGE, INR_UPPER,
  INTERVAL_NOTE, LIVER_CASES, LIVER_PANEL_SOURCES, MULTIPLE_IDS, NORMAL_PANEL, PATTERNS, PATTERN_BY_ID, PATTERN_IDS, R_CHOLESTATIC_MAX,
  R_HEPATOCELLULAR_MIN, SLIDER_STEPS, STORAGE_KEY, SYNTHETIC, TEACHING_BANNER,
  absoluteValue, allLinkedText, astAltRatio, clampPanel, classify, classifyPattern, drivers, flagNotes, formatAbsolute, gradeAminotransferases,
  headline, markAnswer, multipleToSlider, panelSummary, parseRecord, rFactor, recordSummary, roundSig2, sliderToMultiple, syntheticDrivers,
  syntheticState, type LiverPanel, type PatternId, type SyntheticId,
} from '@/systems/digestive/lib/liverPanel';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const p = (over: Partial<LiverPanel>): LiverPanel => ({ ...NORMAL_PANEL, ...over });

describe('liver panel: constants and controls', () => {
  it('uses the illustrative limits of the canonical lab pages', () => {
    expect([AST_UPPER_U_L, ALT_UPPER_U_L, ALP_UPPER_U_L, GGT_UPPER_U_L, BILIRUBIN_UPPER_MG_DL]).toEqual([40, 40, 130, 60, 1.2]);
    expect(ALBUMIN_LOWER_G_DL).toBe(3.5);
    expect(INR_UPPER).toBe(1.2);
    expect(INR_ACUTE_FAILURE_MIN).toBe(1.5);
    expect([R_CHOLESTATIC_MAX, R_HEPATOCELLULAR_MIN]).toEqual([2, 5]);
    expect(AMINOTRANSFERASE_MODERATE_MIN).toBeLessThan(AMINOTRANSFERASE_MARKED_ABOVE);
  });
  it('has the required banner, an interval warning and a namespaced storage key', () => {
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(INTERVAL_NOTE).toMatch(/illustrative/);
    expect(INTERVAL_NOTE).toMatch(/laboratory/);
    expect(INTERVAL_NOTE).toMatch(/never gives a diagnosis/);
    expect(STORAGE_KEY).toBe('cardiosim.digestive.liver-panel');
  });
  it('every analyte links to a known lab page and has a usable range', () => {
    expect(MULTIPLE_IDS).toEqual(['ast', 'alt', 'alp', 'ggt', 'bilirubin']);
    for (const a of ANALYTES) {
      expect(knownId(a.linkId), a.linkId).toBe(true);
      expect(a.min, a.id).toBeLessThan(1);
      expect(a.max, a.id).toBeGreaterThan(10);
      expect(a.about.length, a.id).toBeGreaterThan(30);
    }
  });
  it('the normal panel is normal', () => {
    expect(classify(NORMAL_PANEL)).toEqual({ pattern: 'none', synthetic: 'preserved', rFactor: null, astAltRatio: null, aminotransferaseGrade: 'none', flags: [] });
  });
  it('cites only sources that exist', () => {
    expect(LIVER_PANEL_SOURCES.length).toBeGreaterThan(0);
    expect(LIVER_PANEL_SOURCES.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
  });
});

describe('liver panel: slider scale', () => {
  it('the logarithmic slider spans each range and only moves upward', () => {
    for (const id of MULTIPLE_IDS) {
      const a = ANALYTE_BY_ID[id];
      expect(sliderToMultiple(id, 0), id).toBe(a.min);
      expect(sliderToMultiple(id, SLIDER_STEPS), id).toBe(a.max);
      for (let i = 1; i <= SLIDER_STEPS; i++) expect(sliderToMultiple(id, i), `${id} ${i}`).toBeGreaterThanOrEqual(sliderToMultiple(id, i - 1));
    }
  });
  it('a slider position survives the round trip, and out-of-range input is clamped', () => {
    for (const id of MULTIPLE_IDS) {
      for (let i = 0; i <= SLIDER_STEPS; i += 5) {
        const back = multipleToSlider(id, sliderToMultiple(id, i));
        expect(Math.abs(back - i), `${id} ${i}`).toBeLessThanOrEqual(1);
      }
    }
    expect(sliderToMultiple('alt', -5)).toBe(ANALYTE_BY_ID.alt.min);
    expect(sliderToMultiple('alt', 999)).toBe(ANALYTE_BY_ID.alt.max);
    expect(multipleToSlider('alp', 1000)).toBe(SLIDER_STEPS);
    expect(multipleToSlider('alp', 0)).toBe(0);
  });
  it('rounds to two significant figures and converts multiples to absolute values', () => {
    expect(roundSig2(0.5649)).toBe(0.56);
    expect(roundSig2(2.449)).toBe(2.4);
    expect(roundSig2(13.4)).toBe(13);
    expect(roundSig2(0)).toBe(0);
    expect(absoluteValue('alt', 3)).toBe(120);
    expect(absoluteValue('alp', 2)).toBe(260);
    expect(absoluteValue('bilirubin', 5)).toBe(6);
    expect(formatAbsolute('bilirubin', 2)).toBe('about 2.4 mg/dL');
  });
  it('clampPanel repairs bad input', () => {
    const bad = clampPanel({ ast: NaN, alt: 1e6, alp: -3, ggt: 2, bilirubin: 1, bilirubinFraction: 'other' as never, albumin: 99, inr: 0 });
    expect(bad.ast).toBe(NORMAL_PANEL.ast);
    expect(bad.alt).toBe(ANALYTE_BY_ID.alt.max);
    expect(bad.alp).toBe(ANALYTE_BY_ID.alp.min);
    expect(bad.ggt).toBe(2);
    expect(bad.albumin).toBe(ALBUMIN_RANGE.max);
    expect(bad.inr).toBe(INR_RANGE.min);
    expect(bad.bilirubinFraction).toBe('unconjugated');
  });
});

describe('liver panel: pattern rules', () => {
  it('a value exactly at the upper limit is not raised', () => {
    expect(classifyPattern(p({ ast: 1, alt: 1, alp: 1, bilirubin: 1 }))).toBe('none');
    expect(classifyPattern(p({ alt: 1.1 }))).toBe('hepatocellular');
  });
  it('aminotransferases raised with a normal ALP are hepatocellular whatever the R factor', () => {
    // ALT 1.5 over ALP 0.5 gives R = 3, but an ALP inside its limit cannot make the pattern "mixed"
    expect(classifyPattern(p({ alt: 1.5, alp: 0.5 }))).toBe('hepatocellular');
    expect(classifyPattern(p({ alt: 40, ast: 30, alp: 1 }))).toBe('hepatocellular');
  });
  it('the R factor decides when both are raised, with the limits included', () => {
    expect(classifyPattern(p({ alt: 10, alp: 2 }))).toBe('hepatocellular'); // R = 5
    expect(classifyPattern(p({ alt: 9.8, alp: 2 }))).toBe('mixed'); // R = 4.9
    expect(classifyPattern(p({ alt: 6, alp: 2.5 }))).toBe('mixed'); // R = 2.4
    expect(classifyPattern(p({ alt: 4, alp: 2, ggt: 3 }))).toBe('cholestatic'); // R = 2
    expect(classifyPattern(p({ alt: 2, alp: 6, ggt: 8 }))).toBe('cholestatic');
    expect(rFactor(p({ alt: 6, alp: 2.5 }))).toBe(2.4);
    expect(rFactor(NORMAL_PANEL)).toBeNull();
  });
  it('ALP alone is cholestatic only when GGT or bilirubin supports a liver source', () => {
    expect(classifyPattern(p({ alp: 3, ggt: 0.8 }))).toBe('isolated-alp');
    expect(classifyPattern(p({ alp: 3, ggt: 4 }))).toBe('cholestatic');
    expect(classifyPattern(p({ alp: 3, ggt: 0.8, bilirubin: 3, bilirubinFraction: 'conjugated' }))).toBe('cholestatic');
    expect(classify(p({ alp: 3, ggt: 0.8 })).flags).toContain('alp-without-ggt');
  });
  it('bilirubin alone is isolated hyperbilirubinemia, and the fraction is flagged', () => {
    const un = classify(p({ bilirubin: 2.5, bilirubinFraction: 'unconjugated' }));
    expect(un.pattern).toBe('isolated-hyperbilirubinemia');
    expect(un.flags).toContain('unconjugated-bilirubin');
    expect(un.flags).toContain('jaundice-visible'); // 2.5 × 1.2 = 3 mg/dL
    const con = classify(p({ bilirubin: 1.5, bilirubinFraction: 'conjugated' }));
    expect(con.flags).toContain('conjugated-bilirubin');
    expect(con.flags).not.toContain('jaundice-visible'); // 1.8 mg/dL
    // bilirubin with raised enzymes is not "isolated"
    expect(classifyPattern(p({ bilirubin: 4, alt: 20 }))).toBe('hepatocellular');
  });
  it('GGT alone is flagged but is not a pattern', () => {
    const c = classify(p({ ggt: 4 }));
    expect(c.pattern).toBe('none');
    expect(c.flags).toEqual(['ggt-only']);
  });
  it('grades the aminotransferase rise by the higher of the two', () => {
    expect(gradeAminotransferases(NORMAL_PANEL)).toBe('none');
    expect(gradeAminotransferases(p({ alt: 4.9 }))).toBe('mild');
    expect(gradeAminotransferases(p({ ast: 5 }))).toBe('moderate');
    expect(gradeAminotransferases(p({ alt: 15 }))).toBe('moderate');
    expect(gradeAminotransferases(p({ alt: 2, ast: 16 }))).toBe('marked');
  });
  it('flags an AST-predominant rise and an AST-only rise', () => {
    const alcohol = classify(p({ ast: 5, alt: 2.2 }));
    expect(alcohol.astAltRatio).toBe(2.27);
    expect(alcohol.astAltRatio as number).toBeGreaterThanOrEqual(AST_ALT_RATIO_FLAG);
    expect(alcohol.flags).toContain('ast-predominant');
    expect(classify(p({ ast: 2, alt: 3 })).flags).not.toContain('ast-predominant');
    const muscle = classify(p({ ast: 4, alt: 0.9 }));
    expect(muscle.pattern).toBe('hepatocellular');
    expect(muscle.flags).toContain('ast-only');
    expect(astAltRatio(NORMAL_PANEL)).toBeNull();
  });
});

describe('liver panel: synthetic function', () => {
  it('reads albumin and the INR as a separate question', () => {
    expect(syntheticState(p({ albumin: 3.5, inr: 1.2 }))).toBe('preserved');
    expect(syntheticState(p({ albumin: 3.4 }))).toBe('albumin-low');
    expect(syntheticState(p({ inr: 1.3 }))).toBe('inr-raised');
    expect(syntheticState(p({ albumin: 2.5, inr: 2 }))).toBe('both');
    // normal enzymes do not hide it
    expect(classify(p({ albumin: 2.5, inr: 2 }))).toMatchObject({ pattern: 'none', synthetic: 'both' });
  });
  it('liver injury with an INR at the threshold raises the acute-failure warning; an anticoagulant alone does not', () => {
    expect(classify(p({ alt: 50, ast: 40, inr: 1.5 })).flags).toContain('injury-with-raised-inr');
    expect(classify(p({ alt: 50, ast: 40, inr: 1.4 })).flags).not.toContain('injury-with-raised-inr');
    expect(classify(p({ inr: 3 })).flags).toEqual([]);
    expect(FLAG_TEXT['injury-with-raised-inr']).toMatch(/cond\.acute-liver-failure/);
    expect(FLAG_TEXT['injury-with-raised-inr']).toMatch(/anticoagulant/);
  });
  it('cholestasis with a raised INR points to vitamin K', () => {
    const c = classify(p({ alp: 6, ggt: 10, bilirubin: 8, bilirubinFraction: 'conjugated', inr: 1.5 }));
    expect(c.pattern).toBe('cholestatic');
    expect(c.flags).toContain('cholestasis-with-raised-inr');
    expect(flagNotes(p({ alp: 6, ggt: 10, inr: 1.5 })).join(' ')).toMatch(/vitamin K/);
  });
  it('every synthetic state has a title and a meaning; the abnormal ones list non-liver causes', () => {
    (Object.keys(SYNTHETIC) as SyntheticId[]).forEach((k) => {
      expect(SYNTHETIC[k].title.length, k).toBeGreaterThan(10);
      expect(SYNTHETIC[k].meaning.length, k).toBeGreaterThan(60);
      if (k !== 'preserved') expect(SYNTHETIC[k].causes.length, k).toBeGreaterThanOrEqual(3);
    });
    expect(SYNTHETIC['albumin-low'].causes.join(' ')).toMatch(/cond\.nephrotic-syndrome/);
    expect(SYNTHETIC['inr-raised'].causes.join(' ')).toMatch(/\[\[warfarin\]\]/);
  });
});

describe('liver panel: explanations', () => {
  it('every pattern has a meaning, causes and a next question', () => {
    expect(PATTERN_IDS).toEqual(['none', 'hepatocellular', 'cholestatic', 'mixed', 'isolated-hyperbilirubinemia', 'isolated-alp']);
    for (const pat of PATTERNS) {
      expect(pat.title && pat.short, pat.id).toBeTruthy();
      expect(pat.meaning.length, pat.id).toBeGreaterThan(80);
      expect(pat.causes.length, pat.id).toBeGreaterThanOrEqual(2);
      expect(pat.next.length, pat.id).toBeGreaterThan(40);
      expect(pat.links.filter((id) => !knownId(id)), pat.id).toEqual([]);
    }
  });
  it('the drivers name the values and the rule that decided', () => {
    const mixed = drivers(p({ alt: 6, ast: 4.5, alp: 2.5, ggt: 5 })).join(' ');
    expect(mixed).toMatch(/6 ÷ 2\.5 = 2\.4/);
    expect(mixed).toMatch(/neither dominates/);
    const hep = drivers(p({ alt: 30, ast: 22 })).join(' ');
    expect(hep).toMatch(/30 times its upper limit/);
    expect(hep).toMatch(/marked rise/);
    expect(hep).toMatch(/without needing the R factor/);
    expect(drivers(p({ alp: 3 })).join(' ')).toMatch(/do not call this cholestasis/);
    expect(drivers(p({ bilirubin: 2 })).join(' ')).toMatch(/only abnormal value/);
    expect(drivers(NORMAL_PANEL).join(' ')).toMatch(/no pattern is named/);
  });
  it('the synthetic drivers quote the values against the illustrative limits', () => {
    const low = syntheticDrivers(p({ albumin: 2.6, inr: 1.8 })).join(' ');
    expect(low).toMatch(/2\.6 g\/dL, below/);
    expect(low).toMatch(/1\.8, above/);
    expect(syntheticDrivers(NORMAL_PANEL).join(' ')).toMatch(/within the illustrative/);
  });
  it('the headline and the text alternative describe the whole panel', () => {
    expect(headline(p({ alt: 30, inr: 2 }))).toBe('Hepatocellular (liver cell injury). INR raised, albumin within limits.');
    const s = panelSummary(p({ bilirubin: 5, bilirubinFraction: 'conjugated' }));
    for (const word of ['AST', 'ALT', 'ALP', 'GGT', 'Bilirubin 5 times', 'mostly conjugated', 'albumin 4.2', 'INR 1.0']) expect(s).toContain(word);
  });
  it('all linked text is well formed and links only to known ids', () => {
    const texts = allLinkedText();
    expect(texts.length).toBeGreaterThan(80);
    expect(texts.flatMap((t) => markupErrors(t))).toEqual([]);
    const ids = texts.flatMap((t) => refsIn(t).map((r) => r.targetId));
    expect(ids.filter((id) => !knownId(id))).toEqual([]);
    // the canonical lab pages are all linked somewhere
    for (const id of ['lab.ast', 'lab.alt', 'lab.alp', 'lab.ggt', 'lab.bilirubin', 'lab.albumin', 'lab.pt-inr']) expect(ids, id).toContain(id);
  });
  it('never words a result as a diagnosis or gives a dose', () => {
    const all = allLinkedText().join(' ');
    expect(all).not.toMatch(/\bthe diagnosis is\b|\byou have\b|\bthis patient has\b/i);
    expect(all).not.toMatch(/\d\s?(mg|mcg|g|units)\b(?!\/dL)/i);
  });
});

describe('liver panel: synthetic cases and the quiz', () => {
  const EXPECTED: Record<string, [PatternId, SyntheticId]> = {
    traveler: ['hepatocellular', 'preserved'],
    'colicky-pain': ['cholestatic', 'preserved'],
    'heavy-drinking': ['hepatocellular', 'both'],
    'fasting-student': ['isolated-hyperbilirubinemia', 'preserved'],
    'swollen-abdomen': ['none', 'both'],
    'late-overdose': ['hepatocellular', 'inr-raised'],
    'new-medicine': ['mixed', 'preserved'],
    'healing-fracture': ['isolated-alp', 'preserved'],
    'frothy-urine': ['none', 'albumin-low'],
    'on-anticoagulant': ['none', 'inr-raised'],
    'routine-check': ['hepatocellular', 'preserved'],
    'painless-jaundice': ['cholestatic', 'inr-raised'],
  };
  it('each case classifies as its author intended', () => {
    expect(LIVER_CASES.map((c) => c.id).sort()).toEqual(Object.keys(EXPECTED).sort());
    for (const c of LIVER_CASES) {
      const k = classify(c.panel);
      expect([k.pattern, k.synthetic], c.id).toEqual(EXPECTED[c.id]);
    }
  });
  it('cases are complete, inside the control ranges, and cover every pattern', () => {
    const seen: Record<string, boolean> = {};
    for (const c of LIVER_CASES) {
      expect(c.history.length, c.id).toBeGreaterThan(60);
      expect(c.takeaway.length, c.id).toBeGreaterThan(80);
      expect(clampPanel(c.panel), c.id).toEqual(c.panel);
      seen[classify(c.panel).pattern] = true;
      // the menu label must not give the answer away
      expect(c.label, c.id).not.toMatch(/hepatocellular|cholesta|mixed|isolated|synthetic/i);
    }
    expect(PATTERN_IDS.filter((id) => !seen[id])).toEqual([]);
  });
  it('the cases carry their particular teaching flags', () => {
    const flags = (id: string) => classify(LIVER_CASES.filter((c) => c.id === id)[0].panel).flags;
    expect(flags('heavy-drinking')).toContain('ast-predominant');
    expect(flags('late-overdose')).toContain('injury-with-raised-inr');
    expect(flags('painless-jaundice')).toContain('cholestasis-with-raised-inr');
    expect(flags('healing-fracture')).toContain('alp-without-ggt');
    expect(flags('fasting-student')).toContain('unconjugated-bilirubin');
    expect(flags('on-anticoagulant')).toEqual([]);
  });
  it('marks both parts of a quiz answer', () => {
    const c = LIVER_CASES.filter((k) => k.id === 'heavy-drinking')[0];
    expect(markAnswer(c, 'hepatocellular', true)).toMatchObject({ patternCorrect: true, syntheticCorrect: true, correct: true });
    expect(markAnswer(c, 'hepatocellular', false)).toMatchObject({ patternCorrect: true, syntheticCorrect: false, correct: false });
    expect(markAnswer(c, 'cholestatic', true)).toMatchObject({ patternCorrect: false, correct: false, expectedPattern: 'hepatocellular' });
    expect(markAnswer(c, null, null).correct).toBe(false);
    const well = LIVER_CASES.filter((k) => k.id === 'traveler')[0];
    expect(markAnswer(well, 'hepatocellular', false).correct).toBe(true);
    expect(PATTERN_BY_ID[markAnswer(well, null, null).expectedPattern].title).toMatch(/Hepatocellular/);
  });
  it('the practice record is parsed defensively', () => {
    expect(parseRecord(null)).toEqual({});
    expect(parseRecord('not json')).toEqual({});
    expect(parseRecord('[true]')).toEqual({});
    expect(parseRecord(JSON.stringify({ traveler: true, 'new-medicine': false, unknown: true, 'frothy-urine': 'yes' }))).toEqual({ traveler: true, 'new-medicine': false });
    expect(recordSummary({ traveler: true, 'new-medicine': false })).toEqual({ attempted: 2, correct: 1, total: LIVER_CASES.length });
  });
});

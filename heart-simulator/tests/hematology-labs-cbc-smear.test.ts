import { describe, expect, it } from 'vitest';
import {
  ANALYTES, BACKGROUND_SOURCES, BLAST_PATTERN_MIN_PERCENT, CASE_BY_ID, CBC_CASES, EMPTY_ANSWER, FIELD_RADIUS, FIELD_SIZE, FILM_FINDINGS,
  INTERVAL_NOTE, KEY_ANALYTES, LARGE_PLATELET_RADIUS, LYMPHOCYTE_NUCLEUS_FRACTION, MENTZER_CUTOFF, NO_DIAGNOSIS_NOTE, PATTERNS, PATTERN_BY_ID, PATTERN_IDS,
  PATTERN_POINTS, PLATELET_COUNT_PER_DRAWN_PLATELET, PLATELET_RADIUS, RBC_BASE_RADIUS, RED_CELLS_DRAWN_MAX, SHAPE_VARIANTS, SPURIOUS_MCHC_G_DL, STORAGE_KEY,
  TEACHING_BANNER, TEST_LABEL, WBC_DRAWN_MAX, WHITE_CELL_KINDS, WHITE_CELL_RADIUS,
  absoluteCount, allLinkedIds, allLinkedText, apportion, cbcRows, classifyCase, deriveIndices, differentialTotal, drawnRadius, fieldSlots,
  filmDescription, filmFindings, filmParams, flagValue, flagsOf, layoutFilm, linesLow, markAttempt, mentzerIndex, parseRecord,
  patternOptions, readingSteps, recordSummary, seedOf, spuriousFlags, testOptions,
  type Answer, type CbcCase, type FilmFindingId,
} from '@/systems/hematology-labs/lib/cbcSmear';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { LAB_PANEL_IDS, LAB_TEST_IDS } from '@/platform/knowledge/ids';

const byId = (id: string): CbcCase => CASE_BY_ID[id];
const perfect = (c: CbcCase): Answer => {
  const f = flagsOf(c);
  return {
    flags: KEY_ANALYTES.reduce((m, id) => { m[id] = f[id]; return m; }, {} as Answer['flags']),
    findings: filmFindings(c), pattern: c.pattern, tests: c.nextTests.map((t) => t.id),
  };
};

describe('the count', () => {
  it('derives hematocrit, MCH and MCHC the way an analyzer does', () => {
    const ix = deriveIndices({ hb: 15, rbc: 5, mcv: 90 });
    expect(ix.hct).toBeCloseTo(45, 5);
    expect(ix.mch).toBeCloseTo(30, 5);
    expect(ix.mchc).toBeCloseTo(33.33, 2);
  });
  it('flags against the interval for the right sex, at the precision shown', () => {
    expect(flagValue('hb', 12.5, 'female')).toBe('normal');
    expect(flagValue('hb', 12.5, 'male')).toBe('low');
    expect(flagValue('hb', 17.6, 'male')).toBe('high');
    expect(flagValue('mcv', 79.6, 'female')).toBe('normal'); // shown as 80
    expect(flagValue('mcv', 79.4, 'female')).toBe('low');
    expect(flagValue('platelets', 150, 'male')).toBe('normal');
    expect(flagValue('blasts', 0.1, 'male')).toBe('high');
  });
  it('turns the differential into absolute counts', () => {
    expect(absoluteCount(1.8, 28)).toBeCloseTo(0.504, 5);
    const rows = cbcRows(byId('marrow-failure'));
    const row = (id: string) => rows.filter((r) => r.id === id)[0];
    // lymphocytes are 64% of the cells but a normal absolute number; the neutrophils are what is low
    expect(row('lymphocytes').percent).toBe(64);
    expect(row('lymphocytes').flag).toBe('normal');
    expect(row('neutrophils').flag).toBe('low');
  });
  it('every analyte has a usable interval and a known link', () => {
    for (const a of ANALYTES) {
      const ivs = 'low' in a.interval ? [a.interval] : [a.interval.female, a.interval.male];
      for (const iv of ivs) expect(iv.low, a.id).toBeLessThanOrEqual(iv.high);
      if (a.linkId) expect(knownId(a.linkId), a.id).toBe(true);
    }
    expect(cbcRows(CBC_CASES[0]).map((r) => r.id)).toEqual(ANALYTES.map((a) => a.id));
  });
});

describe('the cases', () => {
  it('have unique ids, a full differential and complete text', () => {
    expect(CBC_CASES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(CBC_CASES.map((c) => c.id)).size).toBe(CBC_CASES.length);
    for (const c of CBC_CASES) {
      expect(differentialTotal(c.cbc.differential), c.id).toBeCloseTo(100, 6);
      expect(c.history.length, c.id).toBeGreaterThan(60);
      expect(c.takeaway.length, c.id).toBeGreaterThan(60);
      expect(c.age, c.id).toBeGreaterThanOrEqual(18);
      expect(c.links.length, c.id).toBeGreaterThan(0);
    }
  });
  it('the rules give every case its stated pattern', () => {
    for (const c of CBC_CASES) expect(classifyCase(c), c.id).toBe(c.pattern);
  });
  it('every pattern is used by at least one case, and no trap is the right answer', () => {
    const used = CBC_CASES.map((c) => c.pattern);
    for (const id of PATTERN_IDS) expect(used, id).toContain(id);
    for (const c of CBC_CASES) {
      expect(c.trap.pattern, c.id).not.toBe(c.pattern);
      expect(PATTERN_BY_ID[c.trap.pattern], c.id).toBeTruthy();
    }
  });
  it('values stay physically plausible unless the case is about an impossible value', () => {
    for (const c of CBC_CASES) {
      const { mchc, hct } = deriveIndices(c.cbc);
      if (c.pattern === 'spurious-red-cell-indices') expect(mchc, c.id).toBeGreaterThan(SPURIOUS_MCHC_G_DL);
      else {
        expect(mchc, c.id).toBeGreaterThan(28);
        expect(mchc, c.id).toBeLessThanOrEqual(37);
      }
      expect(hct, c.id).toBeGreaterThan(15);
      expect(hct, c.id).toBeLessThan(60);
    }
  });
  it('next tests come from the Lab Explorer list, never overlap, and each has a reason', () => {
    const labIds = (LAB_TEST_IDS as readonly string[]).concat(LAB_PANEL_IDS as readonly string[]);
    for (const id of Object.keys(TEST_LABEL)) expect(labIds, id).toContain(id);
    for (const c of CBC_CASES) {
      const good = c.nextTests.map((t) => t.id), poor = c.lowValueTests.map((t) => t.id);
      expect(good.filter((id) => poor.indexOf(id) >= 0), c.id).toEqual([]);
      expect(new Set(good.concat(poor)).size, c.id).toBe(good.length + poor.length);
      expect(poor.length, c.id).toBeGreaterThanOrEqual(3);
      for (const t of c.nextTests.concat(c.lowValueTests)) {
        expect(TEST_LABEL[t.id], `${c.id} ${t.id}`).toBeTruthy();
        expect(t.why.length, `${c.id} ${t.id}`).toBeGreaterThan(20);
      }
      const labels = testOptions(c).map((t) => TEST_LABEL[t.id]);
      expect(labels).toEqual(labels.slice().sort());
    }
    expect(byId('normal-count').nextTests).toEqual([]);
  });
});

describe('the classification rules', () => {
  const base = byId('normal-count');
  const withCbc = (patch: Partial<CbcCase['cbc']>, morphology: CbcCase['morphology'] = {}) => ({ sex: base.sex, cbc: { ...base.cbc, ...patch }, morphology });
  it('sorts anemia by cell size', () => {
    expect(classifyCase(withCbc({ hb: 9, rbc: 4.0, mcv: 70 }))).toBe('microcytic-anemia');
    expect(classifyCase(withCbc({ hb: 9, rbc: 3.0, mcv: 90 }))).toBe('normocytic-anemia');
    expect(classifyCase(withCbc({ hb: 9, rbc: 2.4, mcv: 112 }))).toBe('macrocytic-anemia');
  });
  it('puts a sample problem before any interpretation', () => {
    // clumps beat a low platelet count, even with blasts reported
    expect(classifyCase(withCbc({ platelets: 40, differential: { ...base.cbc.differential, neutrophils: 38, blasts: 20 } }, { plateletClumps: 3 }))).toBe('spurious-thrombocytopenia');
    // clumps with a normal count are not a spurious LOW count
    expect(classifyCase(withCbc({}, { plateletClumps: 3 }))).toBe('normal');
    expect(classifyCase(withCbc({ rbc: 2.4, mcv: 112 }))).toBe('spurious-red-cell-indices');
  });
  it('fragments with few platelets outrank plain hemolysis, and blasts outrank both', () => {
    const anemic = { hb: 8, rbc: 2.6, mcv: 92 };
    expect(classifyCase(withCbc(anemic, { shapes: { fragment: 0.1 } }))).toBe('hemolysis');
    expect(classifyCase(withCbc({ ...anemic, platelets: 20 }, { shapes: { fragment: 0.1 } }))).toBe('microangiopathic');
    expect(classifyCase(withCbc({ ...anemic, platelets: 20, differential: { ...base.cbc.differential, neutrophils: 58 - BLAST_PATTERN_MIN_PERCENT, blasts: BLAST_PATTERN_MIN_PERCENT } }, { shapes: { fragment: 0.1 } }))).toBe('possible-acute-leukemia');
    // a trace of a shape below the threshold does not count
    expect(classifyCase(withCbc(anemic, { shapes: { fragment: 0.01 } }))).toBe('normocytic-anemia');
  });
  it('needs band forms above their interval for a left shift, and all three lines for pancytopenia', () => {
    const d = base.cbc.differential;
    expect(classifyCase(withCbc({ wbc: 18, differential: { ...d, neutrophils: 73, bands: 1, lymphocytes: 17 } }))).toBe('unclassified');
    expect(classifyCase(withCbc({ wbc: 18, differential: { ...d, neutrophils: 60, bands: 14, lymphocytes: 17 } }))).toBe('leukocytosis-left-shift');
    expect(classifyCase(withCbc({ hb: 8, rbc: 2.6, mcv: 92, platelets: 30 }))).toBe('normocytic-anemia');
    expect(classifyCase(withCbc({ hb: 8, rbc: 2.6, mcv: 92, platelets: 30, wbc: 2 }))).toBe('pancytopenia');
    expect(classifyCase(withCbc({ platelets: 600 }))).toBe('unclassified');
  });
  it('counts the cell lines that are low', () => {
    expect(linesLow(byId('normal-count'))).toBe(0);
    expect(linesLow(byId('iron-deficiency'))).toBe(1);
    expect(linesLow(byId('microangiopathy'))).toBe(2);
    expect(linesLow(byId('marrow-failure'))).toBe(3);
    expect(linesLow(byId('acute-leukemia'))).toBe(3); // a high total white count, but neutrophils are low
  });
  it('the Mentzer index separates the two microcytic cases', () => {
    expect(mentzerIndex(byId('thalassemia-trait').cbc)).toBeLessThan(MENTZER_CUTOFF);
    expect(mentzerIndex(byId('iron-deficiency').cbc)).toBeGreaterThan(MENTZER_CUTOFF);
  });
});

describe('spurious results', () => {
  it('flags platelet clumping and an impossible MCHC, and nothing in the other cases', () => {
    expect(spuriousFlags(byId('platelet-clumping')).map((f) => f.id)).toEqual(['platelet-clumps']);
    expect(spuriousFlags(byId('cold-agglutinin')).map((f) => f.id)).toEqual(['implausible-mchc']);
    for (const c of CBC_CASES) {
      if (c.id !== 'platelet-clumping' && c.id !== 'cold-agglutinin') expect(spuriousFlags(c), c.id).toEqual([]);
    }
  });
  it('the film of a spurious case shows what is really there', () => {
    const clumped = filmParams(byId('platelet-clumping'));
    expect(clumped.plateletEstimate).toBeGreaterThan(150);
    expect(clumped.platelets).toBe(Math.round(240 / PLATELET_COUNT_PER_DRAWN_PLATELET));
    expect(filmFindings(byId('platelet-clumping'))).toEqual(['platelet-clumps']);
    const cold = filmParams(byId('cold-agglutinin'));
    expect(cold.size).toBe('normal');
    expect(cold.hypochromic).toBe(false);
    expect(filmFindings(byId('cold-agglutinin'))).toEqual(['agglutination']);
  });
});

describe('the drawn film', () => {
  it('draws small cells smaller and large cells larger than normal, monotonically', () => {
    expect(drawnRadius(68)).toBeLessThan(drawnRadius(90));
    expect(drawnRadius(118)).toBeGreaterThan(drawnRadius(90));
    let last = 0;
    for (let mcv = 50; mcv <= 140; mcv += 5) { const r = drawnRadius(mcv); expect(r).toBeGreaterThanOrEqual(last); last = r; }
  });
  it('draws the cells in their true order of size: platelet, red cell, lymphocyte, neutrophil, monocyte', () => {
    // one unit of radius stands for about one micrometre of diameter (a normal red cell is about 7.5 µm across)
    const w = WHITE_CELL_RADIUS;
    expect(PLATELET_RADIUS).toBeGreaterThanOrEqual(2);
    expect(PLATELET_RADIUS).toBeLessThanOrEqual(4);
    expect(LARGE_PLATELET_RADIUS).toBeGreaterThan(4);
    expect(LARGE_PLATELET_RADIUS).toBeLessThan(RBC_BASE_RADIUS);
    expect(RBC_BASE_RADIUS).toBeGreaterThanOrEqual(7);
    expect(RBC_BASE_RADIUS).toBeLessThanOrEqual(8);
    // a small lymphocyte is only a little wider than a red cell
    expect(w.lymphocytes).toBeGreaterThan(RBC_BASE_RADIUS);
    expect(w.lymphocytes).toBeLessThanOrEqual(10);
    // the granulocytes: about one and a half times a red cell, the basophil no larger than the neutrophil
    expect(w.neutrophils).toBeGreaterThanOrEqual(10);
    expect(w.neutrophils).toBeLessThanOrEqual(15);
    expect(w.bands).toBe(w.neutrophils);
    expect(w.eosinophils).toBeGreaterThanOrEqual(w.neutrophils);
    expect(w.eosinophils).toBeLessThanOrEqual(17);
    expect(w.basophils).toBeGreaterThan(w.lymphocytes);
    expect(w.basophils).toBeLessThanOrEqual(w.neutrophils);
    // the monocyte is the largest normal blood cell, and visibly so
    expect(w.monocytes).toBeLessThanOrEqual(20);
    for (const k of WHITE_CELL_KINDS) if (k !== 'monocytes') expect(w.monocytes, k).toBeGreaterThan(w[k]);
    expect(w.monocytes).toBeGreaterThanOrEqual(1.25 * w.neutrophils);
    expect(w.blasts).toBeGreaterThan(w.neutrophils);
    // the size reference on a film: the nucleus of a small lymphocyte is about as wide as a normal red cell
    expect(Math.abs(w.lymphocytes * LYMPHOCYTE_NUCLEUS_FRACTION - RBC_BASE_RADIUS)).toBeLessThan(0.5);
    // and the film uses exactly these sizes
    for (const id of ['bacterial-infection', 'acute-leukemia', 'normal-count']) {
      const cells = layoutFilm(filmParams(byId(id)), seedOf(id));
      for (const d of cells) {
        if (d.kind === 'white') expect(d.r, `${id} ${String(d.variant)}`).toBe(w[d.variant as keyof typeof w]);
        if (d.kind === 'platelet') expect(d.r, id).toBe(d.variant === 'large-platelet' ? LARGE_PLATELET_RADIUS : PLATELET_RADIUS);
      }
    }
  });
  it('shares out white cells so that they add up exactly', () => {
    for (const c of CBC_CASES) {
      for (let n = 1; n <= WBC_DRAWN_MAX; n++) {
        const w = apportion(n, c.cbc.differential);
        expect(WHITE_CELL_KINDS.reduce((s, k) => s + w[k], 0), `${c.id} ${n}`).toBe(n);
      }
    }
    expect(apportion(10, byId('acute-leukemia').cbc.differential).blasts).toBe(9);
  });
  it('works out the expected film parameters for key cases', () => {
    const iron = filmParams(byId('iron-deficiency'));
    expect(iron.size).toBe('small');
    expect(iron.hypochromic).toBe(true);
    expect(iron.pallor).toBeGreaterThan(filmParams(byId('normal-count')).pallor);
    expect(iron.sizeVariation).toBeGreaterThan(filmParams(byId('thalassemia-trait')).sizeVariation);
    expect(filmParams(byId('b12-deficiency')).size).toBe('large');
    expect(filmParams(byId('b12-deficiency')).hypersegmented).toBe(true);
    expect(filmParams(byId('immune-thrombocytopenia')).platelets).toBeLessThan(3);
    expect(filmParams(byId('acute-leukemia')).white.blasts).toBeGreaterThan(5);
    expect(filmParams(byId('bacterial-infection')).white.bands).toBeGreaterThan(0);
    expect(filmParams(byId('marrow-failure')).redCells).toBeLessThan(filmParams(byId('normal-count')).redCells);
  });
  it('lays out exactly the cells in the parameters, inside the field, the same way every time', () => {
    expect(fieldSlots().length).toBeGreaterThanOrEqual(RED_CELLS_DRAWN_MAX + WBC_DRAWN_MAX);
    for (const c of CBC_CASES) {
      const p = filmParams(c);
      const cells = layoutFilm(p, seedOf(c.id));
      expect(layoutFilm(p, seedOf(c.id)), c.id).toEqual(cells);
      const count = (kind: string) => cells.filter((d) => d.kind === kind).length;
      expect(count('red'), c.id).toBe(p.redCells);
      expect(count('white'), c.id).toBe(WHITE_CELL_KINDS.reduce((s, k) => s + p.white[k], 0));
      expect(count('platelet'), c.id).toBe(p.platelets);
      expect(count('clump'), c.id).toBe(p.plateletClumps);
      for (const k of WHITE_CELL_KINDS) expect(cells.filter((d) => d.kind === 'white' && d.variant === k).length, `${c.id} ${k}`).toBe(p.white[k]);
      for (const v of SHAPE_VARIANTS) {
        const n = cells.filter((d) => d.kind === 'red' && d.variant === v).length;
        if (p.shapes[v] > 0) expect(n, `${c.id} ${v}`).toBeGreaterThan(0); else expect(n, `${c.id} ${v}`).toBe(0);
      }
      for (const d of cells) {
        const dist = Math.sqrt(Math.pow(d.x - FIELD_SIZE / 2, 2) + Math.pow(d.y - FIELD_SIZE / 2, 2));
        expect(dist, `${c.id} ${d.kind}`).toBeLessThanOrEqual(FIELD_RADIUS);
        expect(d.r, c.id).toBeGreaterThan(0);
      }
    }
    expect(layoutFilm(filmParams(CBC_CASES[0]), 1)).not.toEqual(layoutFilm(filmParams(CBC_CASES[0]), 2));
  });
  it('lists the film findings each case is built to show', () => {
    const expected: Record<string, FilmFindingId[]> = {
      'iron-deficiency': ['small-pale-cells'],
      'thalassemia-trait': ['small-pale-cells', 'target-cells'],
      'b12-deficiency': ['large-cells', 'hypersegmented'],
      'immune-hemolysis': ['spherocytes', 'polychromasia'],
      'sickle-cell': ['sickle-cells', 'target-cells', 'polychromasia'],
      microangiopathy: ['fragments', 'polychromasia', 'few-platelets'],
      'marrow-failure': ['few-platelets'],
      'immune-thrombocytopenia': ['few-platelets'],
      'bacterial-infection': ['left-shift'],
      'acute-leukemia': ['blasts', 'few-platelets'],
      'kidney-disease': [],
      'normal-count': [],
    };
    for (const id of Object.keys(expected)) expect(filmFindings(byId(id)), id).toEqual(expected[id]);
  });
  it('describes every film in words, naming each finding that is drawn', () => {
    for (const c of CBC_CASES) {
      const text = filmDescription(c);
      expect(text.length, c.id).toBe(3);
      for (const t of text) expect(t.length, c.id).toBeGreaterThan(20);
    }
    expect(filmDescription(byId('sickle-cell'))[0]).toContain('sickle cells');
    expect(filmDescription(byId('platelet-clumping'))[2]).toContain('5 clumps');
    expect(filmDescription(byId('acute-leukemia'))[1]).toContain('blasts');
    expect(filmDescription(byId('cold-agglutinin'))[0]).toContain('agglutination');
    expect(filmDescription(byId('normal-count'))[0]).toContain('No abnormal red cell shapes');
  });
});

describe('marking', () => {
  it('gives full marks for a perfect reading of every case', () => {
    for (const c of CBC_CASES) {
      const m = markAttempt(c, perfect(c));
      expect(m.points, c.id).toBe(m.max);
      expect(m.patternCorrect, c.id).toBe(true);
      expect(m.max, c.id).toBe(KEY_ANALYTES.length + m.findingMax + PATTERN_POINTS + m.testMax);
    }
  });
  it('an empty answer scores only what "nothing ticked" earns', () => {
    const abnormal = markAttempt(byId('microangiopathy'), EMPTY_ANSWER);
    expect(abnormal.points).toBe(0);
    expect(abnormal.keys.every((k) => k.given === null && !k.correct)).toBe(true);
    // a normal film and no tests needed: leaving both empty is the right answer
    const normal = markAttempt(byId('normal-count'), EMPTY_ANSWER);
    expect(normal.findingPoints).toBe(1);
    expect(normal.testPoints).toBe(1);
    expect(normal.points).toBe(2);
  });
  it('takes a point off for each over-called finding and each low-value test, never below zero', () => {
    const c = byId('microangiopathy');
    const a = perfect(c);
    const over = markAttempt(c, { ...a, findings: a.findings.concat(['blasts']), tests: a.tests.concat([c.lowValueTests[0].id]) });
    const full = markAttempt(c, a);
    expect(over.findingPoints).toBe(full.findingPoints - 1);
    expect(over.testPoints).toBe(full.testPoints - 1);
    expect(over.findings.filter((f) => f.id === 'blasts')[0]).toMatchObject({ present: false, ticked: true, correct: false });
    const allPoor = markAttempt(c, { ...EMPTY_ANSWER, tests: c.lowValueTests.map((t) => t.id), findings: ['blasts', 'sickle-cells'] });
    expect(allPoor.testPoints).toBe(0);
    expect(allPoor.findingPoints).toBe(0);
    expect(markAttempt(byId('normal-count'), { ...EMPTY_ANSWER, tests: ['lab.ferritin'] }).testPoints).toBe(0);
  });
  it('recognises the trap and marks each key value', () => {
    const c = byId('platelet-clumping');
    const m = markAttempt(c, { ...perfect(c), pattern: c.trap.pattern, flags: { hb: 'normal', mcv: 'normal', wbc: 'normal', platelets: 'normal' } });
    expect(m.patternCorrect).toBe(false);
    expect(m.fellForTrap).toBe(true);
    expect(m.patternPoints).toBe(0);
    // the analyzer's platelet count IS low as printed; the film then shows it is not real
    expect(m.keys.filter((k) => k.id === 'platelets')[0]).toMatchObject({ expected: 'low', given: 'normal', correct: false });
    expect(m.keyPoints).toBe(3);
  });
  it('offers the right pattern and the trap among six options, in a fixed order', () => {
    for (const c of CBC_CASES) {
      const o = patternOptions(c);
      expect(o.length, c.id).toBe(6);
      expect(new Set(o).size, c.id).toBe(6);
      expect(o, c.id).toContain(c.pattern);
      expect(o, c.id).toContain(c.trap.pattern);
      expect(o, c.id).toEqual(PATTERN_IDS.filter((id) => o.indexOf(id) >= 0));
    }
    expect(patternOptions(CBC_CASES[0], 99).length).toBe(PATTERN_IDS.length);
  });
});

describe('feedback text', () => {
  it('walks the same seven steps for every case and flags the sample problem in step 1', () => {
    for (const c of CBC_CASES) {
      const steps = readingSteps(c);
      expect(steps.length, c.id).toBe(7);
      steps.forEach((s, i) => { expect(s.title.indexOf(`${i + 1}. `), c.id).toBe(0); expect(s.text.length, c.id).toBeGreaterThan(40); });
      expect(steps[6].text, c.id).toContain(PATTERN_BY_ID[c.pattern].title);
    }
    expect(readingSteps(byId('platelet-clumping'))[0].text).toContain('clumps');
    expect(readingSteps(byId('platelet-clumping'))[4].text).toContain('not reliable');
    expect(readingSteps(byId('cold-agglutinin'))[0].text).toContain('MCHC');
    expect(readingSteps(byId('thalassemia-trait'))[2].text).toContain('Mentzer');
    expect(readingSteps(byId('normal-count'))[2].text).not.toContain('Mentzer');
  });
  it('every link is well formed and points to a known id', () => {
    for (const t of allLinkedText()) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), `${r.targetId} in: ${t.slice(0, 60)}`).toBe(true);
    }
    for (const id of allLinkedIds()) expect(knownId(id), id).toBe(true);
    for (const p of PATTERNS) expect(p.links.length, p.id).toBeGreaterThan(0);
    for (const f of FILM_FINDINGS) expect(refsIn(f.meaning).length, f.id).toBeGreaterThan(0);
  });
  it('carries the required notices and only registered sources', () => {
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(INTERVAL_NOTE).toMatch(/illustrative/);
    expect(NO_DIAGNOSIS_NOTE).toMatch(/must not be used to interpret a real/);
    expect(STORAGE_KEY).toBe('cardiosim.hematology-labs.cbcSmear');
    expect(BACKGROUND_SOURCES.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
  });
  it('writes no drug doses', () => {
    const all = allLinkedText().concat(CBC_CASES.map((c) => c.history)).join(' ');
    expect(all).not.toMatch(/\d\s?(mg|mcg|micrograms|units\/kg|mL\/kg|IU)\b/);
  });
});

describe('practice record', () => {
  it('parses stored data defensively', () => {
    expect(parseRecord(null)).toEqual({});
    expect(parseRecord('not json')).toEqual({});
    expect(parseRecord('[1,2]')).toEqual({});
    expect(parseRecord(JSON.stringify({ 'iron-deficiency': true, 'sickle-cell': false, nope: true, 'normal-count': 'yes' }))).toEqual({ 'iron-deficiency': true, 'sickle-cell': false });
  });
  it('summarises the record', () => {
    expect(recordSummary({ 'iron-deficiency': true, 'sickle-cell': false })).toEqual({ attempted: 2, correct: 1, total: CBC_CASES.length });
    expect(recordSummary({})).toEqual({ attempted: 0, correct: 0, total: CBC_CASES.length });
  });
});

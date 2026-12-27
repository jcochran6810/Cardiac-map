import { describe, expect, it } from 'vitest';
import {
  APTT_STEPS, GROUPS, INTERVENTIONS, INTERVENTION_BY_ID, MODEL_LIMITS, NORMAL_PATTERN, PATHWAYS, PT_STEPS, QUIZ_ITEMS, QUIZ_OPTION_COUNT,
  RELATED_PAGES, SOURCES, STEPS, STEP_BY_ID, STORAGE_KEY, TESTS, TEST_IDS, VITAMIN_K_DEPENDENT_STEPS,
  affectedPathways, clottingTimesFromSteps, describeDiagram, directionArrow, directionLabel, gradeQuiz, interventionsFitting, interventionsInGroup,
  patternKey, patternText, patternsOverlap, quizOptions, resultsFor, seededRandom, stepStatus,
  type Direction, type InterventionId, type PathwayId, type StepId,
} from '@/systems/hematology-labs/lib/coagulationCascade';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED: InterventionId[] = [
  'fviii-low', 'fix-low', 'fxi-low', 'fxii-low', 'fvii-low', 'fx-low', 'fv-low', 'prothrombin-low', 'fibrinogen-low', 'fxiii-low', 'platelets-low', 'vwf-low',
  'unfractionated-heparin', 'lmw-heparin', 'vitamin-k-antagonist', 'direct-xa-inhibitor', 'direct-thrombin-inhibitor', 'antiplatelet', 'tranexamic-acid',
  'liver-disease', 'vitamin-k-deficiency', 'dic',
];
const notNormal = (d: Direction) => d !== 'normal';
const affected = (id: InterventionId) => Object.keys(INTERVENTION_BY_ID[id].effects) as StepId[];
const linkedTexts = (): string[] =>
  INTERVENTIONS.flatMap((i) => [i.explanation, i.notDetected])
    .concat(TEST_IDS.flatMap((t) => [TESTS[t].measures, TESTS[t].blindTo]))
    .concat((Object.keys(PATHWAYS) as PathwayId[]).map((p) => PATHWAYS[p].text))
    .concat(MODEL_LIMITS);

describe('coagulation cascade: the diagram', () => {
  it('has every step once, each in a known pathway, with a role', () => {
    const ids = STEPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(15);
    for (const s of STEPS) {
      expect(PATHWAYS[s.pathway], s.id).toBeTruthy();
      expect(s.role.length, s.id).toBeGreaterThan(20);
      expect(STEP_BY_ID[s.id]).toBe(s);
    }
  });
  it('names factor II as prothrombin: thrombin is its activated form, never "thrombin (II)"', () => {
    expect(STEP_BY_ID.thrombin.label).toBe('II → thrombin');
    expect(STEP_BY_ID.thrombin.name).toBe('Prothrombin (factor II) to thrombin');
    for (const s of STEPS) expect(s.label, s.id).not.toMatch(/thrombin \(II\)/i);
    expect(STEP_BY_ID.fibrinogen.label).toBe('Fibrinogen (I)');
    expect(INTERVENTION_BY_ID['prothrombin-low'].short).toBe('Prothrombin (II)');
  });
  it('runs in the classic order: XII, XI, IX with VIII; tissue factor with VII; then X with V, II, I, and XIII last', () => {
    const order = STEPS.map((s) => s.id);
    const before = (a: StepId, b: StepId) => expect(order.indexOf(a), `${a} before ${b}`).toBeLessThan(order.indexOf(b));
    before('fxii', 'fxi'); before('fxi', 'fix'); before('fix', 'fx'); before('tf-fvii', 'fx');
    before('fx', 'thrombin'); before('thrombin', 'fibrinogen'); before('fibrinogen', 'fxiii');
    expect(STEPS.filter((s) => s.pathway === 'intrinsic').map((s) => s.label)).toEqual(['XII', 'XI', 'IX', 'VIII']);
    expect(STEPS.filter((s) => s.pathway === 'extrinsic').map((s) => s.label)).toEqual(['TF + VII']);
    expect(STEPS.filter((s) => s.pathway === 'common').map((s) => s.label)).toEqual(['X', 'V', 'II → thrombin', 'Fibrinogen (I)', 'XIII']);
  });
  it('the PT reads the extrinsic and common steps, the aPTT the intrinsic and common steps', () => {
    expect(PT_STEPS.map((s) => STEP_BY_ID[s].pathway).every((p) => p === 'extrinsic' || p === 'common')).toBe(true);
    expect(APTT_STEPS.map((s) => STEP_BY_ID[s].pathway).every((p) => p === 'intrinsic' || p === 'common')).toBe(true);
    expect(STEPS.filter((s) => s.pathway === 'intrinsic').every((s) => APTT_STEPS.indexOf(s.id) >= 0 && PT_STEPS.indexOf(s.id) < 0)).toBe(true);
    expect(STEPS.filter((s) => s.pathway === 'extrinsic').every((s) => PT_STEPS.indexOf(s.id) >= 0 && APTT_STEPS.indexOf(s.id) < 0)).toBe(true);
  });
  it('neither clotting time reads factor XIII, platelets, von Willebrand factor, the brakes or fibrinolysis', () => {
    for (const s of ['fxiii', 'platelet-plug', 'vwf', 'antithrombin', 'protein-c-s', 'plasmin'] as StepId[]) {
      expect(PT_STEPS.indexOf(s), s).toBe(-1);
      expect(APTT_STEPS.indexOf(s), s).toBe(-1);
    }
    expect(clottingTimesFromSteps(['fxiii', 'platelet-plug'])).toEqual({ pt: 'normal', aptt: 'normal' });
  });
  it('clottingTimesFromSteps follows the pathway lists', () => {
    expect(clottingTimesFromSteps([])).toEqual({ pt: 'normal', aptt: 'normal' });
    expect(clottingTimesFromSteps(['tf-fvii'])).toEqual({ pt: 'up', aptt: 'normal' });
    expect(clottingTimesFromSteps(['fviii'])).toEqual({ pt: 'normal', aptt: 'up' });
    expect(clottingTimesFromSteps(['fx'])).toEqual({ pt: 'up', aptt: 'up' });
    expect(clottingTimesFromSteps(['fix', 'tf-fvii'])).toEqual({ pt: 'up', aptt: 'up' });
  });
});

describe('coagulation cascade: the rule table', () => {
  it('covers every intervention in the brief, once, in three groups', () => {
    expect(INTERVENTIONS.map((i) => i.id).sort()).toEqual(REQUIRED.slice().sort());
    expect(GROUPS.reduce((n, g) => n + interventionsInGroup(g).length, 0)).toBe(INTERVENTIONS.length);
    for (const g of GROUPS) expect(interventionsInGroup(g).length, g).toBeGreaterThanOrEqual(3);
  });
  it('every row is complete: effects on real steps, five directions, an explanation and a blind spot', () => {
    for (const i of INTERVENTIONS) {
      expect(affected(i.id).length, i.id).toBeGreaterThan(0);
      for (const s of affected(i.id)) expect(STEP_BY_ID[s], `${i.id} ${s}`).toBeTruthy();
      expect(Object.keys(i.results).sort(), i.id).toEqual(TEST_IDS.slice().sort());
      expect(i.explanation.length, i.id).toBeGreaterThan(120);
      expect(i.notDetected.length, i.id).toBeGreaterThan(60);
      expect(i.short.length, i.id).toBeLessThanOrEqual(30);
      expect(i.related.length, i.id).toBeGreaterThanOrEqual(2);
      for (const t of Object.keys(i.testNotes ?? {})) expect(TEST_IDS.indexOf(t as never), `${i.id} note ${t}`).toBeGreaterThanOrEqual(0);
    }
  });
  it('a clotting time is never "shortened", and nothing in the table raises fibrinogen or the platelet count', () => {
    for (const i of INTERVENTIONS) {
      for (const t of ['pt', 'aptt'] as const) expect(['normal', 'up', 'up-or-normal'], `${i.id} ${t}`).toContain(i.results[t]);
      for (const t of ['fibrinogen', 'platelets'] as const) expect(['normal', 'down', 'down-or-normal'], `${i.id} ${t}`).toContain(i.results[t]);
      expect(['normal', 'up', 'up-or-normal'], `${i.id} ddimer`).toContain(i.results.ddimer);
    }
  });
  it('single missing parts follow the pathway rule', () => {
    for (const i of interventionsInGroup('component')) {
      const rule = clottingTimesFromSteps(affected(i.id));
      expect(notNormal(i.results.pt), `${i.id} PT`).toBe(rule.pt === 'up');
      expect(notNormal(i.results.aptt), `${i.id} aPTT`).toBe(rule.aptt === 'up');
    }
  });
  it('a definitely prolonged clotting time always has an affected step that the test reads', () => {
    for (const i of INTERVENTIONS) {
      if (i.results.pt === 'up') expect(affected(i.id).some((s) => PT_STEPS.indexOf(s) >= 0), `${i.id} PT`).toBe(true);
      if (i.results.aptt === 'up') expect(affected(i.id).some((s) => APTT_STEPS.indexOf(s) >= 0), `${i.id} aPTT`).toBe(true);
    }
  });
  it('teaches the classic patterns', () => {
    const r = (id: InterventionId) => INTERVENTION_BY_ID[id].results;
    expect(r('fviii-low')).toEqual({ ...NORMAL_PATTERN, aptt: 'up' });
    expect(patternKey(r('fix-low'))).toBe(patternKey(r('fviii-low'))); // hemophilia A and B look the same
    expect(r('fvii-low')).toEqual({ ...NORMAL_PATTERN, pt: 'up' });
    expect(r('fxii-low').aptt).toBe('up');
    expect(r('platelets-low')).toEqual({ ...NORMAL_PATTERN, platelets: 'down' });
    expect(r('unfractionated-heparin')).toEqual({ ...NORMAL_PATTERN, aptt: 'up' });
    expect(r('vitamin-k-antagonist').pt).toBe('up');
    expect(patternKey(r('vitamin-k-deficiency'))).toBe(patternKey(r('vitamin-k-antagonist')));
    expect(r('dic')).toEqual({ pt: 'up', aptt: 'up', fibrinogen: 'down', platelets: 'down', ddimer: 'up' });
    expect(r('fibrinogen-low').fibrinogen).toBe('down');
  });
  it('what the tests miss stays normal: factor XIII, antiplatelet drugs, tranexamic acid', () => {
    for (const id of ['fxiii-low', 'antiplatelet', 'tranexamic-acid'] as InterventionId[]) expect(INTERVENTION_BY_ID[id].results, id).toEqual(NORMAL_PATTERN);
  });
  it('direct oral anticoagulants never promise an abnormal clotting time', () => {
    for (const id of ['direct-xa-inhibitor', 'direct-thrombin-inhibitor', 'lmw-heparin'] as InterventionId[]) {
      const r = INTERVENTION_BY_ID[id].results;
      expect(r.pt, id).not.toBe('up');
      expect(r.aptt, id).not.toBe('up');
    }
  });
  it('vitamin K rows reduce exactly the vitamin K dependent steps; liver disease spares factor VIII', () => {
    for (const id of ['vitamin-k-antagonist', 'vitamin-k-deficiency'] as InterventionId[]) {
      expect(affected(id).sort(), id).toEqual(VITAMIN_K_DEPENDENT_STEPS.slice().sort());
    }
    expect(INTERVENTION_BY_ID['liver-disease'].effects.fviii).toBeUndefined();
    expect(INTERVENTION_BY_ID.dic.effects.fviii).toBe('consumed');
  });
  it('heparins act through antithrombin; the diagram effects match the drug class', () => {
    expect(INTERVENTION_BY_ID['unfractionated-heparin'].effects).toEqual({ antithrombin: 'increased', thrombin: 'blocked', fx: 'blocked' });
    expect(INTERVENTION_BY_ID['lmw-heparin'].effects).toEqual({ antithrombin: 'increased', fx: 'blocked' });
    expect(INTERVENTION_BY_ID['direct-xa-inhibitor'].effects).toEqual({ fx: 'blocked' });
    expect(INTERVENTION_BY_ID['direct-thrombin-inhibitor'].effects).toEqual({ thrombin: 'blocked' });
    expect(INTERVENTION_BY_ID.antiplatelet.effects).toEqual({ 'platelet-plug': 'blocked' });
    expect(INTERVENTION_BY_ID['tranexamic-acid'].effects).toEqual({ plasmin: 'blocked' });
  });
});

describe('coagulation cascade: derived views', () => {
  it('nothing selected is the normal baseline', () => {
    expect(resultsFor(null)).toEqual(NORMAL_PATTERN);
    const status = stepStatus(null);
    expect(STEPS.every((s) => status[s.id] === 'normal')).toBe(true);
    expect(affectedPathways(null)).toEqual([]);
    expect(describeDiagram(null)).toMatch(/every step is working/);
  });
  it('stepStatus and affectedPathways follow the effects', () => {
    expect(stepStatus('fviii-low').fviii).toBe('reduced');
    expect(stepStatus('fviii-low').fix).toBe('normal');
    expect(affectedPathways('fviii-low')).toEqual(['intrinsic']);
    expect(affectedPathways('fvii-low')).toEqual(['extrinsic']);
    expect(affectedPathways('vwf-low')).toEqual(['primary', 'intrinsic']);
    expect(affectedPathways('tranexamic-acid')).toEqual(['fibrinolysis']);
    expect(affectedPathways('dic').length).toBe(6);
  });
  it('the text alternative names every affected step', () => {
    for (const i of INTERVENTIONS) {
      const text = describeDiagram(i.id);
      expect(text, i.id).toContain(i.label);
      for (const s of affected(i.id)) expect(text, `${i.id} ${s}`).toContain(STEP_BY_ID[s].name);
    }
  });
  it('labels read as clotting times for PT and aPTT and as amounts for the rest', () => {
    expect(directionLabel('pt', 'up')).toBe('Prolonged');
    expect(directionLabel('aptt', 'up-or-normal')).toBe('Normal or prolonged');
    expect(directionLabel('ddimer', 'up')).toBe('Raised');
    expect(directionLabel('platelets', 'down')).toBe('Low');
    expect(directionLabel('fibrinogen', 'down-or-normal')).toBe('Normal or low');
    expect(directionArrow('normal')).toBe('↔');
    expect(patternText(NORMAL_PATTERN)).toBe('PT / INR: normal; aPTT: normal; Fibrinogen: normal; Platelet count: normal; D-dimer: normal');
  });
  it('patternsOverlap is symmetric and treats either/or directions as both outcomes', () => {
    const a = INTERVENTION_BY_ID['fviii-low'].results;
    const vwf = INTERVENTION_BY_ID['vwf-low'].results;
    expect(patternsOverlap(a, a)).toBe(true);
    expect(patternsOverlap(a, vwf)).toBe(true); // aPTT up fits "normal or prolonged"
    expect(patternsOverlap(vwf, NORMAL_PATTERN)).toBe(true);
    expect(patternsOverlap(a, NORMAL_PATTERN)).toBe(false);
    for (const x of INTERVENTIONS) for (const y of INTERVENTIONS) expect(patternsOverlap(x.results, y.results)).toBe(patternsOverlap(y.results, x.results));
    // liver disease and DIC can look alike on these five tests
    expect(patternsOverlap(INTERVENTION_BY_ID['liver-disease'].results, INTERVENTION_BY_ID.dic.results)).toBe(true);
    expect(interventionsFitting(NORMAL_PATTERN).map((i) => i.id)).toEqual(expect.arrayContaining(['fxiii-low', 'antiplatelet', 'vwf-low', 'direct-xa-inhibitor']));
  });
});

describe('coagulation cascade: quiz', () => {
  it('has at least eight questions with distinct answers that exist in the table', () => {
    expect(QUIZ_ITEMS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(QUIZ_ITEMS.map((q) => q.id)).size).toBe(QUIZ_ITEMS.length);
    expect(new Set(QUIZ_ITEMS.map((q) => q.answer)).size).toBe(QUIZ_ITEMS.length);
    for (const q of QUIZ_ITEMS) {
      expect(INTERVENTION_BY_ID[q.answer], q.id).toBeTruthy();
      expect(q.stem.length, q.id).toBeGreaterThan(40);
      expect(q.reasoning.length, q.id).toBeGreaterThan(40);
    }
  });
  it('options: four, unique, include the answer, and no distractor could give the same results', () => {
    for (const q of QUIZ_ITEMS) {
      for (const seed of [1, 2, 3, 77, 1001, 987654]) {
        const options = quizOptions(q, seed);
        expect(options.length, q.id).toBe(QUIZ_OPTION_COUNT);
        expect(new Set(options).size, q.id).toBe(QUIZ_OPTION_COUNT);
        expect(options, q.id).toContain(q.answer);
        for (const o of options) {
          if (o !== q.answer) expect(patternsOverlap(INTERVENTION_BY_ID[o].results, INTERVENTION_BY_ID[q.answer].results), `${q.id} ${o}`).toBe(false);
        }
      }
    }
  });
  it('option order is fixed by the seed and the answer is not always first', () => {
    const q = QUIZ_ITEMS[0];
    expect(quizOptions(q, 5)).toEqual(quizOptions(q, 5));
    const positions = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) positions.add(quizOptions(q, seed).indexOf(q.answer));
    expect(positions.size).toBeGreaterThan(1);
    const r = seededRandom(42);
    const v = [r(), r(), r()];
    expect(v.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(new Set(v).size).toBe(3);
  });
  it('grading marks the answer and lists other causes with the same pattern', () => {
    const q = QUIZ_ITEMS.filter((x) => x.answer === 'fviii-low')[0];
    expect(gradeQuiz(q, 'fviii-low').correct).toBe(true);
    const wrong = gradeQuiz(q, 'dic');
    expect(wrong.correct).toBe(false);
    expect(wrong.answer).toBe('fviii-low');
    expect(wrong.alsoFits).toEqual(expect.arrayContaining(['fix-low', 'fxi-low', 'fxii-low', 'unfractionated-heparin']));
    expect(wrong.alsoFits).not.toContain('fviii-low');
    expect(wrong.alsoFits).not.toContain('fvii-low');
  });
});

describe('coagulation cascade: text and safety', () => {
  it('every link is well formed and points at a known page', () => {
    for (const text of linkedTexts()) {
      expect(markupErrors(text), text).toEqual([]);
      for (const ref of refsIn(text)) expect(knownId(ref.targetId), `${ref.targetId} in: ${text.slice(0, 60)}`).toBe(true);
    }
    const ids = INTERVENTIONS.flatMap((i) => i.related).concat(RELATED_PAGES).concat(TEST_IDS.map((t) => TESTS[t].linkId));
    for (const id of ids) expect(knownId(id), id).toBe(true);
  });
  it('gives no doses, units or numeric thresholds anywhere', () => {
    const all = linkedTexts().concat(QUIZ_ITEMS.flatMap((q) => [q.stem, q.reasoning])).concat(INTERVENTIONS.flatMap((i) => Object.keys(i.testNotes ?? {}).map((k) => (i.testNotes as Record<string, string>)[k])));
    for (const text of all) {
      expect(text, text).not.toMatch(/\d+(\.\d+)?\s?(mg|mcg|micrograms?|g\/L|units?|IU|mL|ml|seconds?|sec|%|×\s?10)\b/i);
      expect(text, text).not.toMatch(/\bINR (of|above|below|over|under|>|<)\s?\d/i);
    }
  });
  it('sources exist in the register and the storage key is namespaced', () => {
    for (const s of SOURCES) expect(SOURCE_BY_ID[s], s).toBeTruthy();
    expect(STORAGE_KEY).toBe('cardiosim.hematology-labs.coagulation-cascade');
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(4);
  });
});

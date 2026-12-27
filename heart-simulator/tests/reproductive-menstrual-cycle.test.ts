import { describe, expect, it } from 'vitest';
import {
  CURVE, DEFAULT_CYCLE_LENGTH, HCG_DOUBLING_DAYS, HORMONES, IMPLANTATION_DAYS_AFTER_OVULATION, LUTEAL_PHASE_DAYS, MAX_CYCLE_LENGTH,
  MENSES_DAYS, MIN_CYCLE_LENGTH, MODEL_NOTE, MODEL_SOURCES, PREGNANCY_EXTRA_DAYS, QUIZ_PROMPTS, SAMPLES_PER_DAY, SCENARIOS, SCENARIO_BY_ID,
  TREND_OPTIONS, clampCycleLength, curve, endometriumAt, feedbackAt, levelWord, levelsAt, ovaryAt, ovulates, ovulationDay, peakDay, phaseAt,
  timelineDays, trendOver, type CycleParams, type HormoneId, type ScenarioId,
} from '@/systems/reproductive/lib/menstrualCycle';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const ALL: ScenarioId[] = ['typical', 'anovulatory', 'combined-contraception', 'early-pregnancy', 'perimenopause'];
const LENGTHS = [21, 24, 28, 31, 35];
const HORMONE_IDS: HormoneId[] = ['fsh', 'lh', 'estradiol', 'progesterone', 'hcg'];
const typical = (cycleLength = 28): CycleParams => ({ scenario: 'typical', cycleLength });
const P = (scenario: ScenarioId, cycleLength = 28): CycleParams => ({ scenario, cycleLength });
const arrow = (p: CycleParams, day: number, id: string) => feedbackAt(p, day).filter((a) => a.id === id)[0];

describe('cycle timing', () => {
  it('clamps the cycle length to the allowed range and rounds it', () => {
    expect(clampCycleLength(10)).toBe(MIN_CYCLE_LENGTH);
    expect(clampCycleLength(60)).toBe(MAX_CYCLE_LENGTH);
    expect(clampCycleLength(27.6)).toBe(28);
    expect(clampCycleLength(NaN)).toBe(DEFAULT_CYCLE_LENGTH);
  });
  it('places ovulation a fixed luteal phase before the end, so length changes the follicular phase only', () => {
    expect(ovulationDay(28)).toBe(14);
    for (const n of LENGTHS) expect(n - ovulationDay(n)).toBe(LUTEAL_PHASE_DAYS);
    expect(ovulationDay(35) - ovulationDay(21)).toBe(14);
  });
  it('shows one cycle, or two extra weeks in early pregnancy', () => {
    for (const n of LENGTHS) {
      expect(timelineDays(typical(n))).toBe(n);
      expect(timelineDays(P('early-pregnancy', n))).toBe(n + PREGNANCY_EXTRA_DAYS);
    }
  });
});

describe('hormone curves', () => {
  it('stay within 0 to 100 and are finite for every scenario, length and day', () => {
    for (const s of ALL) for (const n of LENGTHS) {
      const p = P(s, n);
      for (let d = 1; d <= timelineDays(p); d += 0.5) {
        const l = levelsAt(p, d);
        for (const h of HORMONE_IDS) {
          expect(isFinite(l[h]), `${s} ${n} ${d} ${h}`).toBe(true);
          expect(l[h]).toBeGreaterThanOrEqual(0);
          expect(l[h]).toBeLessThanOrEqual(100);
        }
      }
    }
  });
  it('are deterministic', () => {
    expect(levelsAt(typical(), 13)).toEqual(levelsAt(typical(), 13));
    expect(curve(typical(), 'lh')).toEqual(curve(typical(), 'lh'));
  });
  it('typical cycle: estradiol peaks, then LH, then ovulation, then progesterone a week later, at every length', () => {
    for (const n of LENGTHS) {
      const p = typical(n);
      const ov = ovulationDay(n);
      expect(peakDay(p, 'estradiol'), `length ${n}`).toBe(ov - 2);
      expect(peakDay(p, 'lh'), `length ${n}`).toBe(ov - 1);
      expect(peakDay(p, 'progesterone'), `length ${n}`).toBe(ov + 7);
      expect(peakDay(p, 'estradiol')).toBeLessThan(peakDay(p, 'lh'));
    }
  });
  it('typical cycle: the LH surge is narrow and FSH has a smaller surge with it', () => {
    const p = typical();
    const peak = levelsAt(p, 13);
    expect(peak.lh).toBeGreaterThan(90);
    expect(levelsAt(p, 10).lh).toBeLessThan(15);
    expect(levelsAt(p, 16).lh).toBeLessThan(15);
    expect(peak.fsh).toBeGreaterThan(levelsAt(p, 9).fsh + 15);
    expect(peak.fsh).toBeLessThan(peak.lh);
  });
  it('typical cycle: progesterone is low before ovulation, and estradiol has a lower second (luteal) peak', () => {
    const p = typical();
    for (let d = 2; d <= 13; d++) expect(levelsAt(p, d).progesterone, `day ${d}`).toBeLessThan(10);
    const luteal = levelsAt(p, 21).estradiol;
    expect(luteal).toBeGreaterThan(levelsAt(p, 16).estradiol);
    expect(luteal).toBeGreaterThan(levelsAt(p, 27).estradiol);
    expect(luteal).toBeLessThan(levelsAt(p, 12).estradiol);
  });
  it('typical cycle: FSH falls through the mid-follicular phase and rises again across the turn of the cycle', () => {
    const p = typical();
    expect(levelsAt(p, 3).fsh).toBeGreaterThan(levelsAt(p, 9).fsh);
    expect(levelsAt(p, 28).fsh).toBeGreaterThan(levelsAt(p, 22).fsh);
  });
  it('typical cycle repeats: the day after the last day matches day 1', () => {
    for (const n of LENGTHS) {
      const a = levelsAt(typical(n), 1), b = levelsAt(typical(n), n + 1);
      for (const h of HORMONE_IDS) expect(Math.abs(a[h] - b[h]), `${n} ${h}`).toBeLessThan(0.2);
    }
  });
  it('has no hCG outside early pregnancy', () => {
    for (const s of ALL) if (s !== 'early-pregnancy') {
      for (let d = 1; d <= 28; d++) expect(levelsAt(P(s), d).hcg).toBe(0);
    }
  });
  it('samples the curve evenly from day 1 to the last day', () => {
    const c = curve(P('early-pregnancy', 30), 'hcg');
    expect(c[0].day).toBe(1);
    expect(c[c.length - 1].day).toBe(30 + PREGNANCY_EXTRA_DAYS);
    expect(c.length).toBe((30 + PREGNANCY_EXTRA_DAYS - 1) * SAMPLES_PER_DAY + 1);
  });
});

describe('scenarios', () => {
  it('no ovulation: no LH surge, progesterone stays low, estradiol has no sharp peak', () => {
    const p = P('anovulatory');
    for (let d = 1; d <= 28; d++) {
      const l = levelsAt(p, d);
      expect(l.lh).toBeLessThan(20);
      expect(l.progesterone).toBeLessThan(10);
      expect(l.estradiol).toBeLessThan(CURVE.estradiol.follicularPeak / 2);
      expect(l.estradiol).toBeGreaterThan(15);
    }
    expect(ovulates('anovulatory')).toBe(false);
  });
  it('combined contraception: the body’s own hormones stay low and flat, below the typical baseline', () => {
    const p = P('combined-contraception');
    for (let d = 1; d <= 28; d++) {
      const l = levelsAt(p, d);
      expect(l).toEqual(levelsAt(p, 1));
      expect(l.fsh).toBeLessThan(CURVE.fsh.base);
      expect(l.lh).toBeLessThan(CURVE.lh.base);
      expect(l.estradiol).toBeLessThan(10);
      expect(l.progesterone).toBeLessThan(10);
    }
    expect(ovulates('combined-contraception')).toBe(false);
  });
  it('early pregnancy: identical to the typical cycle until after ovulation (apart from the absent next cycle)', () => {
    for (let d = 1; d <= 14; d++) {
      const a = levelsAt(typical(), d), b = levelsAt(P('early-pregnancy'), d);
      for (const h of HORMONE_IDS) expect(Math.abs(a[h] - b[h]), `day ${d} ${h}`).toBeLessThan(0.5);
    }
  });
  it('early pregnancy: hCG starts at implantation and doubles at the stated rate', () => {
    const p = P('early-pregnancy');
    const start = ovulationDay(28) + IMPLANTATION_DAYS_AFTER_OVULATION;
    expect(levelsAt(p, start - 1).hcg).toBe(0);
    const a = levelsAt(p, 36).hcg, b = levelsAt(p, 36 + HCG_DOUBLING_DAYS).hcg;
    expect(b / a).toBeGreaterThan(1.9);
    expect(b / a).toBeLessThan(2.1);
    for (let d = start + 4; d < timelineDays(p); d++) expect(levelsAt(p, d + 1).hcg).toBeGreaterThan(levelsAt(p, d).hcg);
    expect(levelsAt(p, timelineDays(p)).hcg).toBe(100);
  });
  it('early pregnancy: progesterone and estradiol stay high and FSH and LH stay low where the typical cycle would turn over', () => {
    const preg = P('early-pregnancy');
    expect(levelsAt(preg, 28).progesterone).toBeGreaterThan(85);
    expect(levelsAt(typical(), 28).progesterone).toBeLessThan(15);
    for (let d = 22; d <= timelineDays(preg); d++) {
      const l = levelsAt(preg, d);
      expect(l.progesterone, `day ${d}`).toBeGreaterThan(85);
      expect(l.fsh).toBeLessThan(CURVE.fsh.base);
      expect(l.lh).toBeLessThan(CURVE.lh.base);
    }
    expect(levelsAt(preg, 42).estradiol).toBeGreaterThan(levelsAt(preg, 24).estradiol);
  });
  it('perimenopause: FSH is higher on every day, most of all early in the cycle, and the luteal progesterone peak is lower', () => {
    const peri = P('perimenopause');
    for (let d = 1; d <= 28; d++) expect(levelsAt(peri, d).fsh, `day ${d}`).toBeGreaterThan(levelsAt(typical(), d).fsh);
    const gapEarly = levelsAt(peri, 3).fsh - levelsAt(typical(), 3).fsh;
    const gapLuteal = levelsAt(peri, 21).fsh - levelsAt(typical(), 21).fsh;
    expect(gapEarly).toBeGreaterThan(gapLuteal);
    expect(levelsAt(peri, 21).progesterone).toBeLessThan(levelsAt(typical(), 21).progesterone - 20);
    expect(ovulates('perimenopause')).toBe(true);
  });
  it('every scenario is described, with reasons for each change, a caveat and valid links', () => {
    expect(SCENARIOS.map((s) => s.id)).toEqual(ALL);
    for (const s of SCENARIOS) {
      expect(SCENARIO_BY_ID[s.id]).toBe(s);
      expect(s.summary.length).toBeGreaterThan(40);
      expect(s.caveat.length).toBeGreaterThan(40);
      if (s.id !== 'typical') expect(s.changes.length, s.id).toBeGreaterThanOrEqual(4);
      for (const c of s.changes) { expect(c.change.length).toBeGreaterThan(5); expect(c.why.length).toBeGreaterThan(30); }
      for (const t of [s.summary, s.caveat]) {
        expect(markupErrors(t), s.id).toEqual([]);
        for (const r of refsIn(t)) expect(knownId(r.targetId), `${s.id} links ${r.targetId}`).toBe(true);
      }
      for (const id of s.seeAlso) expect(knownId(id), `${s.id} see also ${id}`).toBe(true);
    }
  });
});

describe('phases, ovary and lining', () => {
  it('walks the typical cycle through its phases in order', () => {
    const p = typical();
    expect(phaseAt(p, 1).id).toBe('menstrual');
    expect(phaseAt(p, MENSES_DAYS).id).toBe('menstrual');
    expect(phaseAt(p, 8).id).toBe('follicular');
    expect(phaseAt(p, 12).id).toBe('late-follicular');
    expect(phaseAt(p, 14).id).toBe('ovulation');
    expect(phaseAt(p, 18).id).toBe('luteal');
    expect(phaseAt(p, 26).id).toBe('late-luteal');
    expect(phaseAt(p, 29).id).toBe('menstrual'); // wraps into the next cycle
  });
  it('gives the scenario phases, and every phase text has valid links', () => {
    expect(phaseAt(P('anovulatory'), 14).id).toBe('no-ovulation');
    expect(phaseAt(P('combined-contraception'), 14).id).toBe('suppressed');
    expect(phaseAt(P('early-pregnancy'), 21).id).toBe('luteal');
    expect(phaseAt(P('early-pregnancy'), 22).id).toBe('early-pregnancy');
    expect(phaseAt(P('early-pregnancy'), 40).id).toBe('early-pregnancy');
    for (const s of ALL) {
      const p = P(s);
      for (let d = 1; d <= timelineDays(p); d++) {
        const ph = phaseAt(p, d);
        expect(ph.title.length).toBeGreaterThan(5);
        expect(markupErrors(ph.text)).toEqual([]);
        for (const r of refsIn(ph.text)) expect(knownId(r.targetId), `${ph.id} links ${r.targetId}`).toBe(true);
      }
    }
  });
  it('ovary: the follicle grows until ovulation, then a corpus luteum forms and regresses', () => {
    const p = typical();
    for (let d = 1; d < 13; d++) expect(ovaryAt(p, d + 1).follicleSize).toBeGreaterThan(ovaryAt(p, d).follicleSize);
    expect(ovaryAt(p, 2).stage).toBe('cohort');
    expect(ovaryAt(p, 12).stage).toBe('dominant-follicle');
    expect(ovaryAt(p, 14).stage).toBe('ovulation');
    expect(ovaryAt(p, 21).stage).toBe('corpus-luteum');
    expect(ovaryAt(p, 21).corpusLuteumSize).toBe(1);
    expect(ovaryAt(p, 27).stage).toBe('regressing-corpus-luteum');
    expect(ovaryAt(p, 27).corpusLuteumSize).toBeLessThan(ovaryAt(p, 21).corpusLuteumSize);
    for (let d = 1; d <= 13; d++) expect(ovaryAt(p, d).corpusLuteumSize).toBe(0);
  });
  it('ovary: no corpus luteum without ovulation; it is kept in pregnancy', () => {
    for (let d = 1; d <= 28; d++) {
      expect(ovaryAt(P('anovulatory'), d).corpusLuteumSize).toBe(0);
      expect(ovaryAt(P('combined-contraception'), d).stage).toBe('quiescent');
    }
    expect(ovaryAt(P('anovulatory'), 20).stage).toBe('persistent-follicle');
    expect(ovaryAt(P('early-pregnancy'), 27).stage).toBe('corpus-luteum-of-pregnancy');
    expect(ovaryAt(P('early-pregnancy'), 40).corpusLuteumSize).toBe(1);
  });
  it('lining: sheds, regrows, is thickest in the secretory phase and returns to its starting value', () => {
    const p = typical();
    expect(endometriumAt(p, 1).stage).toBe('shedding');
    expect(endometriumAt(p, 5).thickness).toBeLessThan(endometriumAt(p, 1).thickness);
    expect(endometriumAt(p, 9).stage).toBe('proliferative');
    for (let d = 6; d < 21; d++) expect(endometriumAt(p, d + 1).thickness, `day ${d}`).toBeGreaterThan(endometriumAt(p, d).thickness);
    expect(endometriumAt(p, 21).stage).toBe('secretory');
    expect(endometriumAt(p, 21).thickness).toBe(100);
    // the lining is still proliferative on the day of ovulation and is called secretory only from the next day,
    // once progesterone has had time to act (whatever the cycle length)
    for (const n of LENGTHS) {
      const ov = ovulationDay(n);
      expect(endometriumAt(typical(n), ov).stage, `length ${n}`).toBe('proliferative');
      expect(endometriumAt(typical(n), ov + 1).stage, `length ${n}`).toBe('secretory');
      expect(endometriumAt(typical(n), ov).description).not.toMatch(/Progesterone has made/);
    }
    expect(endometriumAt(p, 27).stage).toBe('breaking-down');
    for (const n of LENGTHS) expect(endometriumAt(typical(n), n + 1).thickness).toBe(endometriumAt(typical(n), 1).thickness);
  });
  it('lining: kept in pregnancy, thin on contraception, never secretory without ovulation', () => {
    expect(endometriumAt(P('early-pregnancy'), 30).stage).toBe('decidua');
    expect(endometriumAt(P('early-pregnancy'), 42).thickness).toBe(100);
    expect(endometriumAt(P('combined-contraception'), 20).stage).toBe('thin');
    expect(endometriumAt(P('combined-contraception'), 20).thickness).toBeLessThan(20);
    for (let d = 1; d <= 28; d++) expect(endometriumAt(P('anovulatory'), d).stage).toBe('unopposed-proliferative');
    expect(endometriumAt(P('anovulatory'), 28).thickness).toBeGreaterThan(endometriumAt(P('anovulatory'), 1).thickness);
  });
});

describe('feedback arrows', () => {
  it('positive estradiol feedback is active only around the surge, and negative feedback is not active then', () => {
    const p = typical();
    for (let d = 1; d <= 28; d++) {
      const on = arrow(p, d, 'estradiol-positive').active;
      expect(on, `day ${d}`).toBe(d >= 11 && d <= 14);
      if (on) expect(arrow(p, d, 'estradiol-negative').active).toBe(false);
    }
  });
  it('progesterone feedback is active only when there is a corpus luteum', () => {
    expect(arrow(typical(), 8, 'progesterone-negative').active).toBe(false);
    expect(arrow(typical(), 20, 'progesterone-negative').active).toBe(true);
    for (let d = 1; d <= 28; d++) {
      expect(arrow(P('anovulatory'), d, 'progesterone-negative').active).toBe(false);
      expect(arrow(P('anovulatory'), d, 'estradiol-positive').active).toBe(false);
    }
  });
  it('contraception adds an outside inhibiting arrow and switches the pituitary drive off', () => {
    const arrows = feedbackAt(P('combined-contraception'), 10);
    const ex = arrows.filter((a) => a.id === 'exogenous')[0];
    expect(ex.active).toBe(true);
    expect(ex.effect).toBe('inhibits');
    expect(arrows.filter((a) => a.id === 'gonadotropins')[0].active).toBe(false);
    expect(feedbackAt(typical(), 10).some((a) => a.id === 'exogenous')).toBe(false);
  });
  it('pregnancy adds an hCG arrow that becomes active at implantation', () => {
    expect(arrow(P('early-pregnancy'), 18, 'hcg').active).toBe(false);
    expect(arrow(P('early-pregnancy'), 25, 'hcg').active).toBe(true);
    expect(arrow(P('early-pregnancy'), 25, 'hcg').to).toBe('ovary');
    expect(feedbackAt(typical(), 25).some((a) => a.id === 'hcg')).toBe(false);
  });
  it('every arrow explains itself on every day', () => {
    for (const s of ALL) {
      const p = P(s);
      for (let d = 1; d <= timelineDays(p); d++) for (const a of feedbackAt(p, d)) {
        expect(a.why.length, `${s} ${d} ${a.id}`).toBeGreaterThan(20);
        expect(a.label.length).toBeGreaterThan(2);
      }
    }
  });
});

describe('prediction prompts and wording', () => {
  it('every prompt’s stated answer is what the model does', () => {
    expect(QUIZ_PROMPTS.length).toBeGreaterThanOrEqual(8);
    const ids = QUIZ_PROMPTS.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const q of QUIZ_PROMPTS) {
      const p = { scenario: q.scenario, cycleLength: q.cycleLength };
      expect(trendOver(p, q.hormone, q.day, q.day + q.horizonDays), q.id).toBe(q.expected);
      expect(TREND_OPTIONS.indexOf(q.expected)).toBeGreaterThanOrEqual(0);
      expect(q.day).toBeLessThanOrEqual(timelineDays(p));
      expect(q.stem.length).toBeGreaterThan(40);
      expect(markupErrors(q.explanation), q.id).toEqual([]);
      for (const r of refsIn(q.explanation)) expect(knownId(r.targetId), `${q.id} links ${r.targetId}`).toBe(true);
    }
  });
  it('prompts cover every answer and at least four scenarios', () => {
    for (const t of TREND_OPTIONS) expect(QUIZ_PROMPTS.some((q) => q.expected === t), t).toBe(true);
    const scenarios = QUIZ_PROMPTS.map((q) => q.scenario).filter((s, i, a) => a.indexOf(s) === i);
    expect(scenarios.length).toBeGreaterThanOrEqual(4);
  });
  it('trendOver reads direction with a dead band', () => {
    expect(trendOver(typical(), 'progesterone', 14, 21)).toBe('rises');
    expect(trendOver(typical(), 'progesterone', 21, 28)).toBe('falls');
    expect(trendOver(typical(), 'progesterone', 3, 8)).toBe('stays');
  });
  it('level words run from not detectable to near its peak', () => {
    expect(levelWord(0)).toBe('not detectable');
    expect(levelWord(5)).toBe('low');
    expect(levelWord(30)).toBe('moderate');
    expect(levelWord(60)).toBe('high');
    expect(levelWord(95)).toBe('near its peak');
  });
  it('labels every hormone, cites only registered sources, and says what the tool is not', () => {
    expect(HORMONES.map((h) => h.id)).toEqual(HORMONE_IDS);
    for (const s of MODEL_SOURCES) expect(SOURCE_BY_ID[s], s).toBeTruthy();
    expect(MODEL_NOTE).toMatch(/not a cycle tracker/);
    expect(MODEL_NOTE).toMatch(/vary/);
    const all = JSON.stringify([SCENARIOS, QUIZ_PROMPTS]);
    expect(all).not.toMatch(/\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|IU|mIU|pg\/mL|ng\/mL)\b/);
    expect(all).not.toMatch(/fertile window|safe days/i);
  });
});

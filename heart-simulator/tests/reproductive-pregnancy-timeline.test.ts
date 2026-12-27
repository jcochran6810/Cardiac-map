import { describe, expect, it } from 'vitest';
import {
  AXIS_NOTE, BANNER, BASELINE_BAND, CONCEPTION_WEEK, CONDITION_MARKERS, FETAL_STAGES, FIRST_POSITION, FIRST_TRIMESTER_END, HORMONE_PEAK_LEVEL,
  HORMONE_TRENDS, JUMPS, LAST_POSITION, LEVEL_MAX, LEVEL_MIN, MATERNAL_TRENDS, PHASES, PLACENTAL_STAGES, POSTPARTUM_WEEKS, RELATED_IDS, SCALE_NOTE,
  SCOPE_NOTE, SECOND_TRIMESTER_END, SOURCE_IDS, TERM_WEEK, TRENDS, TREND_BY_ID,
  FUNDUS_LANDMARKS, FUNDUS_NOTE, FUNDUS_SYMPHYSIS_WEEK, FUNDUS_UMBILICUS_WEEK, FUNDUS_XIPHOID_WEEK, TERM_CLASSES, TERM_DEFINITIONS_TEXT,
  UMBILICUS_HEIGHT_CM, XIPHOID_HEIGHT_CM,
  chartSummary, clampPosition, describeTrend, directionAt, extremeOf, fetalStageAt, fundusAt, isMarkerActive, isMarkerAtPeak, isPostpartum, levelAt, levelWord,
  markersAt, phaseOf, placentalStageAt, positionLabel, positionShort, rangeLabel, seriesFor, snapshot, termClassOf,
  type MaternalTrendId, type Stage, type TrendId,
} from '@/systems/reproductive/lib/pregnancyTimeline';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED_MATERNAL: MaternalTrendId[] = ['blood-volume', 'cardiac-output', 'heart-rate', 'blood-pressure', 'ventilation', 'hemoglobin', 'clotting', 'kidney-filtration'];
const POSITIONS: number[] = [];
for (let p = FIRST_POSITION; p <= LAST_POSITION; p++) POSITIONS.push(p);
const post = (week: number) => TERM_WEEK + week;
const allText = (): string[] => {
  const out: string[] = [];
  TRENDS.forEach((t) => { out.push(...t.why, ...t.assessment, ...t.labs, t.uncertainty); });
  FETAL_STAGES.concat(PLACENTAL_STAGES).forEach((s) => { out.push(...s.points); });
  CONDITION_MARKERS.forEach((m) => { out.push(m.note); });
  out.push(AXIS_NOTE, SCALE_NOTE, SCOPE_NOTE, FUNDUS_NOTE, ...FUNDUS_LANDMARKS);
  for (let p = FIRST_POSITION; p <= LAST_POSITION; p++) out.push(fundusAt(p).where);
  return out;
};

describe('pregnancy timeline: the week axis', () => {
  it('runs from conception to twelve weeks after birth', () => {
    expect(FIRST_POSITION).toBe(CONCEPTION_WEEK);
    expect(LAST_POSITION).toBe(TERM_WEEK + POSTPARTUM_WEEKS);
    expect(POSITIONS.length).toBe(51);
  });
  it('clamps and rounds any input to a position on the timeline', () => {
    expect(clampPosition(-5)).toBe(FIRST_POSITION);
    expect(clampPosition(999)).toBe(LAST_POSITION);
    expect(clampPosition(19.6)).toBe(20);
    expect(clampPosition(NaN)).toBe(FIRST_POSITION);
  });
  it('phases cover every position once, in order', () => {
    expect(PHASES[0].from).toBe(FIRST_POSITION);
    expect(PHASES[PHASES.length - 1].to).toBe(LAST_POSITION);
    for (let i = 1; i < PHASES.length; i++) expect(PHASES[i].from).toBe(PHASES[i - 1].to + 1);
    expect(phaseOf(FIRST_TRIMESTER_END)).toBe('first-trimester');
    expect(phaseOf(FIRST_TRIMESTER_END + 1)).toBe('second-trimester');
    expect(phaseOf(SECOND_TRIMESTER_END + 1)).toBe('third-trimester');
    expect(phaseOf(TERM_WEEK)).toBe('third-trimester');
    expect(phaseOf(post(1))).toBe('postpartum');
    expect(isPostpartum(TERM_WEEK)).toBe(false);
    expect(isPostpartum(post(1))).toBe(true);
  });
  it('labels positions in words', () => {
    expect(positionLabel(20)).toBe('Week 20 of pregnancy');
    expect(positionLabel(post(3))).toBe('Week 3 after birth');
    expect(positionShort(20)).toBe('20');
    expect(positionShort(post(3))).toBe('+3');
    expect(rangeLabel(5, 10)).toBe('weeks 5 to 10');
    expect(rangeLabel(20, post(6))).toBe('week 20 to 6 weeks after birth');
    expect(rangeLabel(post(1), post(12))).toBe('1 to 12 weeks after birth');
    expect(rangeLabel(TERM_WEEK, TERM_WEEK)).toBe('at birth');
    expect(rangeLabel(post(1), post(1))).toBe('1 week after birth');
  });
});

describe('pregnancy timeline: trend table', () => {
  it('has the eight maternal trends of the brief and five hormones, once each', () => {
    expect(MATERNAL_TRENDS.map((t) => t.id).sort()).toEqual(REQUIRED_MATERNAL.slice().sort());
    expect(HORMONE_TRENDS.map((t) => t.id).sort()).toEqual(['estrogens', 'hcg', 'placental-lactogen', 'progesterone', 'prolactin']);
    expect(Object.keys(TREND_BY_ID).length).toBe(TRENDS.length);
  });
  it('key points span the whole timeline, in order, inside the scale', () => {
    for (const t of TRENDS) {
      expect(t.points[0][0], t.id).toBe(FIRST_POSITION);
      expect(t.points[t.points.length - 1][0], t.id).toBe(LAST_POSITION);
      for (let i = 0; i < t.points.length; i++) {
        const [pos, level] = t.points[i];
        expect(Number.isInteger(pos), t.id).toBe(true);
        if (i > 0) expect(pos, t.id).toBeGreaterThan(t.points[i - 1][0]);
        if (t.track === 'maternal') {
          expect(level, t.id).toBeGreaterThanOrEqual(LEVEL_MIN);
          expect(level, t.id).toBeLessThanOrEqual(LEVEL_MAX);
        } else {
          expect(level, t.id).toBeGreaterThanOrEqual(0);
          expect(level, t.id).toBeLessThanOrEqual(HORMONE_PEAK_LEVEL);
        }
      }
    }
  });
  it('every maternal trend starts at the non-pregnant baseline and ends at or near it', () => {
    for (const t of MATERNAL_TRENDS) {
      expect(levelAt(t.id, FIRST_POSITION), t.id).toBe(0);
      // clotting is still slightly raised at twelve weeks; everything else is back
      expect(Math.abs(levelAt(t.id, LAST_POSITION)), t.id).toBeLessThanOrEqual(t.id === 'clotting' ? 0.5 : 0);
    }
  });
  it('every hormone reaches its own peak level somewhere, and the placental ones are gone after birth', () => {
    for (const t of HORMONE_TRENDS) expect(Math.max(...seriesFor(t.id).map((s) => s.level)), t.id).toBe(HORMONE_PEAK_LEVEL);
    for (const id of ['hcg', 'progesterone', 'estrogens', 'placental-lactogen'] as TrendId[]) expect(levelAt(id, post(6)), id).toBe(0);
    expect(levelAt('prolactin', post(6))).toBeGreaterThan(1);
  });
  it('every trend explains itself: why, assessment, uncertainty, links', () => {
    for (const t of TRENDS) {
      expect(t.title && t.measure, t.id).toBeTruthy();
      expect(t.why.length, t.id).toBeGreaterThan(0);
      expect(t.assessment.length, t.id).toBeGreaterThan(1);
      expect(t.uncertainty.length, t.id).toBeGreaterThan(40);
      expect(t.seeAlso.length, t.id).toBeGreaterThan(1);
      for (const text of t.why.concat(t.assessment, t.labs)) expect(text.trim().length, t.id).toBeGreaterThan(30);
    }
    // the maternal trends with a laboratory consequence say which values shift
    for (const id of ['blood-volume', 'ventilation', 'hemoglobin', 'clotting', 'kidney-filtration'] as TrendId[]) expect(TREND_BY_ID[id].labs.length, id).toBeGreaterThan(0);
  });
});

describe('pregnancy timeline: reading the trends', () => {
  it('returns key-point values exactly and straight lines between them', () => {
    expect(levelAt('blood-volume', 20)).toBe(1.8);
    expect(levelAt('blood-volume', 34)).toBe(3);
    // halfway between [12, 0.8] and [20, 1.8]
    expect(levelAt('blood-volume', 16)).toBe(1.3);
    expect(levelAt('blood-volume', -10)).toBe(0);
    expect(seriesFor('heart-rate').length).toBe(POSITIONS.length);
    expect(seriesFor('heart-rate')[0]).toEqual({ position: FIRST_POSITION, level: 0 });
  });
  it('blood volume peaks in the third trimester and falls after birth', () => {
    const peak = extremeOf('blood-volume');
    expect(peak.level).toBe(LEVEL_MAX);
    expect(phaseOf(peak.position)).toBe('third-trimester');
    expect(directionAt('blood-volume', 16)).toBe('rising');
    expect(directionAt('blood-volume', 37)).toBe('steady');
    expect(directionAt('blood-volume', post(2))).toBe('falling');
  });
  it('blood pressure dips in mid-pregnancy and is back at baseline at term', () => {
    const low = extremeOf('blood-pressure');
    expect(low.level).toBeLessThan(-1);
    expect(phaseOf(low.position)).toBe('second-trimester');
    expect(levelAt('blood-pressure', TERM_WEEK)).toBe(0);
    for (const p of POSITIONS) expect(levelAt('blood-pressure', p)).toBeLessThanOrEqual(0.5);
  });
  it('hemoglobin concentration is lowest around weeks 28 to 32 while blood volume is high', () => {
    const low = extremeOf('hemoglobin');
    expect(low.level).toBe(-2);
    expect(low.position).toBeGreaterThanOrEqual(28);
    expect(low.position).toBeLessThanOrEqual(32);
    expect(levelAt('blood-volume', low.position)).toBeGreaterThan(2);
    for (const p of POSITIONS) expect(levelAt('hemoglobin', p)).toBeLessThanOrEqual(0);
  });
  it('clotting tendency is highest just after birth and outlasts the other changes', () => {
    const peak = extremeOf('clotting');
    expect(peak.position).toBe(post(1));
    expect(levelAt('clotting', post(6))).toBeGreaterThan(levelAt('blood-volume', post(6)));
    expect(levelAt('clotting', post(6))).toBeGreaterThan(levelAt('cardiac-output', post(6)));
  });
  it('kidney filtration and cardiac output rise early; hCG peaks in the first trimester', () => {
    expect(levelAt('kidney-filtration', FIRST_TRIMESTER_END)).toBe(LEVEL_MAX);
    expect(levelAt('cardiac-output', 12)).toBeGreaterThan(levelAt('blood-volume', 12));
    const hcg = extremeOf('hcg');
    expect(hcg.position).toBeGreaterThanOrEqual(8);
    expect(hcg.position).toBeLessThanOrEqual(11);
    expect(directionAt('hcg', 6)).toBe('rising');
    expect(directionAt('hcg', 14)).toBe('falling');
    // progesterone, estrogens and placental lactogen are highest at the end of pregnancy
    for (const id of ['progesterone', 'estrogens', 'placental-lactogen'] as TrendId[]) expect(levelAt(id, TERM_WEEK), id).toBe(HORMONE_PEAK_LEVEL);
  });
  it('puts levels into words on the right scale', () => {
    expect(levelWord('maternal', 0)).toBe('at the non-pregnant baseline');
    expect(levelWord('maternal', BASELINE_BAND - 0.01)).toBe('at the non-pregnant baseline');
    expect(levelWord('maternal', 0.5)).toBe('slightly above baseline');
    expect(levelWord('maternal', -1.3)).toBe('below baseline');
    expect(levelWord('maternal', 3)).toBe('well above baseline');
    expect(levelWord('maternal', -2)).toBe('well below baseline');
    expect(levelWord('hormone', 0)).toMatch(/non-pregnant/);
    expect(levelWord('hormone', 3)).toBe('at or near its highest');
    expect(describeTrend('blood-volume', 34)).toBe('Blood volume: well above baseline, steady');
    expect(describeTrend('blood-pressure', 16)).toBe('Blood pressure: below baseline, falling');
  });
  it('gives a text alternative that names every trend of the track', () => {
    const maternal = chartSummary('maternal', 28);
    expect(maternal).toMatch(/^Week 28 of pregnancy/);
    for (const t of MATERNAL_TRENDS) expect(maternal).toContain(t.title);
    const hormones = chartSummary('hormone', post(2));
    expect(hormones).toMatch(/^Week 2 after birth/);
    for (const t of HORMONE_TRENDS) expect(hormones).toContain(t.title);
  });
});

describe('pregnancy timeline: stages and condition markers', () => {
  const covers = (stages: Stage[]) => {
    expect(stages[0].from).toBe(FIRST_POSITION);
    expect(stages[stages.length - 1].to).toBe(LAST_POSITION);
    for (let i = 1; i < stages.length; i++) expect(stages[i].from, stages[i].id).toBe(stages[i - 1].to + 1);
    for (const s of stages) expect(s.points.length, s.id).toBeGreaterThan(1);
    expect(new Set(stages.map((s) => s.id)).size).toBe(stages.length);
  };
  it('fetal and placental stages cover the timeline with no gaps or overlaps', () => {
    covers(FETAL_STAGES);
    covers(PLACENTAL_STAGES);
    expect(fetalStageAt(8).id).toBe('fetal.embryo');
    expect(fetalStageAt(38).id).toBe('fetal.term');
    expect(fetalStageAt(post(2)).id).toBe('fetal.newborn');
    expect(placentalStageAt(9).id).toBe('placenta.takeover');
    expect(placentalStageAt(post(1)).id).toBe('placenta.after-birth');
  });
  it('markers are valid spans on condition pages, with any peak inside the span', () => {
    expect(new Set(CONDITION_MARKERS.map((m) => m.id)).size).toBe(CONDITION_MARKERS.length);
    for (const m of CONDITION_MARKERS) {
      expect(m.id.indexOf('cond.'), m.id).toBe(0);
      expect(knownId(m.id), m.id).toBe(true);
      expect(m.from, m.id).toBeGreaterThanOrEqual(FIRST_POSITION);
      expect(m.to, m.id).toBeLessThanOrEqual(LAST_POSITION);
      expect(m.to, m.id).toBeGreaterThanOrEqual(m.from);
      expect(m.note.length, m.id).toBeGreaterThan(30);
      if (m.peak) {
        expect(m.peak.from, m.id).toBeGreaterThanOrEqual(m.from);
        expect(m.peak.to, m.id).toBeLessThanOrEqual(m.to);
        expect(m.peak.to, m.id).toBeGreaterThanOrEqual(m.peak.from);
      }
    }
  });
  it('shows the right conditions at the right time', () => {
    const at = (p: number) => markersAt(p).map((m) => m.id);
    expect(at(7)).toContain('cond.ectopic-pregnancy');
    expect(at(7)).toContain('cond.miscarriage');
    expect(at(7)).not.toContain('cond.pre-eclampsia');
    expect(at(19)).not.toContain('cond.pre-eclampsia');
    expect(at(20)).toContain('cond.pre-eclampsia');
    expect(at(30)).not.toContain('cond.ectopic-pregnancy');
    expect(at(36)).toContain('cond.preterm-labor');
    expect(at(37)).not.toContain('cond.preterm-labor');
    expect(at(TERM_WEEK)).toContain('cond.shoulder-dystocia');
    expect(at(TERM_WEEK)).not.toContain('cond.postpartum-hemorrhage');
    expect(at(post(1))).toEqual(expect.arrayContaining(['cond.postpartum-hemorrhage', 'cond.pre-eclampsia', 'cond.eclampsia', 'cond.deep-vein-thrombosis', 'cond.mastitis']));
    expect(at(post(8))).not.toContain('cond.pre-eclampsia');
    // nothing is marked before a pregnancy could be recognized; from week 5 on there is always something to think of
    expect(at(FIRST_POSITION)).toEqual([]);
    for (const p of POSITIONS) if (p >= 5) expect(markersAt(p).length, `position ${p}`).toBeGreaterThan(0);
  });
  it('knows a marker’s peak from its span', () => {
    const vte = CONDITION_MARKERS.filter((m) => m.id === 'cond.deep-vein-thrombosis')[0];
    expect(isMarkerActive(vte, 20)).toBe(true);
    expect(isMarkerAtPeak(vte, 20)).toBe(false);
    expect(isMarkerAtPeak(vte, post(2))).toBe(true);
    const previa = CONDITION_MARKERS.filter((m) => m.id === 'cond.placenta-previa')[0];
    expect(isMarkerAtPeak(previa, 30)).toBe(false);
    expect(isMarkerActive(previa, 10)).toBe(false);
  });
  it('sums up one position', () => {
    const s = snapshot(28.2);
    expect(s.position).toBe(28);
    expect(s.label).toBe('Week 28 of pregnancy');
    expect(s.phase).toBe('third-trimester');
    expect(s.postpartum).toBe(false);
    expect(s.maternal.length).toBe(8);
    expect(s.hormones.length).toBe(5);
    expect(s.maternal.filter((r) => r.id === 'hemoglobin')[0].word).toBe('well below baseline');
    expect(s.fetal.id).toBe('fetal.weight-gain');
    expect(s.placental.id).toBe('placenta.full-function');
    expect(snapshot(post(4)).postpartum).toBe(true);
  });
});

describe('pregnancy timeline: term and the height of the uterus', () => {
  it('divides term into early, full, late and post-term at the published weeks and days', () => {
    const days = (weeks: number, d: number) => weeks * 7 + d;
    expect(TERM_CLASSES.map((c) => c.id)).toEqual(['early-term', 'full-term', 'late-term', 'post-term']);
    expect(TERM_CLASSES.map((c) => [c.fromDays, c.toDays])).toEqual([
      [days(37, 0), days(38, 6)], [days(39, 0), days(40, 6)], [days(41, 0), days(41, 6)], [days(42, 0), null],
    ]);
    // no gaps: each class starts the day after the one before it ends
    for (let i = 1; i < TERM_CLASSES.length; i++) expect(TERM_CLASSES[i].fromDays).toBe((TERM_CLASSES[i - 1].toDays as number) + 1);
    expect(termClassOf(days(36, 6))).toBeNull();
    expect(termClassOf(days(37, 0))?.id).toBe('early-term');
    expect(termClassOf(days(38, 6))?.id).toBe('early-term');
    expect(termClassOf(days(39, 0))?.id).toBe('full-term');
    expect(termClassOf(days(40, 6))?.id).toBe('full-term');
    expect(termClassOf(days(41, 3))?.id).toBe('late-term');
    expect(termClassOf(days(42, 0))?.id).toBe('post-term');
    expect(termClassOf(days(43, 2))?.id).toBe('post-term');
    expect(TERM_DEFINITIONS_TEXT).toContain('early term is 37 weeks 0 days to 38 weeks 6 days');
    expect(TERM_DEFINITIONS_TEXT).toContain('full term is 39 weeks 0 days to 40 weeks 6 days');
    expect(TERM_DEFINITIONS_TEXT).toContain('late term is 41 weeks 0 days to 41 weeks 6 days');
    expect(TERM_DEFINITIONS_TEXT).toContain('post-term from 42 weeks 0 days');
    expect(fetalStageAt(38).points).toContain(TERM_DEFINITIONS_TEXT);
  });
  it('puts the top of the uterus at the pubic symphysis at 12 weeks, the umbilicus at 20 and the xiphoid process at 36', () => {
    expect([FUNDUS_SYMPHYSIS_WEEK, FUNDUS_UMBILICUS_WEEK, FUNDUS_XIPHOID_WEEK]).toEqual([12, 20, 36]);
    expect(fundusAt(12).heightCm).toBe(0);
    expect(fundusAt(16).heightCm).toBe(UMBILICUS_HEIGHT_CM / 2);
    expect(fundusAt(20).heightCm).toBe(UMBILICUS_HEIGHT_CM);
    expect(fundusAt(36).heightCm).toBe(XIPHOID_HEIGHT_CM);
    expect(fundusAt(20).where).toMatch(/umbilicus/);
    expect(fundusAt(36).where).toMatch(/xiphoid process/);
    // between 20 and 36 weeks the height in centimetres equals the weeks
    for (let w = 20; w <= 36; w++) expect(fundusAt(w).heightCm, `week ${w}`).toBe(w);
    // not felt before 12 weeks; rises every week to week 36; a little lower at 40 than at 36
    for (let w = FIRST_POSITION; w < 12; w++) expect(fundusAt(w).palpable, `week ${w}`).toBe(false);
    for (let w = 12; w <= 40; w++) expect(fundusAt(w).palpable, `week ${w}`).toBe(true);
    for (let w = 12; w < 36; w++) expect(fundusAt(w + 1).heightCm, `week ${w}`).toBeGreaterThan(fundusAt(w).heightCm);
    expect(fundusAt(40).heightCm).toBeLessThan(fundusAt(36).heightCm);
    expect(fundusAt(40).heightCm).toBeGreaterThan(fundusAt(32).heightCm);
  });
  it('brings the uterus back into the pelvis within two weeks after birth', () => {
    expect(fundusAt(post(1)).heightCm).toBe(UMBILICUS_HEIGHT_CM / 2);
    expect(fundusAt(post(1)).where).toMatch(/midway between the umbilicus and the pubic symphysis/);
    expect(fundusAt(post(1)).palpable).toBe(true);
    expect(fundusAt(post(2)).heightCm).toBe(0);
    expect(fundusAt(post(2)).palpable).toBe(false);
    for (let w = 3; w <= POSTPARTUM_WEEKS; w++) {
      expect(fundusAt(post(w)).palpable, `${w} weeks after`).toBe(false);
      expect(fundusAt(post(w)).heightCm).toBeLessThanOrEqual(fundusAt(post(w - 1)).heightCm);
    }
    for (const p of POSITIONS) expect(fundusAt(p).where.length, `position ${p}`).toBeGreaterThan(20);
  });
});

describe('pregnancy timeline: text, links and limits', () => {
  it('all linked text parses and every link points to a known page', () => {
    for (const text of allText()) {
      expect(markupErrors(text), text).toEqual([]);
      for (const ref of refsIn(text)) expect(knownId(ref.targetId), `${ref.targetId} in "${text.slice(0, 60)}"`).toBe(true);
    }
    const listed = RELATED_IDS.concat(...TRENDS.map((t) => t.seeAlso));
    for (const id of listed) expect(knownId(id), id).toBe(true);
    for (const id of SOURCE_IDS) expect(SOURCE_BY_ID[id], id).toBeTruthy();
  });
  it('teaches the three assessment points the brief names', () => {
    expect(TREND_BY_ID['blood-volume'].assessment.join(' ')).toMatch(/hide blood loss/i);
    const flat = TREND_BY_ID['cardiac-output'].assessment.concat(TREND_BY_ID['blood-pressure'].assessment).join(' ');
    expect(flat).toMatch(/lying flat/i);
    expect(flat).toContain('[[proc.positioning-in-late-pregnancy]]');
    const labs = TRENDS.map((t) => t.labs.join(' ')).join(' ');
    for (const id of ['lab.hemoglobin', 'lab.creatinine', 'lab.d-dimer', 'lab.fibrinogen', 'lab.paco2', 'lab.alp']) expect(labs).toContain(`[[${id}]]`);
  });
  it('carries the banner and says what it will not do', () => {
    expect(BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(SCOPE_NOTE).toMatch(/cannot date a pregnancy/);
    expect(SCOPE_NOTE).toMatch(/due date/);
    expect(AXIS_NOTE).toMatch(/drawn at week 40/);
  });
  it('gives no drug doses and no due-date arithmetic', () => {
    for (const text of allText()) {
      expect(text, text).not.toMatch(/\b\d+(\.\d+)?\s?(mg|mcg|micrograms?|g|units?|IU|mL\/kg)\b/);
      expect(text, text).not.toMatch(/your (due date|pregnancy|baby)/i);
    }
  });
  it('jump buttons land on the timeline', () => {
    for (const j of JUMPS) expect(clampPosition(j.position), j.label).toBe(j.position);
    expect(JUMPS.map((j) => j.position)).toContain(TERM_WEEK);
  });
});

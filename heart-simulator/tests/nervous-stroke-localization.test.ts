import { describe, expect, it } from 'vitest';
import {
  CANDIDATES, LANGUAGE_HEMISPHERE, LOCALIZATION_RULES, MIN_CONFIDENT_MARGIN, MIN_CONFIDENT_SCORE, MODEL_LIMITS, NEGLECT_HEMISPHERE, NO_FINDINGS,
  SOURCE_IDS, STROKE_CASES, STROKE_MIMICS, TERRITORIES, TERRITORY_BY_ID, TOOL_BANNER, TREATMENT_NOTE, UNLATERALISED_BRAINSTEM_PENALTY,
  candidateLabel, describeFindings, distractorReason, findingWarnings, isEmpty, localize, opposite, rankCandidates, scoreCandidate,
  type Findings, type TerritoryId,
} from '@/systems/nervous/lib/strokeLocalization';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const f = (over: Partial<Findings>): Findings => ({ ...NO_FINDINGS, ...over });
const top = (over: Partial<Findings>) => { const l = localize(f(over)); return `${l.best!.territory}/${l.best!.side}`; };
const REQUIRED: TerritoryId[] = ['mca', 'aca', 'pca', 'lacunar', 'brainstem', 'cerebellar'];
const linkedTexts = (): string[] => TERRITORIES.reduce((a, t) => a.concat(t.deficits, [t.crossing], t.pitfalls), [] as string[])
  .concat(STROKE_MIMICS.map((m) => m.clue), STROKE_CASES.map((c) => c.teaching));

describe('stroke territories (data)', () => {
  it('cover the six territories once each, with every field filled', () => {
    expect(TERRITORIES.map((t) => t.id).sort()).toEqual(REQUIRED.slice().sort());
    for (const t of TERRITORIES) {
      expect(t.title && t.short && t.artery && t.region && t.hallmark, t.id).toBeTruthy();
      expect(t.deficits.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.crossing.length, t.id).toBeGreaterThan(80);
      expect(t.pitfalls.length, t.id).toBeGreaterThan(0);
      expect(t.views.length, t.id).toBeGreaterThan(0);
      expect(TERRITORY_BY_ID[t.id]).toBe(t);
    }
  });
  it('only the brainstem has a midline candidate; hemispheres have left and right', () => {
    expect(CANDIDATES.filter((c) => c.side === 'midline').map((c) => c.territory)).toEqual(['brainstem']);
    expect(CANDIDATES.length).toBe(13);
  });
  it('every link and see-also id is known, the markup is valid and the sources exist', () => {
    for (const text of linkedTexts()) {
      expect(markupErrors(text), text).toEqual([]);
      for (const r of refsIn(text)) expect(knownId(r.targetId), r.targetId).toBe(true);
    }
    for (const t of TERRITORIES) for (const id of t.seeAlso) expect(knownId(id), `${t.id} → ${id}`).toBe(true);
    for (const m of STROKE_MIMICS) expect(knownId(m.linkId), m.linkId).toBe(true);
    expect(SOURCE_IDS.filter((s) => !SOURCE_BY_ID[s])).toEqual([]);
  });
  it('names hypoglycemia among the mimics', () => {
    expect(STROKE_MIMICS.some((m) => m.linkId === 'cond.hypoglycemia')).toBe(true);
    expect(STROKE_MIMICS.length).toBeGreaterThanOrEqual(4);
  });
  it('never mentions treatment eligibility except to refuse it, and gives no doses', () => {
    const all = linkedTexts().concat(TERRITORIES.map((t) => t.hallmark), LOCALIZATION_RULES.map((r) => r.text), MODEL_LIMITS, STROKE_CASES.map((c) => c.vignette)).join(' ');
    expect(/thromboly|thrombectomy|alteplase|tenecteplase|eligib/i.test(all)).toBe(false);
    expect(/\d\s?(mg|mcg|units)\b/i.test(all)).toBe(false);
    expect(TREATMENT_NOTE).toMatch(/says nothing about whether any patient should receive/);
    expect(TOOL_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
  });
});

describe('rule table', () => {
  it('has unique ids prefixed by the territory, non-zero points and a reason', () => {
    const ids = LOCALIZATION_RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of LOCALIZATION_RULES) {
      expect(r.id.indexOf(`${r.territory}.`), r.id).toBe(0);
      expect(r.points, r.id).not.toBe(0);
      expect(r.text.length, r.id).toBeGreaterThan(20);
    }
  });
  it('every territory has supporting and opposing rules', () => {
    for (const id of REQUIRED) {
      const rules = LOCALIZATION_RULES.filter((r) => r.territory === id);
      expect(rules.some((r) => r.points > 0), id).toBe(true);
      expect(rules.some((r) => r.points < 0), id).toBe(true);
    }
  });
  it('no rule matches when there are no findings', () => {
    for (const c of CANDIDATES) {
      const s = scoreCandidate(NO_FINDINGS, c.territory, c.side);
      expect(s.support.concat(s.against), `${c.territory}/${c.side}`).toEqual([]);
    }
  });
  it('the score is the sum of the matched rules (less the brainstem tie-break)', () => {
    const findings = f({ weakSide: 'right', weakPattern: 'face-arm', speech: 'aphasia' });
    const s = scoreCandidate(findings, 'mca', 'left');
    expect(s.score).toBe(s.support.concat(s.against).reduce((n, r) => n + r.points, 0));
    expect(s.support.map((r) => r.id)).toEqual(['mca.face-arm', 'mca.aphasia']);
    const dip = f({ vision: 'diplopia' });
    expect(scoreCandidate(dip, 'brainstem', 'midline').score - scoreCandidate(dip, 'brainstem', 'left').score).toBe(UNLATERALISED_BRAINSTEM_PENALTY);
  });
});

describe('localize', () => {
  it('reports empty findings as empty, with no best candidate', () => {
    expect(isEmpty(NO_FINDINGS)).toBe(true);
    const l = localize(NO_FINDINGS);
    expect(l.status).toBe('empty');
    expect(l.best).toBeNull();
  });
  it('hemisphere lesions are opposite the weak side', () => {
    expect(opposite('left')).toBe('right');
    expect(top({ weakSide: 'right', weakPattern: 'face-arm', speech: 'aphasia' })).toBe('mca/left');
    expect(top({ weakSide: 'left', weakPattern: 'face-arm', neglect: 'left' })).toBe('mca/right');
    expect(top({ weakSide: 'left', weakPattern: 'leg' })).toBe('aca/right');
    expect(top({ weakSide: 'right', weakPattern: 'equal' })).toBe('lacunar/left');
  });
  it('uses the assumed dominance: aphasia supports only the left MCA, left neglect the right', () => {
    expect(LANGUAGE_HEMISPHERE).toBe('left');
    expect(NEGLECT_HEMISPHERE).toBe('right');
    expect(scoreCandidate(f({ speech: 'aphasia' }), 'mca', 'left').score).toBeGreaterThan(scoreCandidate(f({ speech: 'aphasia' }), 'mca', 'right').score);
    expect(scoreCandidate(f({ neglect: 'left' }), 'mca', 'right').score).toBe(3);
    expect(scoreCandidate(f({ neglect: 'right' }), 'mca', 'left').score).toBe(1);
  });
  it('a field cut alone is the opposite PCA; with aphasia it becomes MCA', () => {
    expect(top({ vision: 'hemianopia-left' })).toBe('pca/right');
    expect(top({ vision: 'hemianopia-right' })).toBe('pca/left');
    expect(top({ vision: 'hemianopia-right', speech: 'aphasia', weakSide: 'right', weakPattern: 'face-arm' })).toBe('mca/left');
  });
  it('a cortical sign rules out a lacunar stroke', () => {
    const withAphasia = f({ weakSide: 'right', weakPattern: 'equal', speech: 'aphasia' });
    expect(scoreCandidate(withAphasia, 'lacunar', 'left').against.map((r) => r.id)).toContain('lacunar.not-cortical');
    expect(localize(withAphasia).best!.territory).toBe('mca');
  });
  it('crossed signs put the lesion in the brainstem on the side opposite the limb signs', () => {
    expect(top({ weakSide: 'left', weakPattern: 'equal', crossed: true })).toBe('brainstem/right');
    expect(top({ sensorySide: 'right', crossed: true, vertigo: true })).toBe('brainstem/left');
    expect(localize(f({ weakSide: 'left', weakPattern: 'equal', crossed: true })).status).toBe('confident');
  });
  it('weakness of both sides or double vision alone is midline brainstem', () => {
    expect(top({ weakSide: 'both', weakPattern: 'equal' })).toBe('brainstem/midline');
    expect(top({ vision: 'diplopia', vertigo: true })).toBe('brainstem/midline');
  });
  it('cerebellar ataxia is on the same side as the lesion', () => {
    expect(top({ ataxiaSide: 'left', vertigo: true })).toBe('cerebellar/left');
    expect(top({ ataxiaSide: 'right' })).toBe('cerebellar/right');
    // adding weakness of the same side moves it away from the cerebellum (ataxic hemiparesis)
    expect(top({ ataxiaSide: 'right', weakSide: 'right', weakPattern: 'equal' })).toBe('lacunar/left');
  });
  it('is mirror-symmetric apart from the dominance rules', () => {
    const mirror = (x: Findings): Findings => ({
      ...x,
      weakSide: x.weakSide === 'left' || x.weakSide === 'right' ? opposite(x.weakSide) : x.weakSide,
      sensorySide: x.sensorySide === 'none' ? 'none' : opposite(x.sensorySide),
      ataxiaSide: x.ataxiaSide === 'none' ? 'none' : opposite(x.ataxiaSide),
      vision: x.vision === 'hemianopia-left' ? 'hemianopia-right' : x.vision === 'hemianopia-right' ? 'hemianopia-left' : x.vision,
    });
    const samples = [f({ weakSide: 'left', weakPattern: 'leg' }), f({ sensorySide: 'left' }), f({ ataxiaSide: 'left', vertigo: true }), f({ vision: 'hemianopia-left' }), f({ weakSide: 'right', weakPattern: 'equal', crossed: true })];
    for (const s of samples) {
      const a = localize(s).best!, b = localize(mirror(s)).best!;
      expect(b.territory).toBe(a.territory);
      expect(b.score).toBe(a.score);
      expect(b.side).toBe(a.side === 'midline' ? 'midline' : opposite(a.side));
    }
  });
  it('calls a weak or tied pattern unclear, using the named thresholds', () => {
    // slurred speech alone: one point for the brainstem, far below the threshold
    const l = localize(f({ speech: 'dysarthria' }));
    expect(l.status).toBe('unclear');
    expect(l.best!.score).toBeLessThan(MIN_CONFIDENT_SCORE);
    const sure = localize(f({ weakSide: 'right', weakPattern: 'face-arm', speech: 'aphasia' }));
    expect(sure.best!.score - sure.runnerUp!.score).toBeGreaterThanOrEqual(MIN_CONFIDENT_MARGIN);
  });
  it('ranks all candidates in descending order', () => {
    const r = rankCandidates(f({ weakSide: 'left', weakPattern: 'face-arm' }));
    expect(r.length).toBe(CANDIDATES.length);
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score);
  });
  it('warns about findings that contradict each other', () => {
    expect(findingWarnings(NO_FINDINGS)).toEqual([]);
    expect(findingWarnings(f({ crossed: true })).length).toBe(1);
    expect(findingWarnings(f({ weakSide: 'left', sensorySide: 'right' })).length).toBe(1);
    expect(findingWarnings(f({ speech: 'aphasia', neglect: 'left' })).length).toBe(1);
    expect(findingWarnings(f({ weakSide: 'both', crossed: true })).length).toBe(1);
  });
});

describe('practice cases', () => {
  it('have unique ids and cover every territory', () => {
    const ids = STROKE_CASES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(STROKE_CASES.length).toBeGreaterThanOrEqual(10);
    for (const t of REQUIRED) expect(STROKE_CASES.some((c) => c.answer.territory === t), t).toBe(true);
    expect(STROKE_CASES.some((c) => c.answer.side === 'midline')).toBe(true);
  });
  it('the model confidently returns each case\'s answer', () => {
    for (const c of STROKE_CASES) {
      const l = localize(c.findings);
      expect(l.status, c.id).toBe('confident');
      expect(`${l.best!.territory}/${l.best!.side}`, c.id).toBe(`${c.answer.territory}/${c.answer.side}`);
      expect(findingWarnings(c.findings), c.id).toEqual([]);
      expect(TERRITORY_BY_ID[c.answer.territory].sides, c.id).toContain(c.answer.side);
    }
  });
  it('every distractor gets a reason that names it, and wrong territories carry an objection or lack support', () => {
    for (const c of STROKE_CASES) {
      for (const t of REQUIRED) {
        if (t === c.answer.territory) continue;
        const reason = distractorReason(c.findings, t);
        expect(reason.indexOf(TERRITORY_BY_ID[t].short), `${c.id} ${t}`).toBe(0);
        expect(reason.length, `${c.id} ${t}`).toBeGreaterThan(60);
      }
    }
    expect(distractorReason(f({ weakSide: 'right', weakPattern: 'face-arm', speech: 'aphasia' }), 'lacunar')).toMatch(/Against it here: .*cortex is involved/);
    expect(distractorReason(f({ vision: 'hemianopia-left' }), 'aca')).toMatch(/Against it here/);
  });
  it('vignettes are synthetic prose and the findings can be described', () => {
    for (const c of STROKE_CASES) {
      expect(c.vignette.length, c.id).toBeGreaterThan(120);
      expect(describeFindings(c.findings).length, c.id).toBeGreaterThan(0);
    }
    expect(describeFindings(NO_FINDINGS)).toEqual([]);
    expect(describeFindings(f({ weakSide: 'left', weakPattern: 'leg' }))[0]).toBe('Left-sided weakness: leg more than arm, face spared');
  });
  it('labels candidates in words', () => {
    expect(candidateLabel('mca', 'left')).toBe('Left middle cerebral artery');
    expect(candidateLabel('brainstem', 'midline')).toMatch(/^Brainstem .*\(midline\)$/);
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(4);
  });
});

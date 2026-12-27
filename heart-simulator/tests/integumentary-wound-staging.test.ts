import { describe, expect, it } from 'vitest';
import {
  BANNER, CASE_BY_ID, CLASSIFICATIONS, CLASSIFICATION_BY_ID, DRAWING_HEIGHT, EMPTY_TALLY, LAYER_ORDER, MAX_CASE_POINTS, OTHER_WOUNDS,
  POINTS_CLASSIFICATION, POINTS_FAMILY_ONLY, POINTS_TISSUE, PRESSURE_STAGES, PREVENTION_PATIENTS, REFERENCE_CASE, RELATED_IDS, RISK_FACTORS,
  SKIN_LAYERS, SOURCE_IDS, STORAGE_KEY, SURFACE_Y, TEACHING_NOTES, TISSUE_OPTIONS, WOUND_BEDS, WOUND_CASES,
  addPreventionResult, addStagingResult, allLinkedText, classifyPressureInjury, craterBottomY, deeperLayer, drawingAltText, layerBounds,
  layerIndex, parseTally, scorePrevention, scoreStaging, withSkinTone, DRAWING_WIDTH, LABEL_GUTTER, UNKNOWN_DEPTH, WOUND_CENTER_X,
  type PressureFindings, type PressureStage, type RiskFactorId,
} from '@/systems/integumentary/lib/woundStaging';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const base: PressureFindings = { skinIntact: true, nonBlanchable: false, deepDiscoloration: false, blister: 'none', baseObscured: false, deepestVisible: null };
const pressureCases = WOUND_CASES.filter((c) => CLASSIFICATION_BY_ID[c.answer].family === 'pressure');
const otherCases = WOUND_CASES.filter((c) => CLASSIFICATION_BY_ID[c.answer].family === 'other');

describe('skin layers and drawing geometry', () => {
  it('stacks five layers from the surface down with no gaps, inside the drawing', () => {
    const b = layerBounds();
    expect(b.map((x) => x.id)).toEqual(['epidermis', 'dermis', 'fat', 'muscle', 'bone']);
    expect(b[0].top).toBe(SURFACE_Y);
    for (let i = 1; i < b.length; i++) expect(b[i].top).toBe(b[i - 1].bottom);
    expect(b[b.length - 1].bottom).toBeLessThanOrEqual(DRAWING_HEIGHT);
    expect(SKIN_LAYERS.every((l) => l.thickness > 0 && l.note.length > 20)).toBe(true);
  });
  it('puts a crater floor inside the layer it is said to reach, deeper for deeper layers', () => {
    const b = layerBounds();
    let last = SURFACE_Y;
    LAYER_ORDER.forEach((id, i) => {
      const y = craterBottomY(id, 0.5);
      expect(y).toBeGreaterThan(b[i].top);
      expect(y).toBeLessThan(b[i].bottom);
      expect(y).toBeGreaterThan(last);
      last = y;
    });
  });
  it('clamps the depth fraction and survives a bad number', () => {
    const fat = layerBounds()[layerIndex('fat')];
    expect(craterBottomY('fat', -3)).toBe(fat.top);
    expect(craterBottomY('fat', 9)).toBe(fat.bottom);
    expect(craterBottomY('fat', NaN)).toBe(craterBottomY('fat'));
  });
  it('deeperLayer picks the deeper of two layers and tolerates null', () => {
    expect(deeperLayer('dermis', 'muscle')).toBe('muscle');
    expect(deeperLayer('bone', 'fat')).toBe('bone');
    expect(deeperLayer(null, 'fat')).toBe('fat');
    expect(deeperLayer('dermis', null)).toBe('dermis');
    expect(deeperLayer(null, null)).toBeNull();
  });
});

describe('the staging rule', () => {
  it('gives no stage to intact skin whose redness blanches', () => {
    expect(classifyPressureInjury(base)).toBeNull();
  });
  it('stages intact skin: non-blanchable is stage 1, a serum blister is stage 2', () => {
    expect(classifyPressureInjury({ ...base, nonBlanchable: true })).toBe('stage-1');
    expect(classifyPressureInjury({ ...base, nonBlanchable: true, blister: 'serum' })).toBe('stage-2');
  });
  it('never calls purple color or a blood blister stage 1 or 2', () => {
    expect(classifyPressureInjury({ ...base, nonBlanchable: true, deepDiscoloration: true })).toBe('dti');
    expect(classifyPressureInjury({ ...base, nonBlanchable: true, blister: 'blood' })).toBe('dti');
  });
  it('stages an open wound by the deepest tissue exposed', () => {
    const open = { ...base, skinIntact: false };
    expect(classifyPressureInjury({ ...open, deepestVisible: 'dermis' })).toBe('stage-2');
    expect(classifyPressureInjury({ ...open, deepestVisible: 'fat' })).toBe('stage-3');
    expect(classifyPressureInjury({ ...open, deepestVisible: 'muscle' })).toBe('stage-4');
    expect(classifyPressureInjury({ ...open, deepestVisible: 'bone' })).toBe('stage-4');
  });
  it('a hidden base is unstageable whatever else is recorded', () => {
    expect(classifyPressureInjury({ ...base, skinIntact: false, baseObscured: true })).toBe('unstageable');
    expect(classifyPressureInjury({ ...base, skinIntact: false, baseObscured: true, deepestVisible: 'dermis', deepDiscoloration: true })).toBe('unstageable');
  });
  it('does not reverse-stage a healing wound', () => {
    const healing = { ...base, skinIntact: false, deepestVisible: 'dermis' as const };
    expect(classifyPressureInjury({ ...healing, deepestDocumented: 'muscle' })).toBe('stage-4');
    expect(classifyPressureInjury({ ...healing, deepestDocumented: 'fat' })).toBe('stage-3');
    // an earlier, shallower record never lowers today's stage either
    expect(classifyPressureInjury({ ...base, skinIntact: false, deepestVisible: 'fat', deepestDocumented: 'dermis' })).toBe('stage-3');
  });
  it('agrees with the keyed answer of every pressure case', () => {
    for (const c of pressureCases) {
      expect(c.findings, c.id).toBeDefined();
      expect(classifyPressureInjury(c.findings as PressureFindings), c.id).toBe(c.answer);
    }
    for (const c of otherCases) expect(c.findings, c.id).toBeUndefined();
  });
});

describe('classifications and cases', () => {
  it('lists six pressure categories and five other wounds, once each, fully described', () => {
    expect(CLASSIFICATIONS.map((c) => c.id)).toEqual([...PRESSURE_STAGES, ...OTHER_WOUNDS]);
    expect(PRESSURE_STAGES).toHaveLength(6);
    for (const c of CLASSIFICATIONS) {
      expect(c.family, c.id).toBe(PRESSURE_STAGES.indexOf(c.id as PressureStage) >= 0 ? 'pressure' : 'other');
      expect(c.definingFeature.length, c.id).toBeGreaterThan(40);
      expect(c.detail.length, c.id).toBeGreaterThan(0);
    }
  });
  it('has unique case ids and at least one case for every classification', () => {
    const ids = WOUND_CASES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CLASSIFICATIONS) expect(WOUND_CASES.some((w) => w.answer === c.id), c.id).toBe(true);
    for (const c of WOUND_CASES) {
      expect(CASE_BY_ID[c.id]).toBe(c);
      expect(c.appearance.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.explanation.length > 60 && c.tissueNote.length > 20 && c.takeaway.length > 30, c.id).toBe(true);
      expect(c.acceptedTissues.length, c.id).toBeGreaterThan(0);
    }
  });
  it('shows early injury on both light and dark skin', () => {
    for (const stage of ['stage-1', 'dti'] as const) {
      const tones = WOUND_CASES.filter((c) => c.answer === stage).map((c) => c.skinTone);
      expect(tones, stage).toContain('light');
      expect(tones, stage).toContain('dark');
    }
    for (const c of WOUND_CASES.filter((w) => w.skinTone === 'dark' && (w.answer === 'stage-1' || w.answer === 'dti'))) {
      expect(c.notes, c.id).toContain('skin-tone');
      // the dark-skin stage 1 case must not rely on redness
      if (c.answer === 'stage-1') expect(c.appearance.join(' ')).toMatch(/No redness/);
    }
  });
  it('keys the deepest tissue consistently with the stage', () => {
    const expected: Record<PressureStage, string[]> = {
      'stage-1': ['intact'], 'stage-2': ['dermis', 'epidermis'], 'stage-3': ['fat'], 'stage-4': ['muscle', 'bone'], unstageable: ['hidden'], dti: ['hidden', 'intact'],
    };
    for (const c of pressureCases) {
      for (const t of c.acceptedTissues) expect(expected[c.answer as PressureStage], `${c.id}: ${t}`).toContain(t);
      for (const t of c.acceptedTissues) expect(TISSUE_OPTIONS.some((o) => o.id === t)).toBe(true);
    }
  });
  it('draws each case the way its findings say', () => {
    for (const c of WOUND_CASES) {
      const d = c.drawing;
      if (c.findings) {
        expect(d.crater === null, c.id).toBe(c.findings.skinIntact);
        expect(d.cover !== 'none', c.id).toBe(c.findings.baseObscured);
        if (c.findings.blister === 'serum') expect(d.surface).toBe('blister-serum');
        if (c.findings.blister === 'blood') expect(d.surface).toBe('blister-blood');
        if (c.findings.deepDiscoloration) expect(d.discolor, c.id).toBe('purple');
        if (c.findings.deepestVisible && d.crater) expect(d.crater.layer, c.id).toBe(c.findings.deepestVisible);
        if (c.findings.deepestDocumented) expect(d.healedFrom && d.healedFrom.layer, c.id).toBe(c.findings.deepestDocumented);
      }
      if (c.answer === 'stage-1') expect(d.discolor, c.id).not.toBe('purple');
      // stage 2 never shows granulation tissue, slough or eschar
      if (c.answer === 'stage-2') expect(d.bed.every((b) => b === 'pink'), c.id).toBe(true);
      d.bed.forEach((b) => expect(WOUND_BEDS[b].color).toMatch(/^#[0-9a-f]{6}$/));
      if (d.crater) { expect(d.crater.fraction).toBeGreaterThanOrEqual(0); expect(d.crater.fraction).toBeLessThanOrEqual(1); }
      if (d.healedFrom && d.crater) expect(craterBottomY(d.healedFrom.layer, d.healedFrom.fraction)).toBeGreaterThan(craterBottomY(d.crater.layer, d.crater.fraction));
    }
    for (const stage of PRESSURE_STAGES) expect(CASE_BY_ID[REFERENCE_CASE[stage]].answer, stage).toBe(stage);
  });
  it('gives every drawing a text alternative that says what matters', () => {
    for (const c of WOUND_CASES) {
      const alt = drawingAltText(c);
      expect(alt.length, c.id).toBeGreaterThan(80);
      if (c.drawing.cover !== 'none') expect(alt, c.id).toMatch(/true depth is unknown/);
      if (c.drawing.surface === 'intact') expect(alt, c.id).toMatch(/unbroken/);
      if (c.drawing.healedFrom) expect(alt, c.id).toMatch(/once reached the muscle layer/);
    }
    expect(drawingAltText(CASE_BY_ID['sacrum-bone-felt'])).toMatch(/reaches into the bone/);
    expect(drawingAltText(CASE_BY_ID['hip-darker-dark'])).toMatch(/dark brown skin/);
  });
  it('describes a blister as fluid between the lifted epidermis and the dermis, never as a dome on top of intact skin', () => {
    // NPIAP 2016: a serum-filled blister is stage 2 (partial thickness); the split is under the epidermis
    const serum = drawingAltText(CASE_BY_ID['heel-serum-blister']);
    const blood = drawingAltText(CASE_BY_ID['buttock-blood-blister-dark']);
    expect(serum).toMatch(/epidermis is lifted off the dermis.*clear fluid fills the space between them/);
    expect(blood).toMatch(/epidermis is lifted off the dermis.*dark blood fills the space between them/);
    for (const alt of [serum, blood]) expect(alt).not.toMatch(/sits on the surface/);
  });
  it('describes a deep tissue injury as widest at the muscle–bone interface', () => {
    // NPIAP 2016: deep tissue pressure injury results from pressure and shear at the bone–muscle interface
    expect(drawingAltText(CASE_BY_ID['heel-purple-light'])).toMatch(/widest where the muscle meets the bone and narrows toward the surface/);
  });
});

describe('drawing on another skin tone', () => {
  it('turns redness into "darker than the surrounding skin" on dark skin only, without changing the case', () => {
    const c = CASE_BY_ID['sacrum-red-light'];
    const dark = withSkinTone(c, 'dark');
    expect(dark.drawing.discolor).toBe('darker');
    expect(dark.skinTone).toBe('dark');
    expect(drawingAltText(dark)).toMatch(/dark brown skin.*darker than the skin beside it/);
    expect(withSkinTone(c, 'medium').drawing.discolor).toBe('red');
    expect(c.drawing.discolor).toBe('red');
    expect(withSkinTone(CASE_BY_ID['heel-purple-light'], 'dark').drawing.discolor).toBe('purple');
    expect(dark.answer).toBe(c.answer);
  });
  it('keeps every wound, with undermining, inside the tissue area', () => {
    for (const c of WOUND_CASES) {
      if (!c.drawing.crater) continue;
      expect(WOUND_CENTER_X - c.drawing.crater.halfWidth - 16, c.id).toBeGreaterThan(LABEL_GUTTER);
      expect(WOUND_CENTER_X + c.drawing.crater.halfWidth + 16, c.id).toBeLessThan(DRAWING_WIDTH);
      // a covered wound is drawn shallower than the "might reach" outline
      if (c.drawing.cover !== 'none') expect(craterBottomY(c.drawing.crater.layer, c.drawing.crater.fraction)).toBeLessThan(craterBottomY(UNKNOWN_DEPTH.layer, UNKNOWN_DEPTH.fraction));
    }
  });
});

describe('scoring a staging answer', () => {
  it('gives full marks for the keyed classification and tissue', () => {
    for (const c of WOUND_CASES) {
      const r = scoreStaging(c, { classification: c.answer, tissue: c.acceptedTissues[0] });
      expect(r.points, c.id).toBe(MAX_CASE_POINTS);
      expect(r.classificationCorrect && r.tissueCorrect, c.id).toBe(true);
      expect(r.classificationFeedback, c.id).toMatch(/^Correct/);
    }
    expect(MAX_CASE_POINTS).toBe(POINTS_CLASSIFICATION + POINTS_TISSUE);
  });
  it('gives no classification credit for the wrong stage, and names the defining feature of the one chosen', () => {
    const r = scoreStaging(CASE_BY_ID['buttock-fat-visible'], { classification: 'stage-2', tissue: 'fat' });
    expect(r.classificationPoints).toBe(0);
    expect(r.tissuePoints).toBe(POINTS_TISSUE);
    expect(r.points).toBe(POINTS_TISSUE);
    expect(r.classificationFeedback).toContain(CLASSIFICATION_BY_ID['stage-2'].definingFeature);
    expect(r.classificationFeedback).toContain('Stage 3');
  });
  it('gives partial credit for recognising a non-pressure wound but naming the wrong kind', () => {
    const r = scoreStaging(CASE_BY_ID['ankle-venous'], { classification: 'arterial-ulcer', tissue: 'bone' });
    expect(r.classificationPoints).toBe(POINTS_FAMILY_ONLY);
    expect(r.tissueCorrect).toBe(false);
    expect(r.tissueFeedback).toMatch(/Not quite: the answer is "Dermis"/);
  });
  it('explains when a stage is given to a non-pressure wound, and the reverse', () => {
    const staged = scoreStaging(CASE_BY_ID['perineum-moisture'], { classification: 'stage-2', tissue: 'epidermis' });
    expect(staged.classificationPoints).toBe(0);
    expect(staged.classificationFeedback).toMatch(/not caused by pressure/);
    const unstaged = scoreStaging(CASE_BY_ID['sacrum-shallow-pink'], { classification: 'moisture-damage', tissue: 'dermis' });
    expect(unstaged.classificationPoints).toBe(0);
    expect(unstaged.classificationFeedback).toMatch(/so it is staged: Stage 2/);
  });
  it('marks the healing wound as stage 4 and attaches the reverse-staging note', () => {
    const c = CASE_BY_ID['sacrum-healing-deep'];
    expect(c.notes).toContain('reverse-staging');
    expect(scoreStaging(c, { classification: 'stage-2', tissue: 'dermis' }).points).toBe(0);
    expect(scoreStaging(c, { classification: 'stage-4', tissue: 'muscle' }).points).toBe(MAX_CASE_POINTS);
    expect(TEACHING_NOTES['reverse-staging'].text).toMatch(/never a stage 2/);
  });
});

describe('prevention mode', () => {
  it('accounts for every risk factor in every patient, as present or absent, with the evidence', () => {
    for (const p of PREVENTION_PATIENTS) {
      for (const r of RISK_FACTORS) {
        const present = p.present[r.id], absent = p.absent[r.id];
        expect((present === undefined) !== (absent === undefined), `${p.id}: ${r.id}`).toBe(true);
        expect((present ?? absent ?? '').length, `${p.id}: ${r.id}`).toBeGreaterThan(15);
      }
    }
  });
  it('scores decisions, not ticks', () => {
    const p = PREVENTION_PATIENTS.filter((x) => x.id === 'wheelchair')[0];
    const right = Object.keys(p.present) as RiskFactorId[];
    expect(scorePrevention(p, right)).toMatchObject({ points: 8, max: 8, missed: [], falseAlarms: [] });
    const r = scorePrevention(p, ['immobility', 'moisture']);
    expect(r.hits).toEqual(['immobility']);
    expect(r.missed.sort()).toEqual(['previous', 'sensation', 'shear']);
    expect(r.falseAlarms).toEqual(['moisture']);
    expect(r.points).toBe(4);
    // ticking everything is not rewarded
    expect(scorePrevention(p, RISK_FACTORS.map((x) => x.id)).points).toBe(4);
  });
  it('includes a patient to whom no factor applies', () => {
    const low = PREVENTION_PATIENTS.filter((p) => Object.keys(p.present).length === 0);
    expect(low).toHaveLength(1);
    expect(scorePrevention(low[0], []).points).toBe(RISK_FACTORS.length);
    expect(scorePrevention(low[0], ['device']).falseAlarms).toEqual(['device']);
  });
});

describe('the practice tally', () => {
  it('reads nothing, rubbish or impossible values as an empty tally', () => {
    for (const raw of [null, undefined, '', 'not json', '[]', '7', '{"stagingCases":-1}', '{"stagingCases":1.5,"stagingPoints":0,"preventionPatients":0,"preventionPoints":0}',
      '{"stagingCases":1,"stagingPoints":9,"preventionPatients":0,"preventionPoints":0}']) {
      expect(parseTally(raw), String(raw)).toEqual(EMPTY_TALLY);
    }
    expect(STORAGE_KEY).toBe('cardiosim.integumentary.woundStaging');
  });
  it('adds results and survives a round trip', () => {
    const c = WOUND_CASES[0];
    let t = addStagingResult(EMPTY_TALLY, scoreStaging(c, { classification: c.answer, tissue: 'bone' }));
    t = addPreventionResult(t, scorePrevention(PREVENTION_PATIENTS[0], []));
    expect(t).toEqual({ stagingCases: 1, stagingPoints: POINTS_CLASSIFICATION, preventionPatients: 1, preventionPoints: 5 });
    expect(parseTally(JSON.stringify(t))).toEqual(t);
    expect(EMPTY_TALLY.stagingCases).toBe(0);
  });
});

describe('text, links and sources', () => {
  it('links only to known pages, with well-formed markup', () => {
    const texts = allLinkedText();
    expect(texts.length).toBeGreaterThan(100);
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const r of refsIn(t)) expect(knownId(r.targetId), `${r.targetId} in: ${t}`).toBe(true);
    }
    for (const id of RELATED_IDS) expect(knownId(id), id).toBe(true);
    for (const l of SKIN_LAYERS) if (l.linkId) expect(knownId(l.linkId), l.linkId).toBe(true);
  });
  it('cites only registered sources and carries the banner', () => {
    for (const id of SOURCE_IDS) expect(SOURCE_BY_ID[id], id).toBeDefined();
    expect(BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
  });
  it('contains no drug doses or fluid amounts', () => {
    for (const t of allLinkedText()) expect(t, t).not.toMatch(/\b\d+(\.\d+)?\s?(mg|mcg|g|mL|ml|L|units?|mmHg)\b/);
  });
});

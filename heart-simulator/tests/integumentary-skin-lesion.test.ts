import { describe, expect, it } from 'vitest';
import {
  BLANCHING, BLANCH_FADE, DISTRIBUTIONS, EMPTY_ANSWER, EMPTY_PICKS, EMPTY_RECORD, FIXED_COLORS, LESIONS, LESION_BY_ID, NO_DIAGNOSIS_NOTE,
  PETECHIA_MAX_MM, POINTS_PER_ITEM, QUIZ_ITEMS, RELATED_IDS, SENTENCE_EXERCISES, SENTENCE_SLOTS, SIZE_CUTOFF_ALT_MM, SIZE_CUTOFF_MM,
  SIZE_FAMILIES, SKIN_TONES, SOURCE_IDS, STORAGE_KEY, TEACHING_BANNER, TERM_OPTION_COUNT, TONE_BY_ID,
  answerComplete, assembleSentence, checkSentence, colorNote, conventionsDisagree, drawingDescription, lesionColor, mixHex, modelSentence,
  parseRecord, picksComplete, pressResult, pressedColor, quizDrawingDescription, quizOrder, scoreItem, scoreQuiz, termForSize, termOptions,
  updateRecord,
  type LesionColorKind, type LesionId, type SkinToneId,
} from '@/systems/integumentary/lib/skinLesion';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED: LesionId[] = ['macule', 'patch', 'papule', 'plaque', 'nodule', 'vesicle', 'bulla', 'pustule', 'wheal', 'scale', 'crust', 'erosion', 'ulcer', 'petechiae'];
const TONES: SkinToneId[] = ['light', 'medium', 'brown', 'deep'];
const HEX = /^#[0-9a-f]{6}$/;
/** names of causes: the tool must describe, never diagnose */
const DIAGNOSES = /psoriasis|eczema|dermatitis|shingles|zoster|herpes|impetigo|cellulitis|melanoma|carcinoma|cancer|lupus|measles|mening|scabies|acne|vasculitis|pemphig|sepsis|allerg|infection of|diagnos(?:is|e) (?:is|of)/i;
const luminance = (hex: string) => [0, 1, 2].reduce((sum, i) => sum + parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16), 0);

describe('lesion vocabulary', () => {
  it('covers the fourteen required terms, once each', () => {
    expect(LESIONS.map((l) => l.id).slice().sort()).toEqual(REQUIRED.slice().sort());
  });
  it('every lesion has every field filled', () => {
    for (const l of LESIONS) {
      for (const text of [l.definition, l.sizeRule, l.howToTell, l.contrast]) expect(text.trim().length, l.id).toBeGreaterThan(20);
      expect(l.term.charAt(0), l.id).toBe(l.term.charAt(0).toUpperCase());
      expect(l.drawing.widthMm, l.id).toBeGreaterThan(0);
      if (l.linkId) expect(knownId(l.linkId), `${l.id} → ${l.linkId}`).toBe(true);
    }
  });
  it('separates primary lesions from secondary changes', () => {
    expect(LESIONS.filter((l) => l.kind === 'secondary').map((l) => l.id).sort()).toEqual(['crust', 'erosion', 'scale', 'ulcer']);
  });
  it('each lesion is contrasted with three other real terms', () => {
    for (const l of LESIONS) {
      expect(l.confusedWith.length, l.id).toBe(TERM_OPTION_COUNT - 1);
      expect(l.confusedWith.indexOf(l.id), l.id).toBe(-1);
      expect(l.confusedWith.filter((c, i) => l.confusedWith.indexOf(c) === i).length, l.id).toBe(l.confusedWith.length);
      for (const c of l.confusedWith) expect(LESION_BY_ID[c], `${l.id} → ${c}`).toBeTruthy();
    }
  });
  it('the drawn sizes obey the size rules', () => {
    for (const small of ['macule', 'papule', 'vesicle', 'pustule'] as LesionId[]) expect(LESION_BY_ID[small].drawing.widthMm, small).toBeLessThan(SIZE_CUTOFF_MM);
    for (const large of ['patch', 'plaque', 'nodule', 'bulla'] as LesionId[]) expect(LESION_BY_ID[large].drawing.widthMm, large).toBeGreaterThanOrEqual(SIZE_CUTOFF_MM);
    expect(LESION_BY_ID.petechiae.drawing.widthMm).toBeLessThanOrEqual(PETECHIA_MAX_MM);
  });
  it('draws a lesion at the size its written quiz finding states, and small ones small under either cut-off', () => {
    const finding = (id: string) => QUIZ_ITEMS.filter((q) => q.id === id)[0].finding;
    // the drawing shown in the quiz carries the finding as its text alternative, so the two have to agree
    expect(finding('q-macule')).toMatch(/about 4 mm across/);
    expect(LESION_BY_ID.macule.drawing.widthMm).toBe(4);
    expect(finding('q-papule')).toMatch(/about 3 mm across/);
    expect(LESION_BY_ID.papule.drawing.widthMm).toBe(3);
    expect(finding('q-nodule')).toMatch(/about 15 mm across/);
    expect(LESION_BY_ID.nodule.drawing.widthMm).toBe(15);
    expect(finding('q-ulcer')).toMatch(/2 cm across/);
    expect(LESION_BY_ID.ulcer.drawing.widthMm).toBe(20);
    // some texts put the cut-off at 5 mm: the small lesions are drawn below that as well, so no drawing is in dispute
    for (const small of ['macule', 'papule', 'vesicle', 'pustule'] as LesionId[]) expect(LESION_BY_ID[small].drawing.widthMm, small).toBeLessThan(SIZE_CUTOFF_ALT_MM);
  });
  it('an erosion is drawn shallower than an ulcer', () => {
    expect(LESION_BY_ID.erosion.layer).toBe('epidermis');
    expect(LESION_BY_ID.ulcer.layer).toBe('dermis');
    expect(LESION_BY_ID.erosion.drawing.profile).toBe('shallow-loss');
    expect(LESION_BY_ID.ulcer.drawing.profile).toBe('deep-loss');
  });
  it('never places color that comes from blood in the epidermis, which has no blood vessels', () => {
    // redness = blood inside widened dermal vessels; petechiae = blood leaked into the dermis
    for (const l of LESIONS) {
      if (l.drawing.color === 'redness' || l.drawing.color === 'blood') expect(['dermis', 'subcutaneous fat'], l.id).toContain(l.layer);
    }
    expect(LESION_BY_ID.patch.drawing.color).toBe('redness');
    expect(LESION_BY_ID.patch.layer).toBe('dermis');
    // a pigmented macule is the flat change that does lie in the epidermis
    expect(LESION_BY_ID.macule.drawing.color).toBe('pigment');
    expect(LESION_BY_ID.macule.layer).toBe('epidermis');
  });
});

describe('size words', () => {
  it('switch exactly at the cut-off', () => {
    expect(termForSize('flat', SIZE_CUTOFF_MM - 1)).toBe('macule');
    expect(termForSize('flat', SIZE_CUTOFF_MM)).toBe('patch');
    expect(termForSize('raised-solid', 4)).toBe('papule');
    expect(termForSize('raised-solid', 25)).toBe('plaque');
    expect(termForSize('deep-solid', 9.9)).toBe('papule');
    expect(termForSize('deep-solid', 15)).toBe('nodule');
    expect(termForSize('clear-fluid', 3)).toBe('vesicle');
    expect(termForSize('clear-fluid', 10)).toBe('bulla');
  });
  it('can apply the other textbook convention', () => {
    expect(termForSize('clear-fluid', 7)).toBe('vesicle');
    expect(termForSize('clear-fluid', 7, SIZE_CUTOFF_ALT_MM)).toBe('bulla');
  });
  it('flags only the sizes on which the conventions disagree', () => {
    expect(conventionsDisagree(SIZE_CUTOFF_ALT_MM - 1)).toBe(false);
    expect(conventionsDisagree(SIZE_CUTOFF_ALT_MM)).toBe(true);
    expect(conventionsDisagree(SIZE_CUTOFF_MM - 1)).toBe(true);
    expect(conventionsDisagree(SIZE_CUTOFF_MM)).toBe(false);
    for (let mm = 1; mm <= 50; mm++) {
      for (const f of SIZE_FAMILIES) expect(conventionsDisagree(mm), `${f.id} ${mm}`).toBe(termForSize(f.id, mm) !== termForSize(f.id, mm, SIZE_CUTOFF_ALT_MM));
    }
  });
  it('every family names two different real terms', () => {
    for (const f of SIZE_FAMILIES) {
      expect(LESION_BY_ID[f.small] && LESION_BY_ID[f.large], f.id).toBeTruthy();
      expect(f.small).not.toBe(f.large);
    }
  });
});

describe('skin tones and colors', () => {
  it('offers four tones, from lightest to darkest, with valid colors and notes', () => {
    expect(SKIN_TONES.map((t) => t.id)).toEqual(TONES);
    for (let i = 0; i < SKIN_TONES.length; i++) {
      const t = SKIN_TONES[i];
      for (const c of [t.skin, t.redness, t.pigment, t.blood]) expect(c, t.id).toMatch(HEX);
      for (const n of [t.rednessWords, t.rednessNote, t.pigmentNote, t.blanchNote]) expect(n.length, t.id).toBeGreaterThan(10);
      if (i > 0) expect(luminance(t.skin), t.id).toBeLessThan(luminance(SKIN_TONES[i - 1].skin));
      // extra pigment is always drawn darker than the skin it sits in
      expect(luminance(t.pigment), t.id).toBeLessThan(luminance(t.skin));
    }
  });
  it('mixes colors linearly and clamps the weight', () => {
    expect(mixHex('#000000', '#ffffff', 0)).toBe('#000000');
    expect(mixHex('#000000', '#ffffff', 1)).toBe('#ffffff');
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#102030', '#102030', 0.3)).toBe('#102030');
    expect(mixHex('#000000', '#ffffff', 7)).toBe('#ffffff');
    expect(mixHex('#000000', '#ffffff', -2)).toBe('#000000');
  });
  it('redness, pigment and blood change with tone; fluid contents and the wound bed do not', () => {
    for (const kind of ['redness', 'pigment', 'blood', 'skin'] as LesionColorKind[]) {
      const set = TONES.map((t) => lesionColor(kind, t));
      expect(set.filter((c, i) => set.indexOf(c) === i).length, kind).toBe(TONES.length);
    }
    for (const t of TONES) {
      expect(lesionColor('pus', t)).toBe(FIXED_COLORS.pus);
      expect(lesionColor('scale', t)).toBe(FIXED_COLORS.scale);
      expect(lesionColor('crust', t)).toBe(FIXED_COLORS.crust);
      expect(lesionColor('wound-bed', t)).toBe(FIXED_COLORS.woundBed);
      expect(lesionColor('clear-fluid', t)).toMatch(HEX);
      expect(lesionColor('redness', t)).not.toBe(TONE_BY_ID[t].skin);
    }
  });
  it('redness is drawn with less contrast against darker skin', () => {
    const contrast = (t: SkinToneId) => {
      const a = TONE_BY_ID[t].skin, b = TONE_BY_ID[t].redness;
      return [0, 1, 2].reduce((sum, i) => sum + Math.abs(parseInt(a.slice(1 + i * 2, 3 + i * 2), 16) - parseInt(b.slice(1 + i * 2, 3 + i * 2), 16)), 0);
    };
    expect(contrast('deep')).toBeLessThan(contrast('light'));
    expect(contrast('brown')).toBeLessThan(contrast('light'));
  });
  it('pressing fades only color from blood inside vessels', () => {
    expect(BLANCH_FADE).toBeGreaterThan(0.5);
    expect(BLANCH_FADE).toBeLessThanOrEqual(1);
    for (const t of TONES) {
      expect(pressedColor('redness', t)).toBe(mixHex(TONE_BY_ID[t].redness, TONE_BY_ID[t].skin, BLANCH_FADE));
      expect(pressedColor('redness', t)).not.toBe(lesionColor('redness', t));
      for (const kind of ['pigment', 'blood', 'pus', 'crust', 'scale', 'wound-bed', 'clear-fluid', 'skin'] as LesionColorKind[]) {
        expect(pressedColor(kind, t), `${kind} ${t}`).toBe(lesionColor(kind, t));
      }
    }
    expect(pressResult('redness')).toBe('blanches');
    expect(pressResult('blood')).toBe('does-not-blanch');
    expect(pressResult('pigment')).toBe('does-not-blanch');
    expect(pressResult('clear-fluid')).toBe('not-useful');
    expect(pressResult(LESION_BY_ID.petechiae.drawing.color)).toBe('does-not-blanch');
    expect(pressResult(LESION_BY_ID.wheal.drawing.color)).toBe('blanches');
  });
  it('gives a color note and a text alternative for every lesion on every tone', () => {
    for (const l of LESIONS) {
      for (const t of TONES) {
        expect(colorNote(l.drawing.color, t).length, `${l.id} ${t}`).toBeGreaterThan(30);
        const alt = drawingDescription(l.id, t);
        expect(alt).toContain(l.term.toLowerCase());
        expect(alt).toContain(TONE_BY_ID[t].label.toLowerCase());
        expect(alt).toContain(l.definition);
      }
    }
    expect(colorNote('redness', 'deep')).not.toBe(colorNote('redness', 'light'));
    expect(colorNote('blood', 'deep')).toMatch(/palms/);
  });
});

describe('quiz', () => {
  it('has one item for every lesion, with every field filled', () => {
    expect(QUIZ_ITEMS.map((q) => q.lesion).slice().sort()).toEqual(REQUIRED.slice().sort());
    const ids = QUIZ_ITEMS.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) === i).length).toBe(ids.length);
    for (const q of QUIZ_ITEMS) {
      for (const text of [q.finding, q.where, q.termWhy, q.distributionWhy, q.blanchingWhy]) expect(text.trim().length, q.id).toBeGreaterThan(15);
      expect(DISTRIBUTIONS.some((d) => d.id === q.distribution), q.id).toBe(true);
      expect(BLANCHING.some((b) => b.id === q.blanching), q.id).toBe(true);
    }
  });
  it('mixes drawings and descriptions, and uses every distribution and blanching answer', () => {
    expect(QUIZ_ITEMS.filter((q) => q.shownAs === 'drawing').length).toBeGreaterThanOrEqual(5);
    expect(QUIZ_ITEMS.filter((q) => q.shownAs === 'description').length).toBeGreaterThanOrEqual(5);
    for (const d of DISTRIBUTIONS) expect(QUIZ_ITEMS.filter((q) => q.distribution === d.id).length, d.id).toBeGreaterThanOrEqual(2);
    for (const b of BLANCHING) expect(QUIZ_ITEMS.filter((q) => q.blanching === b.id).length, b.id).toBeGreaterThanOrEqual(2);
  });
  it('does not give the answer away in the stem', () => {
    for (const q of QUIZ_ITEMS) {
      const l = LESION_BY_ID[q.lesion];
      const stem = `${q.finding} ${q.where}`.toLowerCase();
      expect(stem.indexOf(l.term.toLowerCase()), `${q.id} names its term`).toBe(-1);
      // "scale" and "crust" are everyday words too; every other plural must be absent as well
      if (l.plural !== l.term.toLowerCase()) expect(stem.indexOf(l.plural), `${q.id} names its plural`).toBe(-1);
      for (const d of DISTRIBUTIONS) expect(stem.indexOf(d.label.toLowerCase()), `${q.id} names ${d.id}`).toBe(-1);
      expect(/blanch/.test(stem), `${q.id} mentions blanching`).toBe(false);
      expect(quizDrawingDescription(q, 'brown').toLowerCase().indexOf(l.term.toLowerCase()), q.id).toBe(-1);
    }
  });
  it('the blanching answer agrees with what the drawing does when pressed', () => {
    for (const q of QUIZ_ITEMS.filter((x) => x.shownAs === 'drawing')) {
      expect(pressResult(LESION_BY_ID[q.lesion].drawing.color), q.id).toBe(q.blanching);
    }
  });
  it('offers four different terms including the right one, in a stable order', () => {
    for (const q of QUIZ_ITEMS) {
      const opts = termOptions(q);
      expect(opts.length, q.id).toBe(TERM_OPTION_COUNT);
      expect(opts.indexOf(q.lesion), q.id).toBeGreaterThanOrEqual(0);
      expect(opts.filter((o, i) => opts.indexOf(o) === i).length, q.id).toBe(TERM_OPTION_COUNT);
      expect(termOptions(q)).toEqual(opts);
    }
    // the right answer is not always in the same place
    const places = QUIZ_ITEMS.map((q) => termOptions(q).indexOf(q.lesion));
    expect(places.filter((p, i) => places.indexOf(p) === i).length).toBeGreaterThan(1);
  });
  it('scores one point for each of the three parts', () => {
    const q = QUIZ_ITEMS.filter((x) => x.lesion === 'petechiae')[0];
    expect(scoreItem(q, { term: 'petechiae', distribution: 'symmetrical', blanching: 'does-not-blanch' })).toEqual({ term: true, distribution: true, blanching: true, points: 3, max: POINTS_PER_ITEM });
    expect(scoreItem(q, { term: 'macule', distribution: 'symmetrical', blanching: 'blanches' }).points).toBe(1);
    expect(scoreItem(q, { term: 'petechiae', distribution: 'localized', blanching: 'does-not-blanch' })).toMatchObject({ term: true, distribution: false, blanching: true, points: 2 });
    expect(scoreItem(q, EMPTY_ANSWER).points).toBe(0);
    expect(answerComplete(EMPTY_ANSWER)).toBe(false);
    expect(answerComplete({ term: 'macule', distribution: 'localized', blanching: null })).toBe(false);
    expect(answerComplete({ term: 'macule', distribution: 'localized', blanching: 'blanches' })).toBe(true);
  });
  it('totals a quiz', () => {
    expect(scoreQuiz([])).toEqual({ points: 0, max: 0, percent: 0, termCorrect: 0, distributionCorrect: 0, blanchingCorrect: 0, items: 0 });
    const perfect = QUIZ_ITEMS.map((q) => scoreItem(q, { term: q.lesion, distribution: q.distribution, blanching: q.blanching }));
    expect(scoreQuiz(perfect)).toMatchObject({ points: QUIZ_ITEMS.length * POINTS_PER_ITEM, percent: 100, termCorrect: QUIZ_ITEMS.length, items: QUIZ_ITEMS.length });
    const mixed = [scoreItem(QUIZ_ITEMS[0], EMPTY_ANSWER), perfect[1]];
    expect(scoreQuiz(mixed)).toMatchObject({ points: 3, max: 6, percent: 50, termCorrect: 1, distributionCorrect: 1, blanchingCorrect: 1, items: 2 });
  });
  it('shuffles repeatably and keeps every item exactly once', () => {
    const natural = QUIZ_ITEMS.map((_, i) => i);
    for (const seed of [0, 1, 42, 1733500000000, -5, 2147483647]) {
      const order = quizOrder(seed);
      expect(order.slice().sort((a, b) => a - b), String(seed)).toEqual(natural);
      expect(quizOrder(seed)).toEqual(order);
    }
    expect(quizOrder(1)).not.toEqual(quizOrder(2));
    expect(quizOrder(42)).not.toEqual(natural);
  });
});

describe('sentence exercise', () => {
  it('each exercise has one valid right answer for each of the five parts', () => {
    expect(SENTENCE_SLOTS.map((s) => s.id)).toEqual(['distribution', 'morphology', 'color', 'secondary', 'site']);
    expect(SENTENCE_EXERCISES.length).toBeGreaterThanOrEqual(3);
    for (const ex of SENTENCE_EXERCISES) {
      expect(TONE_BY_ID[ex.tone], ex.id).toBeTruthy();
      expect(ex.findings.length, ex.id).toBeGreaterThan(60);
      for (const slot of SENTENCE_SLOTS) {
        const opts = ex.options[slot.id];
        expect(opts.length, `${ex.id} ${slot.id}`).toBeGreaterThanOrEqual(3);
        const ids = opts.map((o) => o.id);
        expect(ids.filter((id, i) => ids.indexOf(id) === i).length, `${ex.id} ${slot.id}`).toBe(ids.length);
        expect(ids.filter((id) => id === ex.correct[slot.id]).length, `${ex.id} ${slot.id}`).toBe(1);
        expect(ex.why[slot.id].length, `${ex.id} ${slot.id}`).toBeGreaterThan(15);
      }
    }
  });
  it('the right answer is not always the first or the same option', () => {
    const places: number[] = [];
    for (const ex of SENTENCE_EXERCISES) for (const slot of SENTENCE_SLOTS) places.push(ex.options[slot.id].map((o) => o.id).indexOf(ex.correct[slot.id]));
    expect(places.filter((p) => p === 0).length).toBeLessThan(places.length / 2);
    expect(places.filter((p, i) => places.indexOf(p) === i).length).toBeGreaterThanOrEqual(3);
  });
  it('assembles the model sentences in the fixed order', () => {
    expect(modelSentence(SENTENCE_EXERCISES[0])).toBe('Symmetrical plaques 3 to 5 cm across, violet-brown, with silvery scale, on both elbows and both knees.');
    expect(modelSentence(SENTENCE_EXERCISES[1])).toBe('Dermatomal grouped vesicles 2 to 3 mm across, on a pink-red base, with some crust, in a band round the right side of the chest, stopping at the midline.');
    // "no secondary change" is left out of the sentence, not written as an empty clause
    expect(modelSentence(SENTENCE_EXERCISES[2])).toBe('Symmetrical petechiae 1 to 2 mm across, dark purple and not blanching, over both shins and both ankles.');
  });
  it('shows gaps until a part is chosen, and never doubles a comma', () => {
    const ex = SENTENCE_EXERCISES[0];
    expect(assembleSentence(ex, EMPTY_PICKS)).toBe('… …, …, …, ….');
    expect(assembleSentence(ex, { ...EMPTY_PICKS, distribution: 'localized', morphology: 'papules' })).toBe('Localized papules 3 to 5 mm across, …, …, ….');
    expect(assembleSentence(ex, { ...ex.correct, secondary: 'none' })).toBe('Symmetrical plaques 3 to 5 cm across, violet-brown, on both elbows and both knees.');
    expect(assembleSentence(ex, { ...ex.correct, site: 'not-an-option' })).toMatch(/, …\.$/);
    for (const e of SENTENCE_EXERCISES) expect(modelSentence(e)).not.toMatch(/,\s*,|\s\./);
  });
  it('checks each part separately', () => {
    const ex = SENTENCE_EXERCISES[2];
    expect(picksComplete(EMPTY_PICKS)).toBe(false);
    expect(picksComplete(ex.correct)).toBe(true);
    expect(checkSentence(ex, ex.correct)).toMatchObject({ correctCount: 5, total: 5, allCorrect: true });
    const r = checkSentence(ex, { ...ex.correct, color: 'red-blanching', secondary: 'scale' });
    expect(r.slots).toEqual({ distribution: true, morphology: true, color: false, secondary: false, site: true });
    expect(r.correctCount).toBe(3);
    expect(r.allCorrect).toBe(false);
    expect(checkSentence(ex, EMPTY_PICKS).correctCount).toBe(0);
  });
});

describe('safety and housekeeping', () => {
  it('describes and never names a cause', () => {
    const all = JSON.stringify([LESIONS.map((l) => ({ ...l, linkId: undefined })), QUIZ_ITEMS, SENTENCE_EXERCISES, DISTRIBUTIONS, BLANCHING, SKIN_TONES, SENTENCE_SLOTS]);
    expect(all.match(DIAGNOSES)).toBeNull();
    for (const ex of SENTENCE_EXERCISES) expect(modelSentence(ex).match(DIAGNOSES)).toBeNull();
    expect(NO_DIAGNOSIS_NOTE).toMatch(/not a diagnosis/);
  });
  it('carries the teaching banner word for word', () => {
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
  });
  it('links only to known pages and registered sources', () => {
    for (const id of RELATED_IDS) expect(knownId(id), id).toBe(true);
    expect(SOURCE_IDS.length).toBeGreaterThan(0);
    for (const s of SOURCE_IDS) expect(SOURCE_BY_ID[s], s).toBeTruthy();
  });
  it('keeps a small, defensive practice record under its own key', () => {
    expect(STORAGE_KEY).toBe('cardiosim.integumentary.skinLesion');
    expect(parseRecord(null)).toEqual(EMPTY_RECORD);
    expect(parseRecord('not json')).toEqual(EMPTY_RECORD);
    expect(parseRecord('null')).toEqual(EMPTY_RECORD);
    expect(parseRecord('{"bestPercent":"90","quizzesFinished":2}')).toEqual(EMPTY_RECORD);
    expect(parseRecord('{"bestPercent":250,"quizzesFinished":2.7}')).toEqual({ bestPercent: 100, quizzesFinished: 2 });
    expect(parseRecord(JSON.stringify({ bestPercent: 67, quizzesFinished: 3 }))).toEqual({ bestPercent: 67, quizzesFinished: 3 });
    expect(updateRecord(EMPTY_RECORD, 71.6)).toEqual({ bestPercent: 72, quizzesFinished: 1 });
    expect(updateRecord({ bestPercent: 90, quizzesFinished: 4 }, 50)).toEqual({ bestPercent: 90, quizzesFinished: 5 });
    expect(updateRecord({ bestPercent: 90, quizzesFinished: 4 }, 400)).toEqual({ bestPercent: 100, quizzesFinished: 5 });
  });
});

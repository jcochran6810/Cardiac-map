import { describe, expect, it } from 'vitest';
import {
  ARM_MUSCLE_ROOTS, KEY_MUSCLE_ROOTS, LESION_KINDS, MAP_HEIGHT, MAP_MIDLINE, MAP_REGIONS, NEUROPATHY_GRADES, QUIZ_CASES, REFLEXES, RELATED_IDS,
  ROOTS, ROOT_BY_ID, ROOT_INDEX, ROOT_TABLE, SIDES, SPINOTHALAMIC_CROSSING_OFFSET,
  describeFindings, findingsKey, isPartial, lesionLabel, lesionNotes, normalFindings, predictFindings, quizOptions, reflexesForRoot,
  regionSensation, senseClass,
  type Lesion, type RootId,
} from '@/systems/nervous/lib/dermatomeReflex';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const linked = (texts: string[]) => texts.flatMap((t) => refsIn(t).map((r) => r.targetId));
const ALL_LESIONS: Lesion[] = ([] as Lesion[]).concat(
  ROOTS.map((level): Lesion => ({ kind: 'cord-complete', level, phase: 'established' })),
  ROOTS.map((level): Lesion => ({ kind: 'cord-complete', level, phase: 'acute' })),
  ROOTS.map((level): Lesion => ({ kind: 'hemisection', level, side: 'left', phase: 'established' })),
  ROOTS.map((root): Lesion => ({ kind: 'root', root, side: 'right' })),
  NEUROPATHY_GRADES.map((g): Lesion => ({ kind: 'neuropathy', grade: g.grade })),
);

describe('root and reflex tables', () => {
  it('lists 29 segments C2 to S5 once each, head to tail', () => {
    expect(ROOTS.length).toBe(29);
    expect(ROOTS[0]).toBe('C2');
    expect(ROOTS[28]).toBe('S5');
    expect(ROOT_TABLE.map((r) => r.id)).toEqual(ROOTS);
    expect(ROOT_INDEX.T10 - ROOT_INDEX.T4).toBe(6);
  });
  it('gives every root a dermatome description', () => {
    for (const r of ROOT_TABLE) expect(r.dermatome.length, r.id).toBeGreaterThan(8);
  });
  it('uses the commonly taught key muscles', () => {
    expect(KEY_MUSCLE_ROOTS).toEqual(['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1']);
    expect(ARM_MUSCLE_ROOTS.every((r) => KEY_MUSCLE_ROOTS.indexOf(r) >= 0)).toBe(true);
    expect(ROOT_BY_ID.C7.myotome?.muscles).toContain('triceps');
    expect(ROOT_BY_ID.L3.myotome?.muscles).toContain('quadriceps');
    expect(ROOT_BY_ID.T6.myotome).toBeNull();
  });
  it('uses the usual landmarks: T4 nipples, T10 navel, C6 thumb, S1 outer foot', () => {
    expect(ROOT_BY_ID.T4.dermatome).toMatch(/nipple/);
    expect(ROOT_BY_ID.T10.dermatome).toMatch(/navel/);
    expect(ROOT_BY_ID.C6.dermatome).toMatch(/thumb/);
    expect(ROOT_BY_ID.S1.dermatome).toMatch(/foot/);
  });
  it('gives each reflex neighbouring roots that include its main root', () => {
    expect(REFLEXES.map((r) => r.id)).toEqual(['biceps', 'brachioradialis', 'triceps', 'knee', 'ankle']);
    for (const r of REFLEXES) {
      expect(r.roots.indexOf(r.mainRoot), r.id).toBeGreaterThanOrEqual(0);
      expect(ROOT_INDEX[r.roots[r.roots.length - 1]] - ROOT_INDEX[r.roots[0]], r.id).toBe(r.roots.length - 1);
    }
    expect(reflexesForRoot('S1').map((r) => r.id)).toEqual(['ankle']);
    expect(reflexesForRoot('C6').map((r) => r.id)).toEqual(['biceps', 'brachioradialis']);
    expect(reflexesForRoot('L5')).toEqual([]);
  });
});

describe('body map', () => {
  it('draws every root at least once and keeps every rectangle on the canvas', () => {
    for (const root of ROOTS) expect(MAP_REGIONS.some((r) => r.root === root), root).toBe(true);
    for (const r of MAP_REGIONS) {
      expect(r.x >= 0 && r.x + r.w <= MAP_MIDLINE, `${r.view} ${r.root}`).toBe(true);
      expect(r.y >= 0 && r.y + r.h <= MAP_HEIGHT, `${r.view} ${r.root}`).toBe(true);
    }
  });
  it('has both views and all the distal zones the neuropathy pattern uses', () => {
    expect(MAP_REGIONS.some((r) => r.view === 'front') && MAP_REGIONS.some((r) => r.view === 'back')).toBe(true);
    for (const zone of ['foot', 'lowerLeg', 'hand'] as const) expect(MAP_REGIONS.some((r) => r.zone === zone), zone).toBe(true);
    // the saddle area is only on the back view
    expect(MAP_REGIONS.filter((r) => r.root === 'S4').map((r) => r.view)).toEqual(['back']);
  });
});

describe('complete cord lesion', () => {
  const f = predictFindings({ kind: 'cord-complete', level: 'T10', phase: 'established' });
  it('loses all sensation at and below the level on both sides, and none above', () => {
    for (const s of SIDES) {
      expect(f[s].sensation.T9).toEqual({ painTemp: 'normal', vibration: 'normal' });
      expect(f[s].sensation.T10).toEqual({ painTemp: 'lost', vibration: 'lost' });
      expect(f[s].sensation.S5).toEqual({ painTemp: 'lost', vibration: 'lost' });
    }
    expect(findingsKey({ left: f.left, right: f.left })).toBe(findingsKey(f));
  });
  it('spares the arms and gives upper motor neuron signs in the legs', () => {
    for (const r of ARM_MUSCLE_ROOTS) expect(f.left.muscles[r]).toEqual({ strength: 'normal', sign: 'none' });
    expect(f.left.muscles.L2).toEqual({ strength: 'none', sign: 'umn' });
    expect(f.left.reflexes).toEqual({ biceps: 'normal', brachioradialis: 'normal', triceps: 'normal', knee: 'brisk', ankle: 'brisk' });
    expect(f.right.plantar).toBe('up');
    expect(f.right.tone).toEqual({ arm: 'normal', leg: 'spastic' });
  });
  it('at C6 reduces the reflexes at the level and makes the ones below brisk', () => {
    const c6 = predictFindings({ kind: 'cord-complete', level: 'C6', phase: 'established' }).left;
    expect(c6.muscles.C5?.strength).toBe('normal');
    expect(c6.muscles.C6).toEqual({ strength: 'weak', sign: 'lmn' });
    expect(c6.muscles.C7).toEqual({ strength: 'none', sign: 'umn' });
    expect(c6.reflexes).toEqual({ biceps: 'reduced', brachioradialis: 'reduced', triceps: 'brisk', knee: 'brisk', ankle: 'brisk' });
    expect(c6.tone).toEqual({ arm: 'spastic', leg: 'spastic' });
  });
  it('in spinal shock has absent reflexes, flaccid tone and a mute plantar response below the level', () => {
    const a = predictFindings({ kind: 'cord-complete', level: 'T4', phase: 'acute' }).right;
    expect(a.reflexes.knee).toBe('absent');
    expect(a.reflexes.ankle).toBe('absent');
    expect(a.reflexes.triceps).toBe('normal');
    expect(a.tone.leg).toBe('flaccid');
    expect(a.plantar).toBe('mute');
    expect(a.sensation.T4.painTemp).toBe('lost');
  });
  it('handles the plantar arc: mute at S1, normal below it', () => {
    expect(predictFindings({ kind: 'cord-complete', level: 'S1', phase: 'established' }).left.plantar).toBe('mute');
    const s3 = predictFindings({ kind: 'cord-complete', level: 'S3', phase: 'established' }).left;
    expect(s3.plantar).toBe('down');
    expect(s3.reflexes.ankle).toBe('normal');
    expect(s3.sensation.S4.painTemp).toBe('lost');
    expect(s3.sensation.S2.painTemp).toBe('normal');
  });
  it('never improves as the level moves up: a higher lesion loses at least as many segments', () => {
    let previous = -1;
    for (let i = ROOTS.length - 1; i >= 0; i--) {
      const side = predictFindings({ kind: 'cord-complete', level: ROOTS[i], phase: 'established' }).left;
      const lost = ROOTS.filter((r) => side.sensation[r].painTemp === 'lost').length;
      expect(lost).toBe(ROOTS.length - i);
      expect(lost).toBeGreaterThan(previous);
      previous = lost;
    }
  });
});

describe('hemisection', () => {
  const f = predictFindings({ kind: 'hemisection', level: 'T8', side: 'left', phase: 'established' });
  it('gives weakness and dorsal column loss on the side of the lesion', () => {
    expect(f.left.muscles.L3).toEqual({ strength: 'weak', sign: 'umn' });
    expect(f.left.sensation.T8).toEqual({ painTemp: 'lost', vibration: 'lost' });
    expect(f.left.sensation.L4).toEqual({ painTemp: 'normal', vibration: 'lost' });
    expect(f.left.plantar).toBe('up');
    expect(f.left.reflexes.knee).toBe('brisk');
  });
  it('gives pain and temperature loss on the other side, starting lower, with normal strength', () => {
    const start = ROOTS[ROOT_INDEX.T8 + SPINOTHALAMIC_CROSSING_OFFSET];
    expect(start).toBe('T10');
    expect(f.right.sensation.T9).toEqual({ painTemp: 'normal', vibration: 'normal' });
    expect(f.right.sensation[start]).toEqual({ painTemp: 'lost', vibration: 'normal' });
    expect(f.right.muscles).toEqual(normalFindings().right.muscles);
    expect(f.right.reflexes).toEqual(normalFindings().right.reflexes);
    expect(f.right.plantar).toBe('down');
  });
  it('mirrors when the side is swapped', () => {
    const r = predictFindings({ kind: 'hemisection', level: 'T8', side: 'right', phase: 'established' });
    expect(findingsKey({ left: r.right, right: r.left })).toBe(findingsKey(f));
  });
});

describe('single root', () => {
  it('S1: reduced sensation, weak plantar flexion, reduced ankle reflex, one side, no upper motor neuron signs', () => {
    const f = predictFindings({ kind: 'root', root: 'S1', side: 'left' });
    expect(f.left.sensation.S1).toEqual({ painTemp: 'reduced', vibration: 'reduced' });
    expect(f.left.muscles.S1).toEqual({ strength: 'weak', sign: 'lmn' });
    expect(f.left.reflexes.ankle).toBe('reduced');
    expect(f.left.reflexes.knee).toBe('normal');
    expect(f.left.plantar).toBe('down');
    expect(f.left.tone).toEqual({ arm: 'normal', leg: 'normal' });
    expect(findingsKey({ left: f.right, right: f.right })).toBe(findingsKey(normalFindings()));
  });
  it('L5: weak big toe with normal reflexes', () => {
    const f = predictFindings({ kind: 'root', root: 'L5', side: 'right' }).right;
    expect(f.muscles.L5?.strength).toBe('weak');
    expect(f.reflexes).toEqual(normalFindings().right.reflexes);
  });
  it('changes exactly one dermatome for every root and never produces an upper motor neuron sign', () => {
    for (const root of ROOTS) {
      const f = predictFindings({ kind: 'root', root, side: 'right' }).right;
      expect(ROOTS.filter((r) => senseClass(f.sensation[r]) !== 'normal'), root).toEqual([root]);
      expect(KEY_MUSCLE_ROOTS.some((r) => f.muscles[r]?.sign === 'umn'), root).toBe(false);
      expect(f.plantar, root).toBe('down');
    }
  });
});

describe('peripheral neuropathy', () => {
  it('is symmetric, spares the root map and worsens with the grade', () => {
    const affected = NEUROPATHY_GRADES.map((g) => {
      const f = predictFindings({ kind: 'neuropathy', grade: g.grade });
      expect(findingsKey({ left: f.left, right: f.left }), g.title).toBe(findingsKey(f));
      expect(ROOTS.every((r) => senseClass(f.left.sensation[r]) === 'normal'), g.title).toBe(true);
      expect(f.left.plantar).toBe('down');
      expect(f.left.tone).toEqual({ arm: 'normal', leg: 'normal' });
      return Object.keys(f.left.distal).length;
    });
    expect(affected).toEqual([1, 2, 3]);
  });
  it('loses the ankle reflex before the knee reflex and the feet before the hands', () => {
    const g1 = predictFindings({ kind: 'neuropathy', grade: 1 }).left;
    const g2 = predictFindings({ kind: 'neuropathy', grade: 2 }).left;
    const g3 = predictFindings({ kind: 'neuropathy', grade: 3 }).left;
    expect([g1.reflexes.ankle, g2.reflexes.ankle, g3.reflexes.ankle]).toEqual(['reduced', 'absent', 'absent']);
    expect([g1.reflexes.knee, g2.reflexes.knee, g3.reflexes.knee]).toEqual(['normal', 'normal', 'reduced']);
    expect(g2.distal.hand).toBeUndefined();
    expect(g3.distal.hand?.painTemp).toBe('reduced');
    expect(g3.muscles.L5).toEqual({ strength: 'weak', sign: 'lmn' });
    expect(g3.muscles.S1?.strength).toBe('normal');
  });
  it('colours the distal zones of the map, not whole dermatomes', () => {
    const f = predictFindings({ kind: 'neuropathy', grade: 2 });
    const foot = MAP_REGIONS.filter((r) => r.zone === 'foot')[0];
    const thigh = MAP_REGIONS.filter((r) => r.view === 'front' && r.root === 'L2')[0];
    const leg = MAP_REGIONS.filter((r) => r.zone === 'lowerLeg')[0];
    expect(regionSensation(f, foot, 'left').painTemp).toBe('lost');
    expect(isPartial(regionSensation(f, leg, 'right'))).toBe(true);
    expect(senseClass(regionSensation(f, thigh, 'left'))).toBe('normal');
  });
});

describe('words', () => {
  it('describes normal findings as normal', () => {
    const d = describeFindings(normalFindings());
    expect(d.sensory).toEqual(['Sensation normal everywhere.']);
    expect(d.motor.length).toBe(1);
    expect(d.reflex.length).toBe(1);
  });
  it('summarises a complete lesion as one run on both sides', () => {
    const d = describeFindings(predictFindings({ kind: 'cord-complete', level: 'T10', phase: 'established' }));
    expect(d.sensory).toEqual(['Both sides: all sensation lost in T10 to S5']);
    expect(d.reflex.join(' ')).toMatch(/knee reflex brisk/);
    expect(d.reflex.join(' ')).toMatch(/Babinski/);
  });
  it('separates the two sides of a hemisection', () => {
    const d = describeFindings(predictFindings({ kind: 'hemisection', level: 'T8', side: 'left', phase: 'established' }));
    expect(d.sensory).toEqual([
      'Left: all sensation lost in T8',
      'Left: vibration and joint position lost in T9 to S5',
      'Right: pain and temperature (light touch largely kept) lost in T10 to S5',
    ]);
    expect(d.motor.every((t) => t.indexOf('Left: ') === 0)).toBe(true);
  });
  it('labels every lesion, and every lesion produces non-normal findings and notes with valid links', () => {
    const normal = findingsKey(normalFindings());
    const labels: Record<string, boolean> = {};
    for (const lesion of ALL_LESIONS) {
      const label = lesionLabel(lesion);
      expect(labels[label], label).toBeUndefined();
      labels[label] = true;
      expect(findingsKey(predictFindings(lesion)), label).not.toBe(normal);
      const notes = lesionNotes(lesion);
      expect(notes.length, label).toBeGreaterThan(1);
      expect(notes.flatMap((t) => markupErrors(t)), label).toEqual([]);
      expect(linked(notes).filter((id) => !knownId(id)), label).toEqual([]);
    }
    expect(LESION_KINDS.map((k) => k.kind)).toEqual(['cord-complete', 'hemisection', 'root', 'neuropathy']);
  });
  it('adds the breathing and autonomic notes only for high complete lesions', () => {
    const notes = (level: RootId) => lesionNotes({ kind: 'cord-complete', level, phase: 'established' }).join(' ');
    expect(notes('C4')).toMatch(/diaphragm/);
    expect(notes('C6')).not.toMatch(/diaphragm/);
    expect(notes('T6')).toMatch(/autonomic-dysreflexia/);
    expect(notes('T7')).not.toMatch(/autonomic-dysreflexia/);
  });
  it('links only to known pages', () => {
    expect(RELATED_IDS.filter((id) => !knownId(id))).toEqual([]);
  });
});

describe('quiz', () => {
  it('has at least ten cases with unique ids and three distractors each', () => {
    expect(QUIZ_CASES.length).toBeGreaterThanOrEqual(10);
    expect(QUIZ_CASES.map((c) => c.id).filter((id, i, all) => all.indexOf(id) !== i)).toEqual([]);
    for (const c of QUIZ_CASES) expect(c.distractors.length, c.id).toBe(3);
  });
  it('covers every kind of lesion', () => {
    for (const k of LESION_KINDS) expect(QUIZ_CASES.some((c) => c.answer.kind === k.kind), k.kind).toBe(true);
  });
  it('never offers a distractor whose findings are the same as the answer', () => {
    for (const c of QUIZ_CASES) {
      const answer = findingsKey(predictFindings(c.answer));
      for (const d of c.distractors) expect(findingsKey(predictFindings(d.lesion)), `${c.id}: ${lesionLabel(d.lesion)}`).not.toBe(answer);
    }
  });
  it('offers four distinct options with exactly one correct, and moves the answer around', () => {
    const positions: Record<number, boolean> = {};
    QUIZ_CASES.forEach((c, i) => {
      const options = quizOptions(i);
      expect(options.length, c.id).toBe(4);
      expect(options.filter((o) => o.correct).length, c.id).toBe(1);
      expect(options.map((o) => o.label).filter((l, j, all) => all.indexOf(l) !== j), c.id).toEqual([]);
      expect(options.every((o) => o.feedback.length > 20), c.id).toBe(true);
      positions[options.map((o) => o.correct).indexOf(true)] = true;
    });
    expect(Object.keys(positions).length).toBe(4);
  });
  it('has explanations with valid links', () => {
    const texts = QUIZ_CASES.flatMap((c) => [c.explanation].concat(c.distractors.map((d) => d.whyNot)));
    expect(texts.flatMap((t) => markupErrors(t))).toEqual([]);
    expect(linked(texts).filter((id) => !knownId(id))).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { DAY, MINUTE, emptyProgress, recordAnswer, systemOf, type PlatformProgress } from '@/platform/learning/progress';
import {
  QUALITY_POINTS, SCOPE_NOTE, hashSeed, inScope, nextQuestions, scoreCaseRun, scoreDecision, seededRandom, shuffleOptions, suitsRole,
} from '@/platform/learning/scoring';
import type { CaseOption, CaseStage, ModuleCase, Question } from '@/platform/learning/types';
import type { PlatformRole } from '@/platform/registry/types';

const T0 = 1_800_000_000_000;
const SYS = 'respiratory';

const question = (id: string, topic: string, roles?: PlatformRole[]): Question => ({
  id, topic, type: 'recall', stem: `Stem of ${id}, long enough to read`, options: ['right', 'wrong 1', 'wrong 2', 'wrong 3'], answer: 0,
  explanation: 'Because the first is right and the others are not.', refs: [], difficulty: 1, sources: [], ...(roles ? { roles } : {}),
});
const bankOf = (n: number, topics = ['A', 'B', 'C']): Question[] => Array.from({ length: n }, (_, i) => question(`q${i + 1}`, topics[i % topics.length]));
const ids = (qs: Question[]) => qs.map((q) => q.id);

const option = (quality: CaseOption['quality'], scope?: PlatformRole[]): CaseOption => ({ text: `${quality} option`, quality, feedback: `Feedback for ${quality}`, ...(scope ? { scope } : {}) });
const stage = (id: string, options: CaseOption[]): CaseStage => ({ id, situation: ['…'], question: 'What now?', options, after: 'Then…' });
const QUALITIES: CaseOption['quality'][] = ['best', 'acceptable', 'poor', 'harmful'];
const plainCase = (stages: number): Pick<ModuleCase, 'stages'> => ({ stages: Array.from({ length: stages }, (_, i) => stage(`s${i + 1}`, QUALITIES.map((q) => option(q)))) });

describe('case scoring', () => {
  it('best = full, acceptable = partial, poor = little, harmful = none', () => {
    expect(QUALITY_POINTS.best).toBe(100);
    expect(QUALITY_POINTS.harmful).toBe(0);
    expect(QUALITY_POINTS.best).toBeGreaterThan(QUALITY_POINTS.acceptable);
    expect(QUALITY_POINTS.acceptable).toBeGreaterThan(QUALITY_POINTS.poor);
    expect(QUALITY_POINTS.poor).toBeGreaterThan(QUALITY_POINTS.harmful);
    const c = plainCase(4);
    expect(scoreCaseRun(c, [0, 0, 0, 0], 'paramedic').score).toBe(100);
    expect(scoreCaseRun(c, [3, 3, 3, 3], 'paramedic').score).toBe(0);
    expect(scoreCaseRun(c, [0, 1, 2, 3], 'paramedic').score).toBe(Math.round((100 + QUALITY_POINTS.acceptable + QUALITY_POINTS.poor) / 4));
  });

  it('stays within 0–100 for every combination of choices, and for nonsense', () => {
    const c = plainCase(4);
    for (let n = 0; n < 4 * 4 * 4 * 4; n++) {
      const choices = [n % 4, Math.floor(n / 4) % 4, Math.floor(n / 16) % 4, Math.floor(n / 64) % 4];
      const r = scoreCaseRun(c, choices, 'emt');
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      expect(Math.round(r.score)).toBe(r.score);
      expect(r.complete).toBe(true);
    }
    const odd = scoreCaseRun(c, [0, 99, -1, 1.5], 'emt');
    expect(odd.decisions.map((d) => d.stage)).toEqual([0]);
    expect(odd.score).toBe(25);
    expect(odd.complete).toBe(false);
    expect(scoreCaseRun(c, [], 'emt')).toMatchObject({ score: 0, decisions: [], complete: false });
    expect(scoreCaseRun(c, [null, undefined, 0], 'emt').score).toBe(25);
    expect(scoreCaseRun({ stages: [] }, [0], 'emt').score).toBe(0);
    expect(scoreDecision(c.stages[0], 0, 7, 'emt')).toBeNull();
  });

  it('lists harmful decisions first in the debrief, then poor, acceptable, best', () => {
    const r = scoreCaseRun(plainCase(5), [0, 3, 1, 2, 3], 'paramedic');
    expect(r.decisions.map((d) => d.stage)).toEqual([0, 1, 2, 3, 4]);
    expect(r.debrief.map((d) => d.counted)).toEqual(['harmful', 'harmful', 'poor', 'acceptable', 'best']);
    expect(r.debrief.map((d) => d.stage)).toEqual([1, 4, 3, 2, 0]);
    expect(r.counts).toEqual({ best: 1, acceptable: 1, poor: 1, harmful: 2, outOfScope: 0 });
    expect(r.decisions[1].best).toBe(0);
  });

  it('a choice outside the role\'s scope is noted and scored as poor', () => {
    const s = stage('s1', [option('best', ['paramedic', 'er-doctor']), option('acceptable'), option('poor', ['er-doctor']), option('harmful', ['er-doctor'])]);
    const c = { stages: [s] };
    expect(inScope(s.options[0], 'paramedic')).toBe(true);
    expect(inScope(s.options[0], 'emt')).toBe(false);
    expect(inScope(s.options[1], 'emt')).toBe(true);

    const within = scoreCaseRun(c, [0], 'paramedic');
    expect(within.score).toBe(100);
    expect(within.decisions[0]).toMatchObject({ quality: 'best', counted: 'best', outOfScope: false });
    expect(within.decisions[0].note).toBeUndefined();

    const outside = scoreCaseRun(c, [0], 'emt');
    expect(outside.score).toBe(QUALITY_POINTS.poor);
    expect(outside.decisions[0]).toMatchObject({ quality: 'best', counted: 'poor', outOfScope: true, note: SCOPE_NOTE });
    expect(SCOPE_NOTE.toLowerCase()).toContain("outside your role's usual scope: call for it instead");
    expect(outside.counts).toMatchObject({ best: 0, poor: 1, outOfScope: 1 });

    // no scope on the option: every role may
    expect(scoreCaseRun(c, [1], 'emt').decisions[0]).toMatchObject({ counted: 'acceptable', outOfScope: false });
    // out of scope and poor stays poor; out of scope and harmful stays harmful (never scored up)
    expect(scoreCaseRun(c, [2], 'emt').decisions[0]).toMatchObject({ counted: 'poor', outOfScope: true });
    expect(scoreCaseRun(c, [3], 'emt')).toMatchObject({ score: 0, decisions: [{ counted: 'harmful', outOfScope: true }] });
  });
});

describe('nextQuestions', () => {
  const opts = { count: 5, now: T0, seed: 1 };

  it('is deterministic for a seed, and differs between seeds', () => {
    const bank = bankOf(30);
    const a = ids(nextQuestions(bank, null, { ...opts, count: 10, seed: 'abc' }));
    expect(ids(nextQuestions(bank, null, { ...opts, count: 10, seed: 'abc' }))).toEqual(a);
    const others = [1, 2, 3, 4, 5].map((seed) => ids(nextQuestions(bank, null, { ...opts, count: 10, seed })).join());
    expect(others.some((o) => o !== a.join())).toBe(true);
    expect(new Set(others).size).toBeGreaterThan(1);
  });

  it('never repeats a question and never returns more than there are', () => {
    const bank = bankOf(12);
    for (let seed = 0; seed < 50; seed++) {
      const got = ids(nextQuestions(bank, null, { ...opts, count: 8, seed }));
      expect(got.length).toBe(8);
      expect(new Set(got).size).toBe(8);
    }
    expect(nextQuestions(bank, null, { ...opts, count: 50 }).length).toBe(12);
    expect(nextQuestions(bank, null, { ...opts, count: 0 })).toEqual([]);
    expect(nextQuestions(bank, null, { ...opts, count: -3 })).toEqual([]);
    expect(nextQuestions([], null, opts)).toEqual([]);
    // an id listed twice in the bank is asked once
    expect(ids(nextQuestions([...bank, bank[0]], undefined, { ...opts, count: 50 })).sort()).toEqual(ids(bank).sort());
  });

  it('does not repeat within a session (exclude)', () => {
    const bank = bankOf(12);
    const first = ids(nextQuestions(bank, null, { ...opts, seed: 7 }));
    const second = ids(nextQuestions(bank, null, { ...opts, seed: 7, exclude: first }));
    const third = ids(nextQuestions(bank, null, { ...opts, seed: 7, exclude: first.concat(second) }));
    expect(second.length).toBe(5);
    expect(third.length).toBe(2);
    expect(new Set(first.concat(second, third)).size).toBe(12);
  });

  it('asks what is due first, then what was never seen, then the rest', () => {
    const bank = bankOf(12);
    let p: PlatformProgress = emptyProgress();
    // q1, q2: answered wrong long ago (due); q3, q4: answered right just now (not due)
    p = recordAnswer(p, SYS, 'q1', false, T0 - DAY);
    p = recordAnswer(p, SYS, 'q2', false, T0 - DAY);
    p = recordAnswer(p, SYS, 'q3', true, T0 - MINUTE);
    p = recordAnswer(p, SYS, 'q4', true, T0 - MINUTE);
    for (let seed = 0; seed < 40; seed++) {
      const got = ids(nextQuestions(bank, systemOf(p, SYS), { count: 12, now: T0, seed }));
      expect(got.slice(0, 2).sort()).toEqual(['q1', 'q2']);
      expect(got.slice(10).sort()).toEqual(['q3', 'q4']);
      const few = ids(nextQuestions(bank, systemOf(p, SYS), { count: 4, now: T0, seed }));
      expect(few.slice(0, 2).sort()).toEqual(['q1', 'q2']);
      expect(few.indexOf('q3')).toBe(-1);
      expect(few.indexOf('q4')).toBe(-1);
    }
    // a right answer comes due when its interval has passed
    const later = ids(nextQuestions(bank, systemOf(p, SYS), { count: 4, now: T0 + 2 * DAY, seed: 1 }));
    expect(later.slice().sort()).toEqual(['q1', 'q2', 'q3', 'q4']);
  });

  it('a wrong answer comes back after three other answers, inside the same session', () => {
    const bank = bankOf(12);
    let p = recordAnswer(emptyProgress(), SYS, 'q5', false, T0);
    expect(ids(nextQuestions(bank, systemOf(p, SYS), { count: 1, now: T0 + 1, seed: 3, exclude: [] }))).not.toEqual(['q5']);
    ['q1', 'q2', 'q3'].forEach((id, i) => { p = recordAnswer(p, SYS, id, true, T0 + i + 1); });
    expect(ids(nextQuestions(bank, systemOf(p, SYS), { count: 1, now: T0 + 10, seed: 3 }))).toEqual(['q5']);
  });

  it('filters by role and by topic', () => {
    const bank = [
      question('all', 'A'), question('medic', 'A', ['paramedic']), question('doc', 'B', ['er-doctor', 'medical-student']),
      question('both', 'B', ['paramedic', 'er-doctor']), question('none-listed', 'C', []),
    ];
    const pick = (role?: PlatformRole | null, topic?: string) => ids(nextQuestions(bank, null, { count: 10, now: T0, seed: 2, role, topic })).sort();
    expect(pick('paramedic')).toEqual(['all', 'both', 'medic', 'none-listed']);
    expect(pick('er-doctor')).toEqual(['all', 'both', 'doc', 'none-listed']);
    expect(pick('general')).toEqual(['all', 'none-listed']);
    expect(pick()).toEqual(['all', 'both', 'doc', 'medic', 'none-listed']);
    expect(pick(null)).toEqual(['all', 'both', 'doc', 'medic', 'none-listed']);
    expect(pick('paramedic', 'B')).toEqual(['both']);
    expect(pick(undefined, 'nothing here')).toEqual([]);
    expect(suitsRole({ roles: ['emt'] }, 'emt')).toBe(true);
    expect(suitsRole({ roles: ['emt'] }, 'paramedic')).toBe(false);
    expect(suitsRole({}, 'paramedic')).toBe(true);
  });

  it('weights weak topics up', () => {
    // 20 unseen questions in each of two topics; two more questions carry the history: "Weak" 0 of 4, "Strong" 4 of 4
    const bank: Question[] = [question('w0', 'Weak'), question('s0', 'Strong')];
    for (let i = 1; i <= 20; i++) bank.push(question(`w${i}`, 'Weak'), question(`s${i}`, 'Strong'));
    let p = emptyProgress();
    for (let i = 0; i < 4; i++) {
      p = recordAnswer(p, SYS, 'w0', false, T0 - 3 * MINUTE);
      p = recordAnswer(p, SYS, 's0', true, T0 - 3 * MINUTE);
    }
    let weak = 0;
    let strong = 0;
    for (let seed = 0; seed < 300; seed++) {
      // 'w0' and 's0' are not due yet (answered 3 minutes ago, the last 8 answers ago… so exclude them to compare like with like)
      nextQuestions(bank, systemOf(p, SYS), { count: 6, now: T0, seed, exclude: ['w0', 's0'] }).forEach((q) => {
        if (q.topic === 'Weak') weak += 1; else strong += 1;
      });
    }
    expect(weak + strong).toBe(1800);
    expect(weak).toBeGreaterThan(strong * 1.5);
  });
});

describe('option shuffling', () => {
  it('keeps the correct answer correct for 200 random seeds', () => {
    const q: Question = { ...question('q1', 'A'), options: ['alpha', 'bravo', 'charlie', 'delta', 'echo'], answer: 2 };
    const positions: Record<number, number> = {};
    for (let i = 0; i < 200; i++) {
      const seed = Math.floor(Math.random() * 0xffffffff);
      const s = shuffleOptions(q, seed);
      expect(s.options[s.answer], `seed ${seed}`).toBe('charlie');
      expect(s.options.slice().sort(), `seed ${seed}`).toEqual(q.options.slice().sort());
      expect(s.order.map((from) => q.options[from]), `seed ${seed}`).toEqual(s.options);
      expect(s.order[s.answer], `seed ${seed}`).toBe(q.answer);
      positions[s.answer] = (positions[s.answer] ?? 0) + 1;
    }
    // the correct option's position varies: every place is used
    expect(Object.keys(positions).length).toBe(5);
  });

  it('holds for every answer index and option count', () => {
    for (let n = 3; n <= 5; n++) {
      for (let answer = 0; answer < n; answer++) {
        const options = Array.from({ length: n }, (_, i) => `option ${i}`);
        for (let seed = 0; seed < 40; seed++) {
          const s = shuffleOptions({ id: `q${n}`, options, answer }, seed);
          expect(s.options[s.answer]).toBe(options[answer]);
          expect(s.options.length).toBe(n);
        }
      }
    }
  });

  it('is deterministic per seed and question, and leaves the question untouched', () => {
    const q = Object.freeze({ ...question('q1', 'A'), options: Object.freeze(['a', 'b', 'c', 'd']) as unknown as string[] });
    expect(shuffleOptions(q, 'session-1')).toEqual(shuffleOptions(q, 'session-1'));
    expect(shuffleOptions(q, 42)).toEqual(shuffleOptions(q, 42));
    // another question with the same options is shuffled on its own
    const orders = new Set<string>();
    for (let i = 0; i < 20; i++) orders.add(shuffleOptions({ ...q, id: `other${i}` }, 42).order.join());
    expect(orders.size).toBeGreaterThan(1);
  });

  it('keeps "all of the above" at the end', () => {
    const q: Question = { ...question('q1', 'A'), options: ['one', 'two', 'All of the above', 'three', 'None of the above'], answer: 2 };
    for (let seed = 0; seed < 50; seed++) {
      const s = shuffleOptions(q, seed);
      expect(s.options.slice(3)).toEqual(['All of the above', 'None of the above']);
      expect(s.answer).toBe(3);
    }
  });

  it('the generator gives numbers in [0, 1), the same for the same seed', () => {
    const a = seededRandom('x');
    const b = seededRandom('x');
    for (let i = 0; i < 500; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
    expect(hashSeed('a')).not.toBe(hashSeed('b'));
    expect(hashSeed(12)).toBe(hashSeed('12'));
  });
});

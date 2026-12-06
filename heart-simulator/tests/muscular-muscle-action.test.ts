import { describe, expect, it } from 'vitest';
import {
  BANNER, CONTRACTION_TYPES, FIGURE_HEIGHT, FIGURE_WIDTH, ISOMETRIC_HOLD, JOINTS, MOVEMENTS, MOVEMENT_BY_ID, MUSCLES, MUSCLE_BY_ID,
  NERVES, NERVE_BY_ID, QUIZ_LENGTH, QUIZ_OPTION_COUNT, REGIONS, REGION_BY_ID, SEGMENT_LENGTH, SOURCE_IDS, STORAGE_KEY,
  allLinkedText, antagonistsOf, bandLine, bandsFor, buildQuestion, buildQuiz, contractionWork, isCorrect, movementsOfJoint,
  movementsWeakWithNerve, musclesOfNerve, parsePractice, poseAt, primeNerves, progressFor, quizPool, recordRound, regionRoles, roleOf,
  rolesFor, rootQuizMovements, rootText, rootsOfMuscles, scoreQuiz, seededRandom, singleNerveMovements, skeleton,
  type ContractionType, type JointId, type Point, type QuizKind,
} from '@/systems/muscular/lib/muscleAction';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED_JOINTS: JointId[] = ['shoulder', 'elbow', 'wrist', 'hip', 'knee', 'ankle', 'spine'];
const TYPES: ContractionType[] = ['concentric', 'isometric', 'eccentric'];
const dist = (a: Point, b: Point) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
const figure = (id: Parameters<typeof poseAt>[0], progress: number) => skeleton(MOVEMENT_BY_ID[id].motion.view, poseAt(id, progress));

describe('muscle action table', () => {
  it('covers the seven joints of the brief, each with at least one pair of movements', () => {
    expect(JOINTS.map((j) => j.id)).toEqual(REQUIRED_JOINTS);
    for (const j of REQUIRED_JOINTS) {
      const list = movementsOfJoint(j);
      expect(list.length, j).toBeGreaterThanOrEqual(2);
      expect(list.length % 2, j).toBe(0);
    }
  });

  it('has unique ids, and every id starts with its joint', () => {
    expect(new Set(MOVEMENTS.map((m) => m.id)).size).toBe(MOVEMENTS.length);
    expect(new Set(MUSCLES.map((m) => m.id)).size).toBe(MUSCLES.length);
    expect(new Set(NERVES.map((n) => n.id)).size).toBe(NERVES.length);
    expect(new Set(REGIONS.map((r) => r.id)).size).toBe(REGIONS.length);
    for (const m of MOVEMENTS) expect(m.id.split('.')[0], m.id).toBe(m.joint);
  });

  it('pairs every movement with an opposite at the same joint, and the pairing is mutual', () => {
    for (const m of MOVEMENTS) {
      const opp = MOVEMENT_BY_ID[m.opposite];
      expect(opp, m.id).toBeDefined();
      expect(opp.id, m.id).not.toBe(m.id);
      expect(opp.joint, m.id).toBe(m.joint);
      expect(opp.opposite, m.id).toBe(m.id);
    }
  });

  it('names only muscles in the table, and every muscle is used by some movement', () => {
    const used = new Set<string>();
    for (const m of MOVEMENTS) {
      expect(m.primeMovers.length, m.id).toBeGreaterThan(0);
      for (const id of m.primeMovers.concat(m.synergists.map((s) => s.muscle))) {
        expect(MUSCLE_BY_ID[id], `${m.id}: ${id}`).toBeDefined();
        used.add(id);
      }
      for (const s of m.synergists) expect(s.note.length, `${m.id}: ${s.muscle}`).toBeGreaterThan(15);
    }
    for (const mu of MUSCLES) expect(used.has(mu.id), mu.id).toBe(true);
  });

  it('gives every muscle a known nerve, a drawn region, a real page and well-formed root levels', () => {
    for (const mu of MUSCLES) {
      expect(NERVE_BY_ID[mu.nerve], mu.id).toBeDefined();
      expect(REGION_BY_ID[mu.region], mu.id).toBeDefined();
      expect(knownId(mu.pageId), `${mu.id}: ${mu.pageId}`).toBe(true);
      for (const r of mu.roots) expect(r, mu.id).toMatch(/^(C[1-8]|T([1-9]|1[0-2])|L[1-5]|S[1-5])$/);
      // a muscle without discrete levels must say why
      if (!mu.roots.length) expect((mu.rootNote ?? '').length, mu.id).toBeGreaterThan(10);
      expect(rootText(mu).length, mu.id).toBeGreaterThan(1);
      // the nerve belongs to the same part of the body as the muscle
      expect(NERVE_BY_ID[mu.nerve].area, mu.id).toBe(mu.area);
    }
    for (const n of NERVES) {
      expect(musclesOfNerve(n.id).length, n.id).toBeGreaterThan(0);
      for (const r of n.related) expect(NERVE_BY_ID[r], n.id).toBeDefined();
    }
  });

  it('keeps upper-limb roots cervical or T1, lower-limb roots lumbar or sacral and abdominal roots thoracic', () => {
    for (const mu of MUSCLES) {
      const ok = mu.area === 'upper' ? /^(C[3-8]|T1)$/ : mu.area === 'lower' ? /^(L[1-5]|S[1-3])$/ : /^(T([6-9]|1[0-2])|L1)$/;
      for (const r of mu.roots) expect(r, mu.id).toMatch(ok);
    }
  });
});

describe('roles', () => {
  it('derives antagonists as the prime movers of the opposite movement', () => {
    expect(antagonistsOf('elbow.flexion')).toEqual(['triceps-brachii']);
    expect(antagonistsOf('elbow.extension').sort()).toEqual(['biceps-brachii', 'brachialis']);
    expect(antagonistsOf('knee.extension')).toEqual(['hamstrings']);
    expect(antagonistsOf('ankle.dorsiflexion').sort()).toEqual(['gastrocnemius', 'soleus']);
    for (const m of MOVEMENTS) expect(antagonistsOf(m.id)).toEqual(MOVEMENT_BY_ID[m.opposite].primeMovers);
  });

  it('gives no muscle two roles in the same movement', () => {
    for (const m of MOVEMENTS) {
      const ids = rolesFor(m.id).map((e) => e.muscle.id);
      expect(new Set(ids).size, `${m.id}: ${ids.join(', ')}`).toBe(ids.length);
    }
  });

  it('lists prime movers, then antagonists, then synergists, each with its role', () => {
    const roles = rolesFor('shoulder.abduction');
    expect(roles.map((e) => e.role)).toEqual(['prime', 'prime', 'antagonist', 'antagonist', 'synergist', 'synergist', 'synergist']);
    expect(roleOf('shoulder.abduction', 'deltoid-middle')).toBe('prime');
    expect(roleOf('shoulder.abduction', 'latissimus-dorsi')).toBe('antagonist');
    expect(roleOf('shoulder.abduction', 'trapezius')).toBe('synergist');
    expect(roleOf('shoulder.abduction', 'soleus')).toBeNull();
    expect(roles.filter((e) => e.role === 'synergist').every((e) => e.how && e.note)).toBe(true);
  });

  it('matches the standard teaching for the classic nerve-and-movement pairs', () => {
    expect(primeNerves('elbow.flexion')).toEqual(['musculocutaneous']);
    expect(primeNerves('elbow.extension')).toEqual(['radial']);
    expect(primeNerves('wrist.extension')).toEqual(['radial']);
    expect(primeNerves('knee.extension')).toEqual(['femoral']);
    expect(primeNerves('hip.adduction')).toEqual(['obturator']);
    expect(primeNerves('hip.abduction')).toEqual(['superior-gluteal']);
    expect(primeNerves('ankle.dorsiflexion')).toEqual(['deep-fibular']);
    expect(primeNerves('ankle.plantarflexion')).toEqual(['tibial']);
    expect(primeNerves('ankle.eversion')).toEqual(['superficial-fibular']);
    expect(primeNerves('wrist.flexion').sort()).toEqual(['median', 'ulnar']);
    expect(rootsOfMuscles(MOVEMENT_BY_ID['knee.extension'].primeMovers)).toEqual(['L2', 'L3', 'L4']);
    expect(rootsOfMuscles(MOVEMENT_BY_ID['ankle.plantarflexion'].primeMovers)).toEqual(['S1', 'S2']);
    expect(rootsOfMuscles(MOVEMENT_BY_ID['elbow.flexion'].primeMovers)).toEqual(['C5', 'C6']);
  });

  it('orders merged root levels from the neck down, without repeats', () => {
    expect(rootsOfMuscles(['gluteus-maximus', 'tibialis-anterior', 'biceps-brachii', 'rectus-abdominis']))
      .toEqual(['C5', 'C6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L4', 'L5', 'S1', 'S2']);
    expect(rootsOfMuscles(['erector-spinae'])).toEqual([]);
  });

  it('finds the movements a nerve injury would weaken', () => {
    expect(movementsWeakWithNerve('radial').map((m) => m.id).sort()).toEqual(['elbow.extension', 'wrist.extension']);
    expect(movementsWeakWithNerve('femoral').map((m) => m.id)).toEqual(['knee.extension']);
    expect(movementsWeakWithNerve('axillary').map((m) => m.id)).toContain('shoulder.abduction');
    expect(movementsWeakWithNerve('deep-fibular').map((m) => m.id).sort()).toEqual(['ankle.dorsiflexion', 'ankle.inversion']);
  });
});

describe('contraction types', () => {
  it('offers the three types and a task for each on every movement', () => {
    expect(CONTRACTION_TYPES.map((c) => c.id)).toEqual(TYPES);
    for (const m of MOVEMENTS) for (const t of TYPES) expect(m.tasks[t].length, `${m.id} ${t}`).toBeGreaterThan(12);
  });

  it('keeps the same working muscles in all three types: the prime movers', () => {
    for (const m of MOVEMENTS) {
      for (const t of TYPES) {
        const w = contractionWork(m.id, t);
        expect(w.working, `${m.id} ${t}`).toEqual(m.primeMovers);
        expect(w.task, `${m.id} ${t}`).toBe(m.tasks[t]);
      }
    }
  });

  it('moves the joint with the muscle in concentric work, against it in eccentric work and not at all in isometric work', () => {
    const con = contractionWork('elbow.flexion', 'concentric');
    const iso = contractionWork('elbow.flexion', 'isometric');
    const ecc = contractionWork('elbow.flexion', 'eccentric');
    expect([con.jointMovement, con.lengthChange]).toEqual(['elbow.flexion', 'shortens']);
    expect([iso.jointMovement, iso.lengthChange]).toEqual([null, 'unchanged']);
    expect([ecc.jointMovement, ecc.lengthChange]).toEqual(['elbow.extension', 'lengthens']);
    expect(ecc.explanation).toContain('elbow extension');
    // lowering a load: the elbow extends, yet triceps is not the working muscle
    expect(ecc.working).not.toContain('triceps-brachii');
  });

  it('sweeps start to end for concentric, end to start for eccentric and holds for isometric', () => {
    expect(progressFor('concentric', 0)).toBe(0);
    expect(progressFor('concentric', 1)).toBe(1);
    expect(progressFor('eccentric', 0)).toBe(1);
    expect(progressFor('eccentric', 1)).toBe(0);
    expect(progressFor('concentric', 0.5)).toBeCloseTo(0.5, 6);
    for (const p of [0, 0.3, 1]) expect(progressFor('isometric', p)).toBe(ISOMETRIC_HOLD);
    let last = -1;
    for (let p = 0; p <= 1.0001; p += 0.05) { const v = progressFor('concentric', p); expect(v).toBeGreaterThanOrEqual(last); last = v; }
    expect(progressFor('concentric', 7)).toBe(1);
    expect(progressFor('concentric', -3)).toBe(0);
  });
});

describe('stick figure', () => {
  it('starts and ends each movement at its stated angles and clamps progress', () => {
    for (const m of MOVEMENTS) {
      expect(poseAt(m.id, 0)[m.motion.joint], m.id).toBe(m.motion.from);
      expect(poseAt(m.id, 1)[m.motion.joint], m.id).toBe(m.motion.to);
      expect(poseAt(m.id, 2), m.id).toEqual(poseAt(m.id, 1));
      expect(poseAt(m.id, -1), m.id).toEqual(poseAt(m.id, 0));
      expect(m.motion.from, m.id).not.toBe(m.motion.to);
      expect(m.motion.describe.toLowerCase().indexOf(`${m.motion.view} view`), m.id).toBe(0);
    }
  });

  it('keeps every joint inside the drawing throughout every movement', () => {
    for (const m of MOVEMENTS) {
      for (let p = 0; p <= 1.0001; p += 0.1) {
        const sk = figure(m.id, p);
        for (const key of Object.keys(sk) as (keyof typeof sk)[]) {
          expect(sk[key].x, `${m.id} ${key} x at ${p.toFixed(1)}`).toBeGreaterThanOrEqual(0);
          expect(sk[key].x, `${m.id} ${key} x at ${p.toFixed(1)}`).toBeLessThanOrEqual(FIGURE_WIDTH);
          expect(sk[key].y, `${m.id} ${key} y at ${p.toFixed(1)}`).toBeGreaterThanOrEqual(0);
          expect(sk[key].y, `${m.id} ${key} y at ${p.toFixed(1)}`).toBeLessThanOrEqual(FIGURE_HEIGHT);
        }
      }
    }
  });

  it('keeps segment lengths constant as the figure moves', () => {
    for (const m of MOVEMENTS) {
      for (const p of [0, 0.4, 1]) {
        const sk = figure(m.id, p);
        expect(dist(sk.shoulder, sk.elbow), m.id).toBeCloseTo(SEGMENT_LENGTH.upperArm, 1);
        expect(dist(sk.elbow, sk.wrist), m.id).toBeCloseTo(SEGMENT_LENGTH.forearm, 1);
        expect(dist(sk.hip, sk.knee), m.id).toBeCloseTo(SEGMENT_LENGTH.thigh, 1);
        expect(dist(sk.knee, sk.ankle), m.id).toBeCloseTo(SEGMENT_LENGTH.shank, 1);
        expect(dist(sk.hipCentre, sk.shoulderCentre), m.id).toBeCloseTo(SEGMENT_LENGTH.trunk, 1);
      }
    }
  });

  it('moves the limb the way the movement says', () => {
    // elbow flexion brings the wrist toward the shoulder; extension takes it away
    expect(dist(figure('elbow.flexion', 1).wrist, figure('elbow.flexion', 1).shoulder)).toBeLessThan(dist(figure('elbow.flexion', 0).wrist, figure('elbow.flexion', 0).shoulder));
    expect(dist(figure('elbow.extension', 1).wrist, figure('elbow.extension', 1).shoulder)).toBeGreaterThan(dist(figure('elbow.extension', 0).wrist, figure('elbow.extension', 0).shoulder));
    // shoulder flexion: the hand goes forward then up (smaller y is higher); extension: backward
    expect(figure('shoulder.flexion', 1).wrist.y).toBeLessThan(figure('shoulder.flexion', 0).wrist.y);
    expect(figure('shoulder.flexion', 0.5).wrist.x).toBeGreaterThan(figure('shoulder.flexion', 0).wrist.x);
    expect(figure('shoulder.extension', 1).wrist.x).toBeLessThan(figure('shoulder.extension', 0).wrist.x);
    // abduction: the hand moves away from the midline and up
    expect(figure('shoulder.abduction', 0.5).wrist.x).toBeGreaterThan(figure('shoulder.abduction', 0).wrist.x);
    expect(figure('shoulder.abduction', 1).wrist.y).toBeLessThan(figure('shoulder.abduction', 0).wrist.y);
    // lateral rotation in the arm-out position lifts the hand; medial rotation lowers it
    expect(figure('shoulder.lateral-rotation', 1).wrist.y).toBeLessThan(figure('shoulder.lateral-rotation', 0).wrist.y);
    expect(figure('shoulder.medial-rotation', 1).wrist.y).toBeGreaterThan(figure('shoulder.medial-rotation', 0).wrist.y);
    // hip flexion: knee forward; hip extension: knee backward; abduction: ankle outward
    expect(figure('hip.flexion', 1).knee.x).toBeGreaterThan(figure('hip.flexion', 0).knee.x);
    expect(figure('hip.extension', 1).knee.x).toBeLessThan(figure('hip.extension', 0).knee.x);
    expect(figure('hip.abduction', 1).ankle.x).toBeGreaterThan(figure('hip.abduction', 0).ankle.x);
    expect(figure('hip.adduction', 1).ankle.x).toBeLessThan(figure('hip.adduction', 0).ankle.x);
    // knee flexion: the ankle goes back and up
    expect(figure('knee.flexion', 1).ankle.x).toBeLessThan(figure('knee.flexion', 0).ankle.x);
    expect(figure('knee.flexion', 1).ankle.y).toBeLessThan(figure('knee.flexion', 0).ankle.y);
    // ankle: toes up in dorsiflexion, down in plantarflexion
    expect(figure('ankle.dorsiflexion', 1).toe.y).toBeLessThan(figure('ankle.dorsiflexion', 0).toe.y);
    expect(figure('ankle.plantarflexion', 1).toe.y).toBeGreaterThan(figure('ankle.plantarflexion', 0).toe.y);
    // inversion lifts the inner edge of the sole (heel = inner edge in the front view); eversion the outer edge
    expect(figure('ankle.inversion', 1).heel.y).toBeLessThan(figure('ankle.inversion', 0).heel.y);
    expect(figure('ankle.eversion', 1).toe.y).toBeLessThan(figure('ankle.eversion', 0).toe.y);
    // trunk flexion carries the head forward; extension backward
    expect(figure('spine.flexion', 1).head.x).toBeGreaterThan(figure('spine.flexion', 0).head.x);
    expect(figure('spine.extension', 1).head.x).toBeLessThan(figure('spine.extension', 0).head.x);
    // wrist flexion (palm up) lifts the hand; extension lowers it
    expect(figure('wrist.flexion', 1).hand.y).toBeLessThan(figure('wrist.flexion', 0).hand.y);
    expect(figure('wrist.extension', 1).hand.y).toBeGreaterThan(figure('wrist.extension', 0).hand.y);
  });

  it('draws at least one prime mover for every movement, and every band stays near the drawing', () => {
    for (const m of MOVEMENTS) {
      const bands = bandsFor(m.id);
      expect(bands.some((b) => b.role === 'prime'), m.id).toBe(true);
      // every prime mover's region is visible in the view the movement is shown in
      for (const id of m.primeMovers) expect(REGION_BY_ID[MUSCLE_BY_ID[id].region].views[m.motion.view], `${m.id}: ${id}`).toBeDefined();
      for (const p of [0, 1]) {
        const sk = figure(m.id, p);
        for (const b of bands) {
          const line = bandLine(sk, b.spec);
          expect(dist(line[0], line[1]), `${m.id}: ${b.region.id}`).toBeGreaterThan(4);
          for (const pt of line) {
            expect(pt.x, `${m.id}: ${b.region.id}`).toBeGreaterThanOrEqual(0);
            expect(pt.x, `${m.id}: ${b.region.id}`).toBeLessThanOrEqual(FIGURE_WIDTH);
            expect(pt.y, `${m.id}: ${b.region.id}`).toBeGreaterThanOrEqual(0);
            expect(pt.y, `${m.id}: ${b.region.id}`).toBeLessThanOrEqual(FIGURE_HEIGHT);
          }
        }
      }
    }
  });

  it('puts front-of-body bands in front of the segment and back-of-body bands behind it in the side view', () => {
    const sk = skeleton('side', poseAt('elbow.flexion', 0));
    const front = bandLine(sk, REGION_BY_ID['thigh-front'].views.side!);
    const back = bandLine(sk, REGION_BY_ID['thigh-back'].views.side!);
    expect(front[0].x).toBeGreaterThan(sk.hip.x);
    expect(back[0].x).toBeLessThan(sk.hip.x);
    const abdomen = bandLine(sk, REGION_BY_ID.abdomen.views.side!);
    const spine = bandLine(sk, REGION_BY_ID['back-lower'].views.side!);
    expect(abdomen[0].x).toBeGreaterThan(spine[0].x);
  });

  it('lets a prime mover win a shared region', () => {
    // biceps (prime) and coracobrachialis share the front of the arm with nothing else in elbow flexion
    expect(regionRoles('elbow.flexion')['arm-front']).toBe('prime');
    expect(regionRoles('elbow.flexion')['arm-back']).toBe('antagonist');
    expect(regionRoles('elbow.extension')['arm-back']).toBe('prime');
    // infraspinatus stabilises abduction but supraspinatus, in the same region, is a prime mover
    expect(regionRoles('shoulder.abduction').scapula).toBe('prime');
  });
});

describe('quiz', () => {
  it('is deterministic for a seed and differs between seeds', () => {
    expect(buildQuiz(42)).toEqual(buildQuiz(42));
    expect(buildQuiz(42).map((q) => q.id)).not.toEqual(buildQuiz(43).map((q) => q.id));
    const r = seededRandom(7);
    const values = [r(), r(), r(), r()];
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(new Set(values).size).toBe(4);
  });

  it('builds a round of the stated length with no movement asked twice', () => {
    for (const seed of [1, 2, 3, 99, 12345]) {
      const quiz = buildQuiz(seed);
      expect(quiz.length, String(seed)).toBe(QUIZ_LENGTH);
      expect(new Set(quiz.map((q) => q.movementId)).size, String(seed)).toBe(QUIZ_LENGTH);
    }
    expect(buildQuiz(5, 3).length).toBe(3);
  });

  it('gives every possible question four different options with exactly one right answer', () => {
    const rand = seededRandom(2024);
    for (const item of quizPool()) {
      for (let rep = 0; rep < 4; rep++) {
        const q = buildQuestion(item.kind, item.movementId, rand);
        expect(q.options.length, q.id).toBe(QUIZ_OPTION_COUNT);
        expect(new Set(q.options.map((o) => o.id)).size, q.id).toBe(QUIZ_OPTION_COUNT);
        expect(new Set(q.options.map((o) => o.label)).size, q.id).toBe(QUIZ_OPTION_COUNT);
        expect(q.options.filter((o) => isCorrect(q, o.id)).length, q.id).toBe(1);
        expect(q.prompt.length, q.id).toBeGreaterThan(30);
        expect(q.explanation.length, q.id).toBeGreaterThan(40);
      }
    }
  });

  it('never offers a wrong answer that could be argued to be right', () => {
    const rand = seededRandom(77);
    for (const item of quizPool()) {
      const m = MOVEMENT_BY_ID[item.movementId];
      const involved = m.primeMovers.concat(m.synergists.map((s) => s.muscle));
      for (let rep = 0; rep < 6; rep++) {
        const q = buildQuestion(item.kind, item.movementId, rand);
        const wrong = q.options.filter((o) => o.id !== q.answerId);
        if (q.kind === 'muscle') {
          expect(m.primeMovers, q.id).toContain(q.answerId);
          for (const o of wrong) expect(involved, `${q.id}: ${o.id}`).not.toContain(o.id);
        } else if (q.kind === 'nerve') {
          const answer = NERVE_BY_ID[q.answerId as keyof typeof NERVE_BY_ID];
          expect(primeNerves(m.id), q.id).toEqual([answer.id]);
          const involvedNerves = involved.map((id) => MUSCLE_BY_ID[id].nerve as string);
          for (const o of wrong) {
            expect(involvedNerves, `${q.id}: ${o.id}`).not.toContain(o.id);
            // never a parent nerve or a branch of the answer (sciatic against tibial, for example)
            expect(answer.related as string[], `${q.id}: ${o.id}`).not.toContain(o.id);
            expect(NERVE_BY_ID[o.id as keyof typeof NERVE_BY_ID].related as string[], `${q.id}: ${o.id}`).not.toContain(answer.id);
          }
        } else {
          const roots = rootsOfMuscles(m.primeMovers);
          expect(q.answerId, q.id).toBe(roots.join(', '));
          for (const o of wrong) for (const r of o.label.split(', ')) expect(roots, `${q.id}: ${o.label}`).not.toContain(r);
        }
      }
    }
  });

  it('asks a nerve question only where one nerve supplies all the prime movers, and a root question only where levels exist', () => {
    const single = singleNerveMovements().map((m) => m.id);
    expect(single).toContain('knee.extension');
    expect(single).not.toContain('wrist.flexion');
    expect(single).not.toContain('ankle.inversion');
    expect(rootQuizMovements().map((m) => m.id)).not.toContain('spine.extension');
    expect(() => buildQuestion('nerve', 'wrist.flexion', seededRandom(1))).toThrow();
    expect(() => buildQuestion('root', 'spine.extension', seededRandom(1))).toThrow();
    const kinds = new Set<QuizKind>(quizPool().map((p) => p.kind));
    expect(kinds.size).toBe(3);
    // the answer to "tibial" is never challenged by "sciatic"
    const rand = seededRandom(3);
    for (let i = 0; i < 30; i++) expect(buildQuestion('nerve', 'ankle.plantarflexion', rand).options.map((o) => o.id)).not.toContain('sciatic');
  });

  it('scores a round and keeps the practice state small and safe', () => {
    const quiz = buildQuiz(11);
    const allRight = quiz.map((q) => q.answerId);
    expect(scoreQuiz(quiz, allRight)).toEqual({ correct: QUIZ_LENGTH, answered: QUIZ_LENGTH, total: QUIZ_LENGTH });
    const some: (string | undefined)[] = quiz.map((q, i) => (i === 0 ? q.answerId : i === 1 ? q.options.filter((o) => o.id !== q.answerId)[0].id : undefined));
    expect(scoreQuiz(quiz, some)).toEqual({ correct: 1, answered: 2, total: QUIZ_LENGTH });
    expect(STORAGE_KEY).toBe('cardiosim.muscular.muscleAction');
    expect(parsePractice(null)).toEqual({ rounds: 0, best: 0 });
    expect(parsePractice('not json')).toEqual({ rounds: 0, best: 0 });
    expect(parsePractice('{"rounds":"x","best":999}')).toEqual({ rounds: 0, best: QUIZ_LENGTH });
    expect(parsePractice(JSON.stringify(recordRound(recordRound({ rounds: 0, best: 0 }, 5), 3)))).toEqual({ rounds: 2, best: 5 });
  });
});

describe('text and links', () => {
  it('links only to pages that exist, with well-formed markup', () => {
    const texts = allLinkedText();
    expect(texts.length).toBe(MOVEMENTS.length);
    for (const t of texts) {
      expect(markupErrors(t), t).toEqual([]);
      for (const ref of refsIn(t)) expect(knownId(ref.targetId), ref.targetId).toBe(true);
    }
    const rand = seededRandom(5);
    for (const item of quizPool()) expect(markupErrors(buildQuestion(item.kind, item.movementId, rand).explanation)).toEqual([]);
  });

  it('cites only sources in the register, carries the teaching-model banner and gives no doses', () => {
    for (const s of SOURCE_IDS) expect(SOURCE_BY_ID[s], s).toBeDefined();
    expect(BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    const everything = allLinkedText()
      .concat(MOVEMENTS.map((m) => [m.plain, m.motion.describe, m.tasks.concentric, m.tasks.isometric, m.tasks.eccentric].concat(m.synergists.map((s) => s.note)).join(' ')))
      .concat(NERVES.map((n) => n.note)).join(' ');
    expect(everything).not.toMatch(/\b\d+(\.\d+)?\s?(mg|mcg|g|mL|units)\b/);
  });
});

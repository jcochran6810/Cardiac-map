/**
 * Scoring of case runs, the choice of the next quiz questions and the shuffling of options. Pure and deterministic:
 * the same inputs (and seed) always give the same result.
 */
import type { PlatformRole } from '@/platform/registry/types';
import { isDue, type SystemProgress } from './progress';
import type { CaseOption, CaseStage, ModuleCase, Question } from './types';

// ─── Seeded random numbers ─────────────────────────────────────────────────

export type Seed = number | string;

/** A 32-bit hash of any seed (FNV-1a over its text) */
export function hashSeed(seed: Seed): number {
  const text = String(seed);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A small seeded generator (mulberry32): numbers in [0, 1) */
export function seededRandom(seed: Seed): () => number {
  let a = hashSeed(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Option shuffling ──────────────────────────────────────────────────────

/** "All of the above" and the like only make sense at the end: they keep their place there */
const PINNED = /\b(all|none|both|neither|any|either) of (the above|these|them)\b|\ball the above\b/i;

export interface ShuffledQuestion {
  /** the options in the order to show */
  options: string[];
  /** where the correct option now is */
  answer: number;
  /** order[shown index] = index in the question's own options */
  order: number[];
}

/**
 * The options of a question in a seeded order, with the answer index moved along. Deterministic for a seed and a
 * question id, so a re-render never reshuffles; a new seed (a new session) moves the correct option.
 */
export function shuffleOptions(question: Pick<Question, 'id' | 'options' | 'answer'>, seed: Seed): ShuffledQuestion {
  const free: number[] = [];
  const pinned: number[] = [];
  question.options.forEach((text, i) => (PINNED.test(text) ? pinned : free).push(i));
  const rand = seededRandom(`${seed}|${question.id}`);
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const t = free[i];
    free[i] = free[j];
    free[j] = t;
  }
  const order = free.concat(pinned);
  return { options: order.map((i) => question.options[i]), answer: order.indexOf(question.answer), order };
}

// ─── Adaptive question selection ───────────────────────────────────────────

/** Does a question (or anything with optional roles) suit this role? No role given, or none listed: yes. */
export const suitsRole = (item: { roles?: PlatformRole[] }, role: PlatformRole | undefined | null): boolean =>
  !role || !item.roles || item.roles.length === 0 || item.roles.indexOf(role) !== -1;

export interface NextQuestionOptions {
  /** only questions that suit this role (those without roles suit everyone); omit for all */
  role?: PlatformRole | null;
  /** only this topic; omit for all */
  topic?: string | null;
  count: number;
  now: number;
  seed: Seed;
  /** ids already asked in this session: never returned again */
  exclude?: string[];
}

/**
 * The next questions to ask. Order of preference: (1) questions due for review, (2) questions never seen,
 * (3) the rest. Inside each group the draw is random but weighted towards weak topics (a topic answered 0 % right
 * weighs three times one answered 100 % right; an untried topic sits in between), and fixed by the seed.
 * Never repeats a question, never returns one in `exclude`, and returns fewer than `count` when fewer are available.
 */
export function nextQuestions(bank: Question[], progress: SystemProgress | null | undefined, options: NextQuestionOptions): Question[] {
  const count = Math.max(0, Math.floor(options.count) || 0);
  const records = progress ? progress.questions : {};
  const answered = progress ? progress.answered : 0;
  const taken: Record<string, true> = {};
  (options.exclude ?? []).forEach((id) => { taken[`q:${id}`] = true; });

  // accuracy per topic, over the whole bank (not only the filtered part)
  const topics: Record<string, { seen: number; correct: number }> = {};
  bank.forEach((q) => {
    const key = `t:${q.topic}`;
    const t = topics[key] ?? (topics[key] = { seen: 0, correct: 0 });
    const r = records[q.id];
    if (r) {
      t.seen += r.seen;
      t.correct += r.correct;
    }
  });
  const weight = (q: Question): number => {
    const t = topics[`t:${q.topic}`];
    return t.seen > 0 ? 1 + 2 * (1 - t.correct / t.seen) : 2;
  };

  const rand = seededRandom(options.seed);
  const groups: { q: Question; key: number }[][] = [[], [], []];
  bank.forEach((q) => {
    if (taken[`q:${q.id}`]) return;
    taken[`q:${q.id}`] = true; // a bank that lists an id twice still asks it once
    if (!suitsRole(q, options.role)) return;
    if (options.topic && q.topic !== options.topic) return;
    const r = records[q.id];
    const group = r && r.seen > 0 ? (isDue(r, options.now, answered) ? 0 : 2) : 1;
    // weighted sampling without replacement: the largest u^(1/w) are drawn first
    groups[group].push({ q, key: Math.pow(rand(), 1 / weight(q)) });
  });
  const out: Question[] = [];
  groups.forEach((group) => {
    group.sort((a, b) => b.key - a.key);
    group.forEach((x) => { if (out.length < count) out.push(x.q); });
  });
  return out;
}

// ─── Case scoring ──────────────────────────────────────────────────────────

export type CaseQuality = CaseOption['quality'];

/** Points per decision: best = full, acceptable = partial, poor = little, harmful = none */
export const QUALITY_POINTS: Record<CaseQuality, number> = { best: 100, acceptable: 60, poor: 20, harmful: 0 };

export const QUALITY_LABEL: Record<CaseQuality, string> = {
  best: 'Best choice',
  acceptable: 'Acceptable',
  poor: 'Poor choice',
  harmful: 'Harmful',
};

export const SCOPE_NOTE = "Outside your role's usual scope: call for it instead.";

/** May this role do this within typical scope? (No scope listed: every role may.) */
export const inScope = (option: Pick<CaseOption, 'scope'>, role: PlatformRole): boolean =>
  !option.scope || option.scope.indexOf(role) !== -1;

export interface DecisionScore {
  stageId: string;
  /** position of the stage in the case (0-based) */
  stage: number;
  /** index of the chosen option in the stage's options */
  choice: number;
  text: string;
  /** what the option is in itself */
  quality: CaseQuality;
  /** the role may not usually do this: it counts as poor (or as harmful, if it is) and carries `note` */
  outOfScope: boolean;
  /** what it was scored as */
  counted: CaseQuality;
  points: number;
  note?: string;
  /** index of the stage's best option */
  best: number;
}

/** One decision. Null when `choice` is not one of the stage's options. */
export function scoreDecision(stage: CaseStage, stageIndex: number, choice: number, role: PlatformRole): DecisionScore | null {
  const option = stage.options[choice];
  if (!option || Math.floor(choice) !== choice) return null;
  const outOfScope = !inScope(option, role);
  const counted: CaseQuality = outOfScope && option.quality !== 'harmful' ? 'poor' : option.quality;
  let best = 0;
  stage.options.forEach((o, i) => { if (o.quality === 'best') best = i; });
  const decision: DecisionScore = {
    stageId: stage.id, stage: stageIndex, choice, text: option.text, quality: option.quality, outOfScope, counted,
    points: QUALITY_POINTS[counted], best,
  };
  if (outOfScope) decision.note = SCOPE_NOTE;
  return decision;
}

export interface CaseRunScore {
  /** 0–100: the mean of the decisions' points over all stages of the case (a stage not answered scores nothing) */
  score: number;
  /** the decisions made, in the order of the stages */
  decisions: DecisionScore[];
  /** the same decisions in the order the debrief lists them: harmful first, then poor, acceptable, best */
  debrief: DecisionScore[];
  counts: Record<CaseQuality, number> & { outOfScope: number };
  /** every stage was answered */
  complete: boolean;
}

const DEBRIEF_RANK: Record<CaseQuality, number> = { harmful: 0, poor: 1, acceptable: 2, best: 3 };

/** Score a run: `choices[i]` is the option chosen at stage i (missing or invalid: not answered) */
export function scoreCaseRun(c: Pick<ModuleCase, 'stages'>, choices: (number | null | undefined)[], role: PlatformRole): CaseRunScore {
  const decisions: DecisionScore[] = [];
  c.stages.forEach((stage, i) => {
    const choice = choices[i];
    const d = typeof choice === 'number' ? scoreDecision(stage, i, choice, role) : null;
    if (d) decisions.push(d);
  });
  const counts = { best: 0, acceptable: 0, poor: 0, harmful: 0, outOfScope: 0 };
  let points = 0;
  decisions.forEach((d) => {
    counts[d.counted] += 1;
    if (d.outOfScope) counts.outOfScope += 1;
    points += d.points;
  });
  const score = c.stages.length ? Math.min(100, Math.max(0, Math.round(points / c.stages.length))) : 0;
  const debrief = decisions.slice().sort((a, b) => (DEBRIEF_RANK[a.counted] - DEBRIEF_RANK[b.counted]) || (a.stage - b.stage));
  return { score, decisions, debrief, counts, complete: decisions.length === c.stages.length };
}

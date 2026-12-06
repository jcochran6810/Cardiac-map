import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import type { ModuleCase, ModuleCourse, Question } from './types';

export interface LearningContext { knows: (id: string) => boolean; source: (id: string) => boolean }

const texts = (lines: string[], where: string, ctx: LearningContext, out: string[]) => {
  lines.forEach((t) => {
    markupErrors(t).forEach((e) => out.push(`${where}: ${e}`));
    refsIn(t).forEach((r) => { if (!ctx.knows(r.targetId)) out.push(`${where}: link to unknown id ${r.targetId}`); });
  });
};

export function validateQuestion(q: Question, ctx: LearningContext): string[] {
  const out: string[] = [];
  const w = `question ${q.id}`;
  if (q.options.length < 3 || q.options.length > 5) out.push(`${w}: needs 3–5 options`);
  if (!(q.answer >= 0 && q.answer < q.options.length)) out.push(`${w}: answer index out of range`);
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== q.options.length) out.push(`${w}: duplicate options`);
  if (q.stem.length < 20) out.push(`${w}: stem too short`);
  if (q.explanation.length < 40) out.push(`${w}: explanation too short`);
  q.refs.forEach((r) => { if (!ctx.knows(r)) out.push(`${w}: unknown ref ${r}`); });
  q.sources.forEach((s) => { if (!ctx.source(s)) out.push(`${w}: unknown source ${s}`); });
  texts([q.stem, q.explanation, ...q.options], w, ctx, out);
  return out;
}

export function validateCourse(c: ModuleCourse, ctx: LearningContext): string[] {
  const out: string[] = [];
  const w = `course ${c.id}`;
  if (!c.id.startsWith(`${c.system}.course.`)) out.push(`${w}: id must start with '${c.system}.course.'`);
  if (c.lessons.length < 4 || c.lessons.length > 8) out.push(`${w}: needs 4–8 lessons`);
  if (c.review !== 'draft' && c.review !== 'technical-review') out.push(`${w}: review state needs a recorded human review`);
  c.sources.forEach((s) => { if (!ctx.source(s)) out.push(`${w}: unknown source ${s}`); });
  const ids: Record<string, true> = {};
  c.lessons.forEach((l) => {
    const lw = `lesson ${l.id}`;
    if (!l.id.startsWith(`${c.id}.`)) out.push(`${lw}: id must start with the course id`);
    if (ids[l.id]) out.push(`${lw}: duplicate id`);
    ids[l.id] = true;
    if (l.objectives.length < 2) out.push(`${lw}: needs at least 2 objectives`);
    if (l.sections.length < 3) out.push(`${lw}: needs at least 3 sections`);
    if (l.checks.length < 2) out.push(`${lw}: needs at least 2 check questions`);
    if (l.activity && !ctx.knows(l.activity.id)) out.push(`${lw}: unknown activity id ${l.activity.id}`);
    l.sections.forEach((s) => texts(s.body, lw, ctx, out));
    texts([...l.objectives, ...l.summary], lw, ctx, out);
    l.checks.forEach((q) => out.push(...validateQuestion(q, ctx)));
  });
  return out;
}

export function validateCase(c: ModuleCase, ctx: LearningContext): string[] {
  const out: string[] = [];
  const w = `case ${c.id}`;
  if (!c.id.startsWith(`${c.system}.case.`)) out.push(`${w}: id must start with '${c.system}.case.'`);
  if (c.stages.length < 4 || c.stages.length > 7) out.push(`${w}: needs 4–7 stages`);
  if (c.review !== 'draft' && c.review !== 'technical-review') out.push(`${w}: review state needs a recorded human review`);
  if (!c.roles.length) out.push(`${w}: needs at least one role`);
  c.refs.forEach((r) => { if (!ctx.knows(r)) out.push(`${w}: unknown ref ${r}`); });
  c.sources.forEach((s) => { if (!ctx.source(s)) out.push(`${w}: unknown source ${s}`); });
  texts([...c.patient, ...c.debrief.points, ...c.debrief.pitfalls, c.debrief.diagnosis], w, ctx, out);
  c.stages.forEach((s) => {
    const sw = `${w} stage ${s.id}`;
    if (s.options.length < 3 || s.options.length > 5) out.push(`${sw}: needs 3–5 options`);
    if (s.options.filter((o) => o.quality === 'best').length !== 1) out.push(`${sw}: needs exactly one best option`);
    (s.results ?? []).forEach((r) => { if (r.id && !ctx.knows(r.id)) out.push(`${sw}: unknown result id ${r.id}`); });
    texts([...s.situation, s.question, s.after, ...s.options.flatMap((o) => [o.text, o.feedback])], sw, ctx, out);
  });
  return out;
}

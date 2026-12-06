import { SYSTEM_IDS } from '@/platform/registry/types';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import type { LabPanelDefinition, LabTestDefinition } from './types';

export interface LabContext { knows: (id: string) => boolean; source: (id: string) => boolean }

/** Every problem with a lab test definition, as sentences (empty = valid) */
export function validateLabTest(t: LabTestDefinition, ctx: LabContext): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(`${t.id}: ${m}`);
  if (!t.id.startsWith('lab.')) bad('id must start with "lab."');
  if ((t.summary ?? '').length < 40 || t.summary.length > 320 || t.summary.includes('[[')) bad('summary must be 40–320 plain characters');
  if (!t.systemIds?.includes('hematology-labs')) bad('systemIds must include hematology-labs (the canonical home)');
  for (const s of t.systemIds ?? []) if (!(SYSTEM_IDS as readonly string[]).includes(s)) bad(`unknown system "${s}"`);
  if (!t.specimens?.length) bad('no specimen');
  if (!t.sourceIds?.length) bad('no sources');
  for (const s of t.sourceIds ?? []) if (!ctx.source(s)) bad(`unknown source "${s}"`);
  if (t.review !== 'draft' && t.review !== 'technical-review') bad('review can only be draft or technical-review until a qualified reviewer is recorded');
  for (const k of ['indications', 'preanalytical', 'interferences', 'limitations', 'context', 'trends'] as const) if (!t[k]?.length) bad(`"${k}" is empty`);
  if (t.resultType === 'quantitative') {
    if (!t.units?.length) bad('a quantitative test needs units');
    if (!t.intervals?.length) bad('a quantitative test needs at least one illustrative reference interval');
    if (!t.high?.length && !t.low?.length) bad('say how a high or a low result arises');
    if (!t.conversion && !t.noConversionReason) bad('give a verified conversion, or say why none is offered');
    if (t.conversion) {
      if (!(t.conversion.factor > 0) || !Number.isFinite(t.conversion.factor)) bad('conversion factor must be a positive number');
      const units = (t.units ?? []).map((u) => u.unit);
      if (!units.includes(t.conversion.conventional) || !units.includes(t.conversion.si)) bad('conversion units must both be listed in units');
    }
  } else if (!t.abnormal?.length && !t.high?.length) bad('say what an abnormal result can mean');
  for (const i of t.intervals ?? []) {
    if (i.low === undefined && i.high === undefined) bad(`interval "${i.context}" has no bound`);
    if (i.low !== undefined && i.high !== undefined && !(i.low < i.high)) bad(`interval "${i.context}": low must be below high`);
    if (!(t.units ?? []).some((u) => u.unit === i.unit)) bad(`interval "${i.context}": unit "${i.unit}" is not one of the test's units`);
    if (!i.sourceIds?.length) bad(`interval "${i.context}" has no source`);
    for (const s of i.sourceIds ?? []) if (!ctx.source(s)) bad(`interval: unknown source "${s}"`);
  }
  for (const l of t.limits ?? []) for (const s of l.sourceIds ?? []) if (!ctx.source(s)) bad(`limit: unknown source "${s}"`);
  const texts = [...(t.indications ?? []), ...(t.preanalytical ?? []), ...(t.high ?? []), ...(t.low ?? []), ...(t.abnormal ?? []), ...(t.interferences ?? []), ...(t.limitations ?? []), ...(t.context ?? []), ...(t.trends ?? [])];
  for (const text of texts) {
    for (const e of markupErrors(text)) bad(e);
    for (const r of refsIn(text)) {
      if (r.targetId === t.id) bad('links to itself');
      else if (!ctx.knows(r.targetId)) bad(`link to unknown id "${r.targetId}"`);
    }
  }
  for (const r of t.related ?? []) if (r === t.id || !ctx.knows(r)) bad(`related id "${r}" is unknown or the test itself`);
  if (!t.related?.length) bad('no related ids');
  return out;
}

export function validatePanel(p: LabPanelDefinition, ctx: LabContext, hasTest: (id: string) => boolean): string[] {
  const out: string[] = [];
  if (!p.id.startsWith('panel.')) out.push(`${p.id}: id must start with "panel."`);
  if (!p.tests?.length) out.push(`${p.id}: no tests`);
  for (const t of p.tests ?? []) if (!hasTest(t)) out.push(`${p.id}: unknown test "${t}"`);
  for (const s of p.sourceIds ?? []) if (!ctx.source(s)) out.push(`${p.id}: unknown source "${s}"`);
  if (!p.sourceIds?.length) out.push(`${p.id}: no sources`);
  return out;
}

'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  ANGULATION_INFO, ANGULATION_STEP_DEG, BONES, DEFAULT_PARAMS, DISPLACEMENTS, DISPLACEMENT_INFO, FIELD_LABEL, FRACTURE_CASES, FRACTURE_SOURCES,
  HANDOVER_ADDS, MAX_ANGULATION_DEG, MODEL_LIMITS, PATTERNS, PATTERNS_BY_SITE, PATTERN_INFO, RELATED_PAGES, SCHEMATIC_NOTE, SHORTENING_INFO,
  SITES, SITE_INFO, SKINS, SKIN_INFO, TEACHING_BANNER,
  caseHandover, caseTruth, drawFracture, geometryDescription, handoverSentence, normalizeFracture, scoreDescription, trueDescription,
  type Bone, type BoneEnd, type DescriptionAnswer, type DescriptionField, type Displacement, type FieldResult, type FracturePattern,
  type FractureParams, type FractureSite, type Skin,
} from '../lib/fractureDescription';

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const BONE_FILL = '#e2e8f0';
const BONE_STROKE = '#334155';

/** The square window of a thumbnail, centred on the level of the break (drawing units; the shaft is 26 wide) */
const CLOSE_UP = { x: 36, size: 128 };

/** The schematic drawing. Its text alternative describes the shapes without naming the answer. */
function FractureSvg({ params, small = false }: { params: FractureParams; small?: boolean }) {
  const drawing = useMemo(() => drawFracture(params), [params]);
  // a thumbnail shows a close-up of the break: the whole bone at thumbnail size makes the break line too thin to see
  const v = small ? { x: CLOSE_UP.x, y: drawing.level - CLOSE_UP.size / 2, width: CLOSE_UP.size, height: CLOSE_UP.size } : drawing.viewBox;
  return (
    <svg
      viewBox={`${v.x} ${v.y} ${v.width} ${v.height}`} role="img"
      aria-label={`Schematic drawing, not a radiograph. ${geometryDescription(params)}`}
      className={small ? 'mx-auto h-24 w-auto' : 'mx-auto h-auto max-h-[420px] w-full max-w-[230px]'}
    >
      {drawing.fragments.map((f) => (
        <path key={f.id} d={f.d} fill={BONE_FILL} fillOpacity={0.82} stroke={BONE_STROKE} strokeWidth={small ? 1.8 : 1.3} strokeLinejoin="round" />
      ))}
      {!small && (
        <g fontSize={10} fill="#94a3b8" aria-hidden>
          <text x={4} y={14}>proximal (nearer the trunk)</text>
          <text x={4} y={334}>distal</text>
        </g>
      )}
    </svg>
  );
}

interface Option<T> { value: T; label: string; disabled?: boolean; hint?: string }

/** A labelled set of choices; after checking, the right answer and a wrong pick are marked in words as well as color */
function ChoiceGroup<T extends string>({ label, options, value, onChange, result, locked = false }: {
  label: string; options: Option<T>[]; value: T | undefined; onChange: (v: T) => void; result?: FieldResult; locked?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <p id={id} className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby={id}>
        {options.map((o) => {
          const picked = value === o.value;
          const right = !!result && result.correctLabel === o.label;
          const wrong = !!result && picked && !right;
          return (
            <Button
              key={o.value} variant="outline" active={picked} aria-pressed={picked} disabled={o.disabled || (locked && !picked && !right)}
              title={o.hint} onClick={() => { if (!locked) onChange(o.value); }}
              className={right ? '!border-emerald-400' : wrong ? '!border-rose-400' : ''}
            >
              {o.label}
              {right && <span className="ml-1 text-emerald-300"> ✓<span className="sr-only"> correct answer</span></span>}
              {wrong && <span className="ml-1 text-rose-300"> ✗<span className="sr-only"> your answer, not correct</span></span>}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

const SITE_OPTIONS: Option<FractureSite>[] = SITES.map((s) => ({ value: s, label: SITE_INFO[s].label }));
const PATTERN_OPTIONS: Option<FracturePattern>[] = PATTERNS.map((p) => ({ value: p, label: PATTERN_INFO[p].label }));
const DISPLACEMENT_OPTIONS: Option<Displacement>[] = DISPLACEMENTS.map((d) => ({ value: d, label: DISPLACEMENT_INFO[d].label }));
const YES_NO = (info: typeof ANGULATION_INFO): Option<'yes' | 'no'>[] => [{ value: 'no', label: info.no.label }, { value: 'yes', label: info.yes.label }];
const ANGULATION_OPTIONS = YES_NO(ANGULATION_INFO);
const SHORTENING_OPTIONS = YES_NO(SHORTENING_INFO);
const SKIN_OPTIONS: Option<Skin>[] = SKINS.map((s) => ({ value: s, label: SKIN_INFO[s].label }));
const flag = (b: boolean | undefined): 'yes' | 'no' | undefined => (b === undefined ? undefined : b ? 'yes' : 'no');

function Practice() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, DescriptionAnswer>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const c = FRACTURE_CASES[index];
  const answer = answers[c.id] ?? {};
  const isChecked = !!checked[c.id];
  const truth = useMemo(() => caseTruth(c), [c]);
  const score = scoreDescription(answer, truth);
  const result = (field: DescriptionField) => (isChecked ? score.fields.filter((f) => f.field === field)[0] : undefined);
  const set = (patch: DescriptionAnswer) => setAnswers((a) => ({ ...a, [c.id]: { ...(a[c.id] ?? {}), ...patch } }));
  const done = FRACTURE_CASES.filter((x) => checked[x.id]);
  const points = done.reduce((n, x) => n + scoreDescription(answers[x.id] ?? {}, caseTruth(x)).correct, 0);
  const retry = () => {
    setChecked((k) => ({ ...k, [c.id]: false }));
    setAnswers((a) => ({ ...a, [c.id]: {} }));
  };

  return (
    <section className={PANEL} aria-label="Practice: describe the fracture">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Case {index + 1} of {FRACTURE_CASES.length}</h2>
        <p className="text-xs text-slate-400" aria-live="polite">
          {done.length === 0 ? 'No cases checked yet.' : `Checked ${done.length} of ${FRACTURE_CASES.length} cases: ${points} of ${done.length * score.total} elements right.`}
        </p>
      </div>
      <dl className="mt-2 space-y-1 text-sm text-slate-200">
        <div><dt className="inline font-semibold text-slate-100">Story: </dt><dd className="inline">{c.story} (Synthetic case.)</dd></div>
        <div><dt className="inline font-semibold text-slate-100">Bone: </dt><dd className="inline">{c.bone}, drawn as a generic long bone.</dd></div>
        <div><dt className="inline font-semibold text-slate-100">Skin over the injury: </dt><dd className="inline">{c.wound}</dd></div>
      </dl>

      <div className="mt-3 grid gap-3 sm:grid-cols-[230px_minmax(0,1fr)]">
        <div className="rounded-lg border border-slate-700 bg-slate-950/60 p-2">
          <FractureSvg params={c.params} />
          <details className="mt-1 text-xs text-slate-400">
            <summary className="cursor-pointer text-slate-300">Describe the drawing in words</summary>
            <p className="mt-1 leading-relaxed">{geometryDescription(c.params)}</p>
          </details>
        </div>
        <div className="space-y-3">
          <ChoiceGroup label="Site" options={SITE_OPTIONS} value={answer.site} onChange={(site) => set({ site })} result={result('site')} locked={isChecked} />
          <ChoiceGroup label="Pattern" options={PATTERN_OPTIONS} value={answer.pattern} onChange={(pattern) => set({ pattern })} result={result('pattern')} locked={isChecked} />
          <ChoiceGroup label="Displacement" options={DISPLACEMENT_OPTIONS} value={answer.displacement} onChange={(displacement) => set({ displacement })} result={result('displacement')} locked={isChecked} />
          <ChoiceGroup label="Angulation" options={ANGULATION_OPTIONS} value={flag(answer.angulated)} onChange={(v) => set({ angulated: v === 'yes' })} result={result('angulated')} locked={isChecked} />
          <ChoiceGroup label="Shortening" options={SHORTENING_OPTIONS} value={flag(answer.shortened)} onChange={(v) => set({ shortened: v === 'yes' })} result={result('shortened')} locked={isChecked} />
          <ChoiceGroup label="Skin (from the description above)" options={SKIN_OPTIONS} value={answer.skin} onChange={(skin) => set({ skin })} result={result('skin')} locked={isChecked} />
          {!isChecked && (
            <div className="flex flex-wrap items-center gap-2">
              <Button disabled={!score.complete} onClick={() => setChecked((k) => ({ ...k, [c.id]: true }))}>Check my description</Button>
              {!score.complete && <span className="text-xs text-slate-400">Choose one answer in each of the six groups first.</span>}
            </div>
          )}
        </div>
      </div>

      <div aria-live="polite">
        {isChecked && (
          <div className="mt-3 space-y-3 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{score.correct} of {score.total} elements right.</p>
            <ul className="space-y-1.5">
              {score.fields.map((f) => (
                <li key={f.field} className="leading-relaxed text-slate-300">
                  <span className={f.correct ? 'font-semibold text-emerald-300' : 'font-semibold text-rose-300'}>
                    {f.correct ? '✓' : '✗'} {FIELD_LABEL[f.field]}: {f.correctLabel}
                  </span>
                  {!f.correct && <span className="text-slate-400"> (you chose {f.chosenLabel ?? 'nothing'})</span>}
                  {'. '}
                  <LinkedText text={f.explanation} graph={graph} />
                </li>
              ))}
            </ul>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Model one-sentence handover</p>
              <p className="mt-0.5 text-slate-100">“{caseHandover(c)}”</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400"><LinkedText text={HANDOVER_ADDS} graph={graph} /></p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">What the pattern suggests</p>
              <p className="mt-0.5 leading-relaxed text-slate-300"><LinkedText text={PATTERN_INFO[truth.pattern].mechanism} graph={graph} /></p>
            </div>
            <p className="leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">Teaching point: </span><LinkedText text={c.teaching} graph={graph} /></p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === FRACTURE_CASES.length - 1} onClick={() => setIndex((i) => Math.min(FRACTURE_CASES.length - 1, i + 1))}>Next case</Button>
        {isChecked && <Button variant="outline" onClick={retry}>Try this case again</Button>}
        {done.length > 0 && <Button variant="outline" onClick={() => { setAnswers({}); setChecked({}); setIndex(0); }}>Start again</Button>}
      </div>
    </section>
  );
}

function Explore() {
  const graph = useGraph();
  const ids = useId();
  const [params, setParams] = useState<FractureParams>(DEFAULT_PARAMS);
  const [notes, setNotes] = useState<string[]>([]);
  const [bone, setBone] = useState<Bone>('tibia');
  const [skin, setSkin] = useState<Skin>('closed');
  const change = (patch: Partial<FractureParams>) => {
    const next = normalizeFracture({ ...params, ...patch });
    setParams(next.params);
    setNotes(next.notes);
  };
  const description = trueDescription(params, skin);
  const allowed = PATTERNS_BY_SITE[params.site];
  const patternOptions = PATTERN_OPTIONS.map((o) => ({
    ...o, disabled: allowed.indexOf(o.value) < 0,
    hint: allowed.indexOf(o.value) < 0 ? 'This drawing cannot show that pattern at this site' : undefined,
  }));
  const info = PATTERN_INFO[params.pattern];

  return (
    <section className={PANEL} aria-label="Explore: change the fracture and watch the drawing">
      <h2 className="text-base font-semibold text-white">Explore</h2>
      <p className="mt-0.5 text-sm text-slate-300">Change one thing at a time and watch the drawing and the sentence change.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[230px_minmax(0,1fr)]">
        <div className="rounded-lg border border-slate-700 bg-slate-950/60 p-2">
          <FractureSvg params={params} />
        </div>
        <div className="space-y-3">
          <div>
            <label htmlFor={`${ids}-bone`} className="text-xs font-semibold uppercase tracking-wide text-slate-400">Bone (changes the wording only)</label>
            <select
              id={`${ids}-bone`} value={bone} onChange={(e) => setBone(e.target.value as Bone)}
              className="mt-1 block rounded-md border border-slate-600 bg-slate-900 px-2 py-1.5 text-sm capitalize text-slate-200"
            >
              {BONES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <ChoiceGroup label="Site" options={SITE_OPTIONS} value={params.site} onChange={(site) => change({ site })} />
          {params.site === 'intra-articular' && (
            <ChoiceGroup<BoneEnd>
              label="Which joint surface" value={params.articularEnd} onChange={(articularEnd) => change({ articularEnd })}
              options={[{ value: 'proximal', label: 'Proximal end' }, { value: 'distal', label: 'Distal end' }]}
            />
          )}
          <ChoiceGroup label="Pattern" options={patternOptions} value={params.pattern} onChange={(pattern) => change({ pattern })} />
          <ChoiceGroup label="Displacement" options={DISPLACEMENT_OPTIONS} value={params.displacement} onChange={(displacement) => change({ displacement })} />
          <div>
            <label htmlFor={`${ids}-angle`} className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Angulation: <span className="text-slate-200">{params.angulationDeg}°</span>
            </label>
            <input
              id={`${ids}-angle`} type="range" min={0} max={MAX_ANGULATION_DEG} step={ANGULATION_STEP_DEG} value={params.angulationDeg}
              onChange={(e) => change({ angulationDeg: Number(e.target.value) })}
              aria-valuetext={`${params.angulationDeg} degrees, ${description.angulated ? 'angulated' : 'not angulated'}`}
              className="mt-1 block w-full max-w-xs accent-sky-400"
            />
          </div>
          <ChoiceGroup label="Shortening" options={SHORTENING_OPTIONS} value={flag(params.shortening)} onChange={(v) => change({ shortening: v === 'yes' })} />
          <ChoiceGroup label="Skin (not drawn; changes the wording only)" options={SKIN_OPTIONS} value={skin} onChange={setSkin} />
          <div aria-live="polite">
            {notes.length > 0 && (
              <ul className="space-y-1 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs text-amber-100">
                {notes.map((n) => <li key={n}>{n}</li>)}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-2 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">In words</p>
        <p className="text-slate-100">“{handoverSentence(bone, description, params.articularEnd)}”</p>
        <p className="leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">{info.label}: </span><LinkedText text={info.meaning} graph={graph} /></p>
        <p className="leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">What it suggests: </span><LinkedText text={info.mechanism} graph={graph} /></p>
        <p className="leading-relaxed text-slate-300"><span className="font-semibold text-slate-100">{SITE_INFO[params.site].label}: </span><LinkedText text={SITE_INFO[params.site].meaning} graph={graph} /></p>
        <p className="text-xs leading-relaxed text-slate-400">The drawing: {geometryDescription(params)}</p>
      </div>

      <h3 className="mt-4 text-sm font-semibold text-white">Pattern gallery</h3>
      <p className="text-xs text-slate-400">Each pattern as this tool draws it, shown close up at the break. Choose one to load it above.</p>
      <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PATTERNS.map((p) => {
          const sample: FractureParams = { ...DEFAULT_PARAMS, pattern: p, site: p === 'avulsion' ? 'distal' : 'shaft', angulationDeg: p === 'greenstick' ? 20 : 0 };
          return (
            <li key={p}>
              <button
                type="button" onClick={() => change(sample)} aria-pressed={params.pattern === p}
                className={`w-full rounded-lg border p-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${params.pattern === p ? 'border-sky-400 bg-slate-800' : 'border-slate-700 bg-slate-950/60 hover:border-slate-500'}`}
              >
                <FractureSvg params={sample} small />
                <span className="mt-1 block text-sm font-semibold text-slate-100">{PATTERN_INFO[p].label}</span>
                <span className="block text-xs leading-snug text-slate-400">{PATTERN_INFO[p].looks}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function FractureDescriptionTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<'practice' | 'explore'>('practice');
  const sources = FRACTURE_SOURCES.map((s) => SOURCE_BY_ID[s]).filter(Boolean);
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-4xl space-y-3 p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Fracture description trainer</h1>
          <p className="mt-0.5 text-sm text-slate-300">
            <LinkedText text="Look at a schematic [[cond.fracture|fracture]] and describe it the way clinicians do: bone, site, pattern, displacement, angulation, shortening and skin." graph={graph} />
          </p>
        </header>
        <p role="note" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm font-medium text-amber-100">{TEACHING_BANNER}</p>
        <p className="text-xs leading-relaxed text-slate-400">{SCHEMATIC_NOTE}</p>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
          <Button variant="outline" active={mode === 'practice'} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice</Button>
          <Button variant="outline" active={mode === 'explore'} aria-pressed={mode === 'explore'} onClick={() => setMode('explore')}>Explore</Button>
        </div>

        {mode === 'practice' ? <Practice /> : <Explore />}

        <section className={PANEL} aria-label="What this model leaves out">
          <h2 className="text-sm font-semibold text-white">What this model leaves out</h2>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-300">
            {MODEL_LIMITS.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <NodeChips ids={RELATED_PAGES} graph={graph} label="Related pages" />
          {sources.length > 0 && (
            <p className="mt-3 text-[11px] text-slate-500">Vocabulary follows: {sources.map((s) => `${s.title} (${s.year})`).join(' · ')}. The drawings and cases are original and synthetic.</p>
          )}
        </section>
      </div>
    </div>
  );
}

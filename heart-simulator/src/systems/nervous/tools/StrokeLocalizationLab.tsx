'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import {
  LANGUAGE_HEMISPHERE, MODEL_LIMITS, NEGLECT_HEMISPHERE, NO_FINDINGS, SIDE_LABEL, STROKE_CASES, STROKE_MIMICS, TERRITORIES, TERRITORY_BY_ID,
  TOOL_BANNER, TREATMENT_NOTE,
  candidateLabel, describeFindings, distractorReason, localize, scoreCandidate,
  type Findings, type LesionSide, type TerritoryId,
} from '../lib/strokeLocalization';

type Mode = 'explore' | 'build' | 'quiz';
const MODES: { id: Mode; label: string }[] = [
  { id: 'explore', label: 'Explore territories' },
  { id: 'build', label: 'Pick the deficits' },
  { id: 'quiz', label: 'Quiz' },
];
const SIDES: LesionSide[] = ['left', 'right', 'midline'];

// territory colors: every region is also labelled in words, so color is never the only cue
const COLOR: Record<TerritoryId, string> = {
  mca: '#38bdf8', aca: '#a78bfa', pca: '#f59e0b', lacunar: '#f472b6', brainstem: '#34d399', cerebellar: '#fb7185',
};
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';

/** Original schematic (drawn for this page): three simplified views with the arterial territories. Not to scale. */
function BrainSchematic({ selected, onSelect }: { selected: TerritoryId | null; onSelect?: (id: TerritoryId) => void }) {
  const clip = `sl-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const region = (id: TerritoryId, shape: React.ReactElement, extra?: React.SVGProps<SVGGElement>) => (
    <g
      {...extra}
      fill={COLOR[id]} fillOpacity={selected === id ? 0.85 : selected ? 0.22 : 0.5}
      stroke={selected === id ? '#ffffff' : '#0f172a'} strokeWidth={selected === id ? 2 : 1}
      onClick={onSelect ? () => onSelect(id) : undefined} style={onSelect ? { cursor: 'pointer' } : undefined}
    >
      <title>{TERRITORY_BY_ID[id].title}</title>
      {shape}
    </g>
  );
  const label = (x: number, y: number, t: string, size = 9, anchor: 'start' | 'middle' | 'end' = 'middle') => (
    <text x={x} y={y} fontSize={size} fill="#f1f5f9" textAnchor={anchor} style={{ pointerEvents: 'none' }}>{t}</text>
  );
  const note = (x: number, y: number, t: string, anchor: 'start' | 'middle' | 'end' = 'start') => (
    <text x={x} y={y} fontSize={8} fill="#94a3b8" textAnchor={anchor} style={{ pointerEvents: 'none' }}>{t}</text>
  );
  const lead = (d: string) => <path d={d} fill="none" stroke="#94a3b8" strokeWidth={0.75} />;
  const stemSide = (
    <>
      {region('cerebellar', <ellipse cx="150" cy="118" rx="28" ry="15" />)}
      {region('brainstem', <path d="M108 104L127 104L135 146L120 146Z" />)}
    </>
  );
  const frame = 'rounded-lg border border-slate-700 bg-slate-950/60 p-1';
  const caption = 'px-1 pb-1 text-center text-xs text-slate-300';
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <figure className={frame}>
        <svg viewBox="0 0 200 150" className="h-auto w-full" role="img" aria-label="Outer (lateral) surface of one hemisphere, front to the left. The middle cerebral artery supplies most of the outer surface; the anterior cerebral artery a strip along the top and front edge; the posterior cerebral artery the back and underside. The cerebellum and brainstem lie below the back of the hemisphere.">
          <defs><clipPath id={`${clip}-a`}><ellipse cx="100" cy="62" rx="82" ry="48" /></clipPath></defs>
          {region('aca', <ellipse cx="100" cy="62" rx="82" ry="48" />)}
          {region('mca', <ellipse cx="104" cy="80" rx="74" ry="50" />, { clipPath: `url(#${clip}-a)` })}
          {region('pca', <circle cx="178" cy="94" r="34" />, { clipPath: `url(#${clip}-a)` })}
          {stemSide}
          {label(100, 26, 'ACA')}{label(92, 70, 'MCA', 11)}{label(164, 86, 'PCA')}
          {label(150, 121, 'Cerebellum', 7.5)}
          {lead('M112 128L84 136')}{note(82, 139, 'Brainstem', 'end')}
          {note(4, 147, 'front')}{note(196, 147, 'back', 'end')}
        </svg>
        <figcaption className={caption}>Lateral (outer) view</figcaption>
      </figure>
      <figure className={frame}>
        <svg viewBox="0 0 200 150" className="h-auto w-full" role="img" aria-label="Inner (medial) surface of one hemisphere, front to the left. The anterior cerebral artery supplies the front two thirds of the inner surface, including the leg area; the posterior cerebral artery the occipital lobe at the back. A dashed circle marks the deep structures (internal capsule, thalamus) supplied by small penetrating arteries, where lacunar strokes occur.">
          <defs><clipPath id={`${clip}-b`}><ellipse cx="100" cy="62" rx="82" ry="48" /></clipPath></defs>
          {region('aca', <ellipse cx="100" cy="62" rx="82" ry="48" />)}
          {region('pca', <circle cx="176" cy="88" r="50" />, { clipPath: `url(#${clip}-b)` })}
          <path d="M58 72Q98 34 140 66" fill="none" stroke="#e2e8f0" strokeOpacity={0.6} strokeWidth={5} strokeLinecap="round" style={{ pointerEvents: 'none' }} />
          {region('lacunar', <circle cx="102" cy="82" r="15" strokeDasharray="3 2" />)}
          {stemSide}
          {label(66, 44, 'ACA', 11)}{label(162, 80, 'PCA', 11)}
          {label(150, 121, 'Cerebellum', 7.5)}
          {lead('M92 94L70 124')}{note(4, 128, 'Deep: lacunar')}
          {note(4, 147, 'front')}{note(196, 147, 'back', 'end')}
        </svg>
        <figcaption className={caption}>Medial (inner) view</figcaption>
      </figure>
      <figure className={frame}>
        <svg viewBox="0 0 200 150" className="h-auto w-full" role="img" aria-label="Brainstem seen from the front: midbrain at the top, pons in the middle, medulla at the bottom, supplied by the vertebral and basilar arteries. A cerebellar hemisphere lies behind it on each side, supplied by the cerebellar arteries. The patient's right is on the viewer's left.">
          {region('cerebellar', <><ellipse cx="50" cy="78" rx="36" ry="27" /><ellipse cx="150" cy="78" rx="36" ry="27" /></>)}
          {region('brainstem', <><path d="M84 16L116 16L113 48L87 48Z" /><ellipse cx="100" cy="66" rx="27" ry="19" /><path d="M89 84L111 84L107 132L93 132Z" /></>)}
          {label(100, 35, 'Midbrain', 7.5)}{label(100, 69, 'Pons', 8.5)}{label(100, 108, 'Medulla', 7)}
          {label(42, 81, 'Cerebellum', 7.5)}{label(158, 81, 'Cerebellum', 7.5)}
          {note(4, 147, 'patient\'s right')}{note(196, 147, 'patient\'s left', 'end')}
        </svg>
        <figcaption className={caption}>Brainstem and cerebellum (front)</figcaption>
      </figure>
    </div>
  );
}

function TerritoryButtons({ value, onChange, label }: { value: TerritoryId | null; onChange: (id: TerritoryId) => void; label: string }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label={label}>
      {TERRITORIES.map((t) => (
        <button
          key={t.id} type="button" aria-pressed={value === t.id} onClick={() => onChange(t.id)}
          className={`flex min-h-[2.75rem] items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-sm ${FOCUS} ${value === t.id ? 'border-sky-400 bg-sky-500/10 text-white' : 'border-slate-600 bg-slate-900/60 text-slate-200 hover:border-slate-400'}`}
        >
          <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: COLOR[t.id] }} />
          <span>{t.title}</span>
        </button>
      ))}
    </div>
  );
}

function TerritoryDetail({ id }: { id: TerritoryId }) {
  const graph = useGraph();
  const t = TERRITORY_BY_ID[id];
  const block = (title: string, items: string[]) => (
    <div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <div className="mt-1 text-sm"><LinkedBullets items={items} graph={graph} /></div>
    </div>
  );
  return (
    <section className={`${PANEL} space-y-3`} aria-label={`${t.title}: details`} aria-live="polite">
      <h2 className="text-base font-semibold text-white">{t.title}</h2>
      <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Artery</dt>
          <dd className="mt-0.5 text-slate-200">{t.artery}</dd>
        </div>
        <div className="rounded-lg border border-slate-700 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Brain region</dt>
          <dd className="mt-0.5 text-slate-200">{t.region}</dd>
        </div>
      </dl>
      <p className="text-sm text-slate-200"><span className="font-semibold text-white">Think of it when: </span>{t.hallmark}.</p>
      {block('Typical deficits', t.deficits)}
      <div>
        <h3 className="text-sm font-semibold text-white">Which side, and why</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-300"><LinkedText text={t.crossing} graph={graph} /></p>
      </div>
      {block('Traps', t.pitfalls)}
      <NodeChips ids={t.seeAlso} graph={graph} label="Related pages" />
    </section>
  );
}

function Select<T extends string>({ label, value, options, onChange, hint, disabled }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; hint?: string; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-slate-200">{label}</label>
      <select
        id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as T)}
        className={`mt-1 w-full rounded-md border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-slate-200 disabled:opacity-50 ${FOCUS}`}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p className="mt-0.5 text-[11px] leading-snug text-slate-400">{hint}</p>}
    </div>
  );
}

function Check({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-2">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-sky-500" />
      <label htmlFor={id} className="text-sm text-slate-200">
        {label}
        {hint && <span className="block text-[11px] leading-snug text-slate-400">{hint}</span>}
      </label>
    </div>
  );
}

function Explore() {
  const [id, setId] = useState<TerritoryId>('mca');
  return (
    <div className="space-y-3">
      <section className={`${PANEL} space-y-3`} aria-label="Brain schematic and territories">
        <p className="text-sm text-slate-300">Choose a territory from the buttons, or tap it on the drawing.</p>
        <BrainSchematic selected={id} onSelect={setId} />
        <TerritoryButtons value={id} onChange={setId} label="Choose an arterial territory" />
      </section>
      <TerritoryDetail id={id} />
    </div>
  );
}

function Build() {
  const [f, setF] = useState<Findings>(NO_FINDINGS);
  const set = (over: Partial<Findings>) => setF((prev) => ({ ...prev, ...over }));
  const result = useMemo(() => localize(f), [f]);
  const best = result.best;
  const sideOptions = [{ value: 'none' as const, label: 'None' }, { value: 'left' as const, label: 'Left' }, { value: 'right' as const, label: 'Right' }];
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <section className={`${PANEL} space-y-3`} aria-label="Deficits">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-white">The patient&apos;s deficits</h2>
          <Button variant="outline" onClick={() => setF(NO_FINDINGS)}>Clear</Button>
        </div>
        <p className="text-xs text-slate-400">Sides are the patient&apos;s left and right. Invented findings only: do not enter a real patient.</p>
        <Select label="Weakness" value={f.weakSide} onChange={(v) => set({ weakSide: v })} options={[...sideOptions, { value: 'both' as const, label: 'Both sides' }]} />
        <Select
          label="Where the weakness is worst" value={f.weakPattern} disabled={f.weakSide === 'none'} onChange={(v) => set({ weakPattern: v })}
          options={[{ value: 'face-arm', label: 'Face and arm more than leg' }, { value: 'leg', label: 'Leg more than arm, face spared' }, { value: 'equal', label: 'Face, arm and leg alike' }]}
        />
        <Select label="Numbness of the body (arm, trunk, leg)" value={f.sensorySide} onChange={(v) => set({ sensorySide: v })} options={sideOptions} />
        <Check label="Crossed signs" hint="Face or cranial nerve signs on the side opposite the limb signs" checked={f.crossed} onChange={(v) => set({ crossed: v })} />
        <Select
          label="Speech" value={f.speech} onChange={(v) => set({ speech: v })}
          options={[{ value: 'normal', label: 'Normal' }, { value: 'aphasia', label: 'Aphasia (language lost or wrong)' }, { value: 'dysarthria', label: 'Slurred, language normal (dysarthria)' }]}
        />
        <Select
          label="Vision" value={f.vision} onChange={(v) => set({ vision: v })}
          options={[{ value: 'normal', label: 'Normal' }, { value: 'hemianopia-left', label: 'Left half of field lost, both eyes' }, { value: 'hemianopia-right', label: 'Right half of field lost, both eyes' }, { value: 'diplopia', label: 'Double vision' }]}
        />
        <Select label="Neglect (side of space ignored)" value={f.neglect} onChange={(v) => set({ neglect: v })} options={sideOptions} />
        <Select label="Limb incoordination (ataxia)" value={f.ataxiaSide} onChange={(v) => set({ ataxiaSide: v })} options={sideOptions} hint="Clumsiness out of proportion to any weakness" />
        <Check label="Vertigo, nystagmus or vomiting" checked={f.vertigo} onChange={(v) => set({ vertigo: v })} />
      </section>

      <div className="space-y-3">
        <section className={`${PANEL} space-y-2`} aria-label="Where the lesion might be" aria-live="polite">
          <h2 className="text-base font-semibold text-white">Where the lesion might be</h2>
          {result.status === 'empty' || !best ? (
            <p className="text-sm text-slate-300">Pick one or more deficits to see which territory explains them.</p>
          ) : (
            <>
              <p className="text-sm text-slate-200">
                {result.status === 'confident' ? 'Best fit: ' : 'No clear single territory. Closest: '}
                <span className="font-semibold text-white">{candidateLabel(best.territory, best.side)}</span>
                <span className="text-slate-400"> (model score {best.score})</span>
              </p>
              {result.status === 'unclear' && (
                <p className="text-sm text-amber-200">These findings do not single out one territory in this model. Add findings, or consider a cause outside these territories.</p>
              )}
              <p className="text-sm text-slate-300"><span className="text-slate-100">Region: </span>{TERRITORY_BY_ID[best.territory].region}.</p>
              {best.support.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">For it</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{best.support.map((r) => <li key={r.id}>{r.text}</li>)}</ul>
                </div>
              )}
              {best.against.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-white">Against it</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{best.against.map((r) => <li key={r.id}>{r.text}</li>)}</ul>
                </div>
              )}
              {result.warnings.map((w) => <p key={w} className="text-sm text-amber-200">{w}</p>)}
              <h3 className="text-sm font-semibold text-white">All candidates, best first</h3>
              <ol className="space-y-0.5 text-sm text-slate-300">
                {result.ranked.slice(0, 4).map((c) => (
                  <li key={`${c.territory}-${c.side}`} className="flex justify-between gap-2">
                    <span>{candidateLabel(c.territory, c.side)}</span><span className="tabular-nums text-slate-400">{c.score}</span>
                  </li>
                ))}
              </ol>
              <p className="text-[11px] text-slate-500">
                Scores are teaching weights, not probabilities. The model assumes language in the {LANGUAGE_HEMISPHERE} hemisphere and neglect from the {NEGLECT_HEMISPHERE}.
              </p>
            </>
          )}
        </section>
        <section className={PANEL} aria-label="Brain schematic">
          <BrainSchematic selected={best && result.status !== 'empty' ? best.territory : null} />
          <p className="mt-1 text-xs text-slate-400">
            {best && result.status !== 'empty' ? `Highlighted: ${TERRITORY_BY_ID[best.territory].title}.` : 'Nothing highlighted yet.'}
          </p>
        </section>
      </div>
    </div>
  );
}

interface QuizAnswer { territory: TerritoryId; side: LesionSide }

function Quiz() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, QuizAnswer>>({});
  const [territory, setTerritory] = useState<TerritoryId | null>(null);
  const [side, setSide] = useState<LesionSide | null>(null);
  const c = STROKE_CASES[index];
  const given = answers[c.id];
  const answered = given !== undefined;
  const right = (a: QuizAnswer | undefined, k: typeof c) => !!a && a.territory === k.answer.territory && a.side === k.answer.side;
  const done = Object.keys(answers).length;
  const score = STROKE_CASES.filter((k) => right(answers[k.id], k)).length;
  const go = (i: number) => { setIndex(i); setTerritory(null); setSide(null); };
  const support = useMemo(() => scoreCandidate(c.findings, c.answer.territory, c.answer.side).support, [c]);
  const answerTerritory = TERRITORY_BY_ID[c.answer.territory];
  const shownTerritory = answered ? given.territory : territory;
  const shownSide = answered ? given.side : side;
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className={`${PANEL} space-y-3`} aria-label="Practice patient">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-white">Patient {index + 1} of {STROKE_CASES.length}: {c.title}</h2>
          <span className="text-sm text-slate-300" aria-live="polite">{score} right of {done} answered</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-200">{c.vignette}</p>
        <div>
          <h3 className="text-sm font-semibold text-white">Deficits</h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-300">{describeFindings(c.findings).map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <p className="text-[11px] text-slate-500">Invented patient for practice. Assume a glucose has been checked and is normal.</p>
        <div>
          <h3 className="mb-1 text-sm font-semibold text-white">1. Which territory?</h3>
          <TerritoryButtons value={shownTerritory} onChange={(t) => { if (!answered) setTerritory(t); }} label="Which territory?" />
        </div>
        <div>
          <h3 className="mb-1 text-sm font-semibold text-white">2. Which side is the lesion on?</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Which side is the lesion on?">
            {SIDES.map((s) => (
              <Button key={s} variant="outline" active={shownSide === s} aria-pressed={shownSide === s} onClick={() => { if (!answered) setSide(s); }}>{SIDE_LABEL[s]}</Button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={answered || !territory || !side}
            onClick={() => { if (territory && side) setAnswers((a) => ({ ...a, [c.id]: { territory, side } })); }}
          >
            Check answer
          </Button>
          <Button variant="outline" disabled={index === 0} onClick={() => go(index - 1)}>Previous</Button>
          <Button variant="outline" disabled={index === STROKE_CASES.length - 1} onClick={() => go(index + 1)}>Next patient</Button>
          {done > 0 && <Button variant="outline" onClick={() => { setAnswers({}); go(0); }}>Start again</Button>}
        </div>
      </section>

      <section className={`${PANEL} space-y-2`} aria-label="Feedback" aria-live="polite">
        <h2 className="text-base font-semibold text-white">Feedback</h2>
        {!answered ? (
          <p className="text-sm text-slate-300">Choose a territory and a side, then check your answer.</p>
        ) : (
          <>
            <p className={`text-sm font-semibold ${right(given, c) ? 'text-emerald-300' : 'text-rose-300'}`}>
              {right(given, c) ? '✓ Correct.' : given.territory === c.answer.territory ? '✗ Right territory, wrong side.' : given.side === c.answer.side ? '✗ Right side, wrong territory.' : '✗ Not this one.'}
              <span className="font-normal text-slate-200"> Answer: {candidateLabel(c.answer.territory, c.answer.side)}.</span>
            </p>
            <BrainSchematic selected={c.answer.territory} />
            <p className="text-sm text-slate-300"><span className="text-slate-100">Region: </span>{answerTerritory.region}.</p>
            <div>
              <h3 className="text-sm font-semibold text-white">Why it fits</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">{support.map((r) => <li key={r.id}>{r.text}</li>)}</ul>
            </div>
            <p className="text-sm leading-relaxed text-slate-300"><span className="text-slate-100">Which side, and why: </span><LinkedText text={answerTerritory.crossing} graph={graph} /></p>
            <p className="text-sm leading-relaxed text-slate-300"><span className="text-slate-100">Take away: </span><LinkedText text={c.teaching} graph={graph} /></p>
            <div>
              <h3 className="text-sm font-semibold text-white">Why not the others</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-300">
                {TERRITORIES.filter((t) => t.id !== c.answer.territory).map((t) => (
                  <li key={t.id} className={given.territory === t.id ? 'text-rose-200' : undefined}>{distractorReason(c.findings, t.id)}</li>
                ))}
              </ul>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              <span className="text-slate-100">Before calling it a stroke: </span>
              <LinkedText text={STROKE_MIMICS[0].clue} graph={graph} />
            </p>
          </>
        )}
      </section>
    </div>
  );
}

export default function StrokeLocalizationLab() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('explore');
  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl space-y-3 p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Stroke localization lab</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Match a pattern of deficits to an artery territory and a brain region, and see why the signs fall on the side they do. Background: [[cond.ischemic-stroke]], [[anat.cerebral-circulation]] and [[proc.stroke-scales]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-lg border border-amber-500/60 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">{TOOL_BANNER}</p>
        </header>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Mode">
          {MODES.map((m) => (
            <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</Button>
          ))}
        </div>

        {mode === 'explore' && <Explore />}
        {mode === 'build' && <Build />}
        {mode === 'quiz' && <Quiz />}

        <section className={`${PANEL} space-y-2`} aria-label="Stroke mimics">
          <h2 className="text-base font-semibold text-white">Not every sudden deficit is a blocked artery</h2>
          <ul className="space-y-1.5 text-sm">
            {STROKE_MIMICS.map((m) => (
              <li key={m.id} className="leading-relaxed text-slate-300"><span className="text-slate-100">{m.title}: </span><LinkedText text={m.clue} graph={graph} /></li>
            ))}
          </ul>
          <p className="text-sm text-slate-300">{TREATMENT_NOTE}</p>
        </section>

        <details className={PANEL}>
          <summary className={`cursor-pointer text-sm font-semibold text-white ${FOCUS}`}>What this model assumes and leaves out</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">{MODEL_LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="mt-2 text-[11px] text-slate-500">The drawings are simplified schematics, not to scale. Territories vary between people and between textbooks.</p>
        </details>
      </div>
    </div>
  );
}

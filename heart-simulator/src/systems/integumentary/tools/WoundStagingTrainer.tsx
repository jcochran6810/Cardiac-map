'use client';

import React, { useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  BANNER, CASE_BY_ID, CLASSIFICATION_BY_ID, DRAWING_HEIGHT, DRAWING_WIDTH, EMPTY_TALLY, LABEL_GUTTER, MAX_CASE_POINTS, OTHER_WOUNDS, PRESSURE_STAGES,
  PREVENTION_NOTE, PREVENTION_PATIENTS, REFERENCE_CASE, RELATED_IDS, RISK_FACTORS, SCOPE_NOTE, SKIN_LAYERS, SKIN_TONES, SOURCE_IDS, STORAGE_KEY,
  SURFACE_Y, TEACHING_NOTES, TISSUE_OPTIONS, UNKNOWN_DEPTH, WOUND_BEDS, WOUND_CASES, WOUND_CENTER_X,
  addPreventionResult, addStagingResult, craterBottomY, drawingAltText, layerBounds, parseTally, scorePrevention, scoreStaging, withSkinTone,
  type BedId, type ClassificationId, type LayerId, type PreventionResult, type RiskFactorId, type SkinToneId, type StagingResult, type Tally,
  type TissueAnswer, type WoundCase,
} from '../lib/woundStaging';

type Mode = 'stage' | 'prevent' | 'reference';
const MODES: { id: Mode; label: string }[] = [
  { id: 'stage', label: 'Stage a wound' },
  { id: 'prevent', label: 'Spot the risk' },
  { id: 'reference', label: 'Stage reference' },
];

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';
const WRAP = '!whitespace-normal !justify-start text-left';

/* Schematic colors of the tissue layers (the epidermis takes the skin tone). Every layer is also named in words. */
const LAYER_FILL: Record<Exclude<LayerId, 'epidermis'>, string> = { dermis: '#d99088', fat: '#e9c861', muscle: '#9a3d3d', bone: '#e8e3d4' };
const AIR = '#0b1220';
const SCAR = '#b4606a';

/** A bowl-shaped path from the skin surface down to `bottom` */
const bowl = (cx: number, halfWidth: number, bottom: number, top: number = SURFACE_Y) => {
  const x0 = cx - halfWidth, x1 = cx + halfWidth;
  return `M${x0} ${top} C${x0 + halfWidth * 0.1} ${bottom} ${cx - halfWidth * 0.45} ${bottom} ${cx} ${bottom} C${cx + halfWidth * 0.45} ${bottom} ${x1 - halfWidth * 0.1} ${bottom} ${x1} ${top} Z`;
};

/** Schematic cross-section of skin with the wound drawn to its depth (original drawing, not a photograph) */
function CrossSection({ c }: { c: WoundCase }) {
  const clip = useId();
  const d = c.drawing;
  const tone = SKIN_TONES[c.skinTone];
  const bounds = layerBounds();
  const cx = WOUND_CENTER_X;
  const fillOf = (id: LayerId) => (id === 'epidermis' ? tone.fill : LAYER_FILL[id]);
  const bottom = d.crater ? Math.max(craterBottomY(d.crater.layer, d.crater.fraction), SURFACE_Y + 7) : SURFACE_Y;
  const hw = d.crater ? d.crater.halfWidth : 0;
  const lining = 5;
  const covered = d.cover !== 'none';
  const bedColor = (b: BedId | undefined) => (b ? WOUND_BEDS[b].color : WOUND_BEDS.pink.color);
  const boneTop = bounds[bounds.length - 1].top;
  const epidermisBottom = bounds[0].bottom;
  const blister = d.surface === 'blister-serum' || d.surface === 'blister-blood';
  /* how far the color change reaches past the wound edge; under a blister it has to show beside the blister */
  const discolorMargin = blister ? 56 : 26;
  const beds: BedId[] = d.bed;

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${DRAWING_WIDTH} ${DRAWING_HEIGHT}`} className="h-auto w-full rounded-lg border border-slate-700 bg-slate-950" role="img" aria-label={drawingAltText(c)}>
        <rect x={0} y={0} width={DRAWING_WIDTH} height={DRAWING_HEIGHT} fill={AIR} />
        {bounds.map((b, i) => (
          <g key={b.id}>
            <rect x={LABEL_GUTTER} y={b.top} width={DRAWING_WIDTH - LABEL_GUTTER} height={b.bottom - b.top} fill={fillOf(b.id)} />
            <line x1={LABEL_GUTTER - 6} x2={LABEL_GUTTER} y1={(b.top + b.bottom) / 2} y2={(b.top + b.bottom) / 2} stroke="#94a3b8" strokeWidth={1} />
            <text x={LABEL_GUTTER - 9} y={(b.top + b.bottom) / 2 + 3.5} textAnchor="end" fontSize={10} fill="#cbd5e1">{SKIN_LAYERS[i].label.replace(' (subcutaneous)', '').replace(' and fascia', '')}</text>
          </g>
        ))}
        <text x={LABEL_GUTTER - 9} y={SURFACE_Y - 8} textAnchor="end" fontSize={9} fill="#94a3b8">skin surface</text>
        <line x1={LABEL_GUTTER - 6} x2={DRAWING_WIDTH} y1={SURFACE_Y} y2={SURFACE_Y} stroke="#94a3b8" strokeWidth={0.75} strokeDasharray="3 3" />

        {/* color change in and under the skin */}
        {/* the color change starts at the skin surface: it never rises above the surface line */}
        {d.discolor === 'red' && <ellipse cx={cx} cy={SURFACE_Y + 15} rx={hw + discolorMargin} ry={15} fill="#ef4444" opacity={0.6} />}
        {d.discolor === 'darker' && <ellipse cx={cx} cy={SURFACE_Y + 15} rx={hw + discolorMargin} ry={15} fill="#1c0f0a" opacity={0.5} />}
        {/* deep tissue injury: the damage is widest where muscle is pressed against bone and narrows toward the skin */}
        {d.discolor === 'purple' && (
          <path d={`M${cx - 24} ${SURFACE_Y} C${cx - 26} ${SURFACE_Y + 40} ${cx - 54} ${boneTop - 44} ${cx - 54} ${boneTop} L${cx + 54} ${boneTop} C${cx + 54} ${boneTop - 44} ${cx + 26} ${SURFACE_Y + 40} ${cx + 24} ${SURFACE_Y} Z`} fill="#581c87" opacity={0.62} />
        )}

        {/* a healing wound: the space it once occupied, now filled with new tissue */}
        {d.healedFrom && d.crater && (
          <path d={bowl(cx, hw + 12, craterBottomY(d.healedFrom.layer, d.healedFrom.fraction))} fill={SCAR} stroke="#f8fafc" strokeWidth={1.2} strokeDasharray="2 3" />
        )}

        {/* a covered wound: how deep it might go is not known */}
        {covered && d.crater && (
          <g>
            <path d={bowl(cx, hw - 4, craterBottomY(UNKNOWN_DEPTH.layer, UNKNOWN_DEPTH.fraction))} fill="none" stroke="#f8fafc" strokeWidth={1.4} strokeDasharray="5 4" />
            <text x={cx} y={craterBottomY('fat', 0.6)} textAnchor="middle" fontSize={16} fontWeight={700} fill="#0f172a">?</text>
            <text x={cx} y={craterBottomY('muscle', 0.45)} textAnchor="middle" fontSize={16} fontWeight={700} fill="#f8fafc">?</text>
          </g>
        )}

        {/* the open wound */}
        {d.crater && (
          <g>
            <clipPath id={clip}><path d={bowl(cx, hw, bottom)} /></clipPath>
            {d.undermining && (
              <g fill={AIR} stroke={bedColor(beds[0])} strokeWidth={2}>
                <ellipse cx={cx - hw + 3} cy={SURFACE_Y + (bottom - SURFACE_Y) * 0.55} rx={15} ry={5} />
                <ellipse cx={cx + hw - 3} cy={SURFACE_Y + (bottom - SURFACE_Y) * 0.55} rx={15} ry={5} />
              </g>
            )}
            <path d={bowl(cx, hw, bottom)} fill={bedColor(beds[0])} />
            {!covered && bottom - SURFACE_Y > lining + 2 && <path d={bowl(cx, hw - lining, bottom - lining)} fill={AIR} />}
            {/* a second kind of tissue in the bed, as patches */}
            {beds[1] && (
              <g clipPath={`url(#${clip})`} fill={bedColor(beds[1])}>
                {covered
                  ? <ellipse cx={cx} cy={SURFACE_Y + (bottom - SURFACE_Y) * 0.45} rx={hw * 0.35} ry={(bottom - SURFACE_Y) * 0.3} />
                  : (<>
                    <ellipse cx={cx - hw * 0.3} cy={bottom - 1} rx={hw * 0.2} ry={3.5} />
                    <ellipse cx={cx + hw * 0.38} cy={bottom - 2.5} rx={hw * 0.16} ry={3.5} />
                  </>)}
              </g>
            )}
          </g>
        )}

        {/* blister: the epidermis is lifted off the dermis as a roof and the fluid lies between the two */}
        {blister && (
          <g>
            {/* roof: the lifted epidermis, continuous with the epidermis at each side */}
            <path d={`M${cx - 38} ${SURFACE_Y} Q${cx} ${SURFACE_Y - 44} ${cx + 38} ${SURFACE_Y} L${cx + 38} ${epidermisBottom} L${cx - 38} ${epidermisBottom} Z`} fill={tone.fill} />
            {/* contents: resting on the dermis, under the roof */}
            <path d={`M${cx - 30} ${epidermisBottom} Q${cx} ${epidermisBottom - 54} ${cx + 30} ${epidermisBottom} Z`} fill={d.surface === 'blister-serum' ? '#f6e9a8' : '#5c1322'} stroke="#0f172a" strokeOpacity={0.35} strokeWidth={0.75} />
          </g>
        )}
        {/* skin flap folded back */}
        {d.surface === 'flap' && d.crater && (
          <path d={`M${cx - hw + 1} ${SURFACE_Y + 2} q-10 -18 -30 -12`} fill="none" stroke={tone.fill} strokeWidth={4.5} strokeLinecap="round" />
        )}
      </svg>
      <figcaption className="mt-1.5 text-xs leading-snug text-slate-400">
        Schematic, not to scale, on {tone.label}.
        {(beds.length > 0 || d.healedFrom) && (
          <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
            {beds.map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="h-3 w-3 shrink-0 rounded-sm border border-slate-500" style={{ background: WOUND_BEDS[b].color }} aria-hidden />{WOUND_BEDS[b].label}
              </span>
            ))}
            {d.healedFrom && (
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="h-3 w-3 shrink-0 rounded-sm border border-dashed border-slate-200" style={{ background: SCAR }} aria-hidden />New tissue filling the old wound
              </span>
            )}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

function TeachingNotes({ ids }: { ids: (keyof typeof TEACHING_NOTES)[] }) {
  const graph = useGraph();
  return (
    <>
      {ids.map((id) => (
        <div key={id} className="rounded-lg border border-sky-500/40 bg-sky-500/5 p-2.5">
          <p className="font-semibold text-slate-100">{TEACHING_NOTES[id].title}</p>
          <p className="mt-1 leading-relaxed text-slate-300"><LinkedText text={TEACHING_NOTES[id].text} graph={graph} /></p>
        </div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ staging practice */

interface Draft { classification?: ClassificationId; tissue?: TissueAnswer }

function Staging({ onResult }: { onResult: (r: StagingResult) => void }) {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [results, setResults] = useState<Record<string, StagingResult>>({});
  const c = WOUND_CASES[index];
  const draft = drafts[c.id] || {};
  const result = results[c.id];
  const checked = result !== undefined;
  const done = Object.keys(results).length;
  const points = Object.keys(results).reduce((n, k) => n + results[k].points, 0);
  const set = (patch: Draft) => { if (!checked) setDrafts((all) => ({ ...all, [c.id]: { ...all[c.id], ...patch } })); };
  const check = () => {
    if (checked || !draft.classification || !draft.tissue) return;
    const r = scoreStaging(c, { classification: draft.classification, tissue: draft.tissue });
    setResults((all) => ({ ...all, [c.id]: r }));
    onResult(r);
  };
  const choice = (id: ClassificationId) => {
    const picked = draft.classification === id;
    const reveal = checked && c.answer === id;
    return (
      <Button
        key={id} variant="outline" active={picked && !checked} aria-pressed={picked} disabled={checked && !picked && !reveal}
        onClick={() => set({ classification: id })}
        className={`${WRAP} ${reveal ? '!border-emerald-400 !text-emerald-200' : checked && picked ? '!border-rose-400 !text-rose-200' : ''}`}
      >
        {checked && (reveal ? '✓ ' : picked ? '✗ ' : '')}{CLASSIFICATION_BY_ID[id].label}
      </Button>
    );
  };

  return (
    <section className={PANEL} aria-label="Staging practice">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Wound {index + 1} of {WOUND_CASES.length}: {c.title}</h2>
        <span className="text-sm text-slate-300">{points} of {done * MAX_CASE_POINTS} points, {done} checked</span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="min-w-0">
          <CrossSection c={c} />
        </div>
        <div className="min-w-0 text-sm">
          <p className="text-slate-200">{c.patient}</p>
          <p className="mt-1 text-slate-200"><span className="text-slate-400">Site: </span>{c.site}</p>
          <p className="mt-1 text-slate-200"><span className="text-slate-400">Skin tone: </span>{SKIN_TONES[c.skinTone].label}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-slate-200">
            {c.appearance.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      <fieldset className="mt-4 min-w-0">
        <legend className="text-sm font-semibold text-white">1. What is it?</legend>
        <p className="mt-1 text-xs uppercase tracking-wider text-slate-400" id="wst-pressure">Pressure injury</p>
        <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-labelledby="wst-pressure">{PRESSURE_STAGES.map(choice)}</div>
        <p className="mt-3 text-xs uppercase tracking-wider text-slate-400" id="wst-other">Not a pressure injury</p>
        <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-labelledby="wst-other">{OTHER_WOUNDS.map(choice)}</div>
      </fieldset>

      <fieldset className="mt-4 min-w-0">
        <legend className="text-sm font-semibold text-white">2. What is the deepest tissue involved?</legend>
        <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Deepest tissue involved">
          {TISSUE_OPTIONS.map((o) => {
            const picked = draft.tissue === o.id;
            const reveal = checked && c.acceptedTissues.indexOf(o.id) >= 0;
            return (
              <Button
                key={o.id} variant="outline" active={picked && !checked} aria-pressed={picked} disabled={checked && !picked && !reveal}
                onClick={() => set({ tissue: o.id })}
                className={`${WRAP} ${reveal ? '!border-emerald-400 !text-emerald-200' : checked && picked ? '!border-rose-400 !text-rose-200' : ''}`}
              >
                {checked && (reveal ? '✓ ' : picked ? '✗ ' : '')}{o.label}
              </Button>
            );
          })}
        </div>
      </fieldset>

      {!checked && (
        <div className="mt-3">
          <Button onClick={check} disabled={!draft.classification || !draft.tissue} className="!border-sky-400">Check my answer</Button>
          {(!draft.classification || !draft.tissue) && <span className="ml-2 text-xs text-slate-400">Answer both questions first.</span>}
        </div>
      )}

      <div aria-live="polite">
        {result && (
          <div className="mt-3 space-y-2.5 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{result.points} of {result.max} points</p>
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Classification. </span><LinkedText text={result.classificationFeedback} graph={graph} /></p>
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Defining feature of {CLASSIFICATION_BY_ID[c.answer].label.toLowerCase()}: </span><LinkedText text={CLASSIFICATION_BY_ID[c.answer].definingFeature} graph={graph} /></p>
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Deepest tissue. </span><LinkedText text={result.tissueFeedback} graph={graph} /></p>
            <p className="leading-relaxed text-slate-300"><span className="text-slate-100">Take away: </span><LinkedText text={c.takeaway} graph={graph} /></p>
            <TeachingNotes ids={c.notes} />
            <p className="text-[11px] text-slate-500">Teaching feedback on an invented wound. Local policy and the wound team decide what is recorded and done.</p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === WOUND_CASES.length - 1} onClick={() => setIndex((i) => Math.min(WOUND_CASES.length - 1, i + 1))}>Next wound</Button>
        {done > 0 && <Button onClick={() => { setDrafts({}); setResults({}); setIndex(0); }}>Start again</Button>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ prevention practice */

function Prevention({ onResult }: { onResult: (r: PreventionResult) => void }) {
  const graph = useGraph();
  const baseId = useId();
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Record<string, RiskFactorId[]>>({});
  const [results, setResults] = useState<Record<string, PreventionResult>>({});
  const p = PREVENTION_PATIENTS[index];
  const chosen = picks[p.id] || [];
  const result = results[p.id];
  const checked = result !== undefined;
  const toggle = (id: RiskFactorId) => {
    if (checked) return;
    setPicks((all) => ({ ...all, [p.id]: chosen.indexOf(id) >= 0 ? chosen.filter((x) => x !== id) : chosen.concat(id) }));
  };
  const check = () => {
    if (checked) return;
    const r = scorePrevention(p, chosen);
    setResults((all) => ({ ...all, [p.id]: r }));
    onResult(r);
  };

  return (
    <section className={PANEL} aria-label="Risk factor practice">
      <h2 className="text-base font-semibold text-white">Patient {index + 1} of {PREVENTION_PATIENTS.length}: {p.title}</h2>
      <div className="mt-2 space-y-1.5 text-sm leading-relaxed text-slate-200">
        {p.story.map((t) => <p key={t}>{t}</p>)}
      </div>

      <fieldset className="mt-4 min-w-0">
        <legend className="text-sm font-semibold text-white">Which of these risk factors for pressure injury apply to this patient?</legend>
        <p className="mt-1 text-xs text-slate-400">Tick every factor the description supports. It is possible that none applies.</p>
        <ul className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
          {RISK_FACTORS.map((r) => {
            const id = `${baseId}-${r.id}`;
            const picked = chosen.indexOf(r.id) >= 0;
            const applies = p.present[r.id] !== undefined;
            const right = checked && picked === applies;
            return (
              <li key={r.id} className={`rounded-lg border p-2 text-sm ${!checked ? 'border-slate-600 bg-slate-900/60' : right ? 'border-emerald-500/60 bg-emerald-500/5' : 'border-rose-500/60 bg-rose-500/5'}`}>
                <label htmlFor={id} className="flex items-start gap-2 text-slate-100 touch:min-h-[44px]">
                  <input id={id} type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500" checked={picked} disabled={checked} onChange={() => toggle(r.id)} />
                  <span>{r.label}</span>
                </label>
                {checked && (
                  <div className="mt-1.5 space-y-1 pl-6 leading-relaxed text-slate-300">
                    <p>
                      <span className={right ? 'text-emerald-200' : 'text-rose-200'}>
                        {right ? '✓ ' : '✗ '}{applies ? (picked ? 'Applies, and you chose it.' : 'Applies, but you missed it.') : (picked ? 'Does not apply here.' : 'Correctly left out.')}
                      </span>{' '}
                      {applies ? p.present[r.id] : p.absent[r.id]}
                    </p>
                    {applies && <p className="text-slate-400"><LinkedText text={r.why} graph={graph} /></p>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </fieldset>

      {!checked && <div className="mt-3"><Button onClick={check} className="!border-sky-400">Check my answer</Button></div>}

      <div aria-live="polite">
        {result && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-600 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">
              {result.points} of {result.max} decisions right
              {result.missed.length > 0 ? `; ${result.missed.length} missed` : ''}{result.falseAlarms.length > 0 ? `; ${result.falseAlarms.length} chosen that do not apply` : ''}.
            </p>
            <p className="leading-relaxed text-slate-300"><LinkedText text={p.debrief} graph={graph} /></p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === PREVENTION_PATIENTS.length - 1} onClick={() => setIndex((i) => Math.min(PREVENTION_PATIENTS.length - 1, i + 1))}>Next patient</Button>
        {Object.keys(results).length > 0 && <Button onClick={() => { setPicks({}); setResults({}); setIndex(0); }}>Start again</Button>}
      </div>
      <p className="mt-3 text-xs leading-snug text-slate-400">{PREVENTION_NOTE}</p>
    </section>
  );
}

/* ------------------------------------------------------------------ reference */

function Reference() {
  const graph = useGraph();
  const [tone, setTone] = useState<SkinToneId>('light');
  return (
    <div className="space-y-4">
      <section className={PANEL} aria-label="Pressure injury stages">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-white">The six categories of pressure injury</h2>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Skin tone of the drawings">
            <span className="text-xs text-slate-400">Skin tone:</span>
            {(Object.keys(SKIN_TONES) as SkinToneId[]).map((t) => (
              <Button key={t} variant="outline" active={tone === t} aria-pressed={tone === t} onClick={() => setTone(t)} className="capitalize">{t}</Button>
            ))}
          </div>
        </div>
        <p className="mt-1 text-sm text-slate-300" aria-live="polite">On {SKIN_TONES[tone].label}, early pressure damage tends to show as {SKIN_TONES[tone].earlySign}.</p>
        <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {PRESSURE_STAGES.map((s) => {
            const k = CLASSIFICATION_BY_ID[s];
            return (
              <li key={s} className="min-w-0 rounded-lg border border-slate-700 bg-slate-900/60 p-2.5">
                <h3 className="text-sm font-semibold text-white">{k.label}</h3>
                <div className="mt-1.5"><CrossSection c={withSkinTone(CASE_BY_ID[REFERENCE_CASE[s]], tone)} /></div>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{k.definingFeature}</p>
                <div className="mt-1.5 text-sm"><LinkedBullets items={k.detail} graph={graph} /></div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className={PANEL} aria-label="Wounds that are not staged">
        <h2 className="text-base font-semibold text-white">Wounds that are named, not staged</h2>
        <dl className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
          {OTHER_WOUNDS.map((o) => {
            const k = CLASSIFICATION_BY_ID[o];
            return (
              <div key={o} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2.5 text-sm">
                <dt className="font-semibold text-white">{k.label}</dt>
                <dd className="mt-1 leading-relaxed text-slate-200">{k.definingFeature}</dd>
                <dd className="mt-1.5"><LinkedBullets items={k.detail} graph={graph} /></dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className={`${PANEL} space-y-2.5 text-sm`} aria-label="Key ideas">
        <h2 className="text-base font-semibold text-white">Four ideas to keep</h2>
        <TeachingNotes ids={['reverse-staging', 'skin-tone', 'not-everything-is-pressure', 'depth-varies']} />
      </section>

      <section className={PANEL} aria-label="Layers and wound beds">
        <h2 className="text-base font-semibold text-white">What the drawings show</h2>
        <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
          <dl className="space-y-1.5 text-sm">
            {SKIN_LAYERS.map((l) => (
              <div key={l.id}>
                <dt className="font-semibold text-slate-100">{l.linkId ? <LinkedText text={`[[${l.linkId}|${l.label}]]`} graph={graph} /> : l.label}</dt>
                <dd className="leading-relaxed text-slate-300">{l.note}</dd>
              </div>
            ))}
          </dl>
          <dl className="space-y-1.5 text-sm">
            {(Object.keys(WOUND_BEDS) as BedId[]).map((b) => (
              <div key={b}>
                <dt className="flex items-center gap-1.5 font-semibold text-slate-100">
                  <span className="h-3 w-3 shrink-0 rounded-sm border border-slate-500" style={{ background: WOUND_BEDS[b].color }} aria-hidden />{WOUND_BEDS[b].label}
                </dt>
                <dd className="leading-relaxed text-slate-300">{WOUND_BEDS[b].meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ page */

export default function WoundStagingTrainer() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('stage');
  const [tally, setTally] = useState<Tally>(EMPTY_TALLY);

  useEffect(() => {
    try { setTally(parseTally(window.localStorage.getItem(STORAGE_KEY))); } catch { /* storage unavailable: start empty */ }
  }, []);

  const update = (next: Tally) => {
    setTally(next);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing or a full store: the tally is not kept */ }
  };

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-6xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Wound and pressure-injury staging trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Read a description and a schematic cross-section of a wound, then decide what it is and how deep it goes. Background: [[cond.pressure-injury]], [[proc.wound-assessment]] and [[anat.skin-overview]]." graph={graph} />
          </p>
          <p role="note" className="mt-2 rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-sm text-amber-100">{BANNER}</p>
          <p className="mt-1.5 max-w-3xl text-xs leading-snug text-slate-400">{SCOPE_NOTE}</p>
        </header>

        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Trainer sections">
          {MODES.map((m) => (
            <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label}</Button>
          ))}
        </nav>

        <div className="mt-4">
          {mode === 'stage' && <Staging onResult={(r) => update(addStagingResult(tally, r))} />}
          {mode === 'prevent' && <Prevention onResult={(r) => update(addPreventionResult(tally, r))} />}
          {mode === 'reference' && <Reference />}
        </div>

        <section className={`${PANEL} mt-4 text-sm`} aria-label="Practice record">
          <h2 className="text-sm font-semibold text-white">Your practice on this device</h2>
          <p className="mt-1 text-slate-300">
            Wounds checked: {tally.stagingCases} ({tally.stagingPoints} of {tally.stagingCases * MAX_CASE_POINTS} points). Patients checked: {tally.preventionPatients} ({tally.preventionPoints} of {tally.preventionPatients * RISK_FACTORS.length} decisions right).
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button variant="outline" disabled={tally.stagingCases + tally.preventionPatients === 0} onClick={() => update({ ...EMPTY_TALLY })}>Clear this record</Button>
            <span className="text-xs text-slate-400">Kept only in this browser. Nothing is sent anywhere.</span>
          </div>
        </section>

        <NodeChips ids={RELATED_IDS} graph={graph} label="Read next" />

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
          <p>Education only. This trainer does not replace a validated risk-assessment tool, a wound specialist or local wound-care policy.</p>
          <p className="mt-1">Stage definitions are paraphrased and simplified from:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {SOURCE_IDS.map((id) => (SOURCE_BY_ID[id] ? <li key={id}>{SOURCE_BY_ID[id].by}. {SOURCE_BY_ID[id].title}. {SOURCE_BY_ID[id].where}.</li> : null))}
          </ul>
        </footer>
      </div>
    </div>
  );
}

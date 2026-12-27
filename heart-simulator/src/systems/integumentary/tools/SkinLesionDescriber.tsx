'use client';

import React, { useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  BLANCHING, DEFAULT_TONE, DISTRIBUTIONS, EMPTY_ANSWER, EMPTY_PICKS, EMPTY_RECORD, FIXED_COLORS, LESIONS, LESION_BY_ID, NO_DIAGNOSIS_NOTE,
  QUIZ_ITEMS, RELATED_IDS, SENTENCE_EXERCISES, SENTENCE_SLOTS, SIZE_CONVENTION_NOTE, SIZE_CUTOFF_ALT_MM, SIZE_CUTOFF_MM, SIZE_FAMILIES,
  SIZE_SLIDER_MAX_MM, SIZE_SLIDER_MIN_MM, SKIN_TONES, SOURCE_IDS, STORAGE_KEY, TEACHING_BANNER, TONE_BY_ID,
  answerComplete, assembleSentence, checkSentence, colorNote, conventionsDisagree, drawingDescription, lesionColor, mixHex, modelSentence,
  parseRecord, picksComplete, pressResult, pressedColor, quizDrawingDescription, quizOrder, scoreItem, scoreQuiz, termForSize, termOptions,
  updateRecord,
  type BlanchingId, type DistributionId, type ItemScore, type Lesion, type LesionId, type PracticeRecord, type QuizAnswer, type SentencePicks,
  type SizeFamily, type SkinToneId, type SlotId,
} from '../lib/skinLesion';

const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3 sm:p-4';
const CARD = 'rounded-lg border border-slate-700 bg-slate-900/60 p-3';
const H3 = 'text-xs uppercase tracking-wider text-slate-400';
const TOUCH = 'touch:min-h-[44px]';

// fixed drawing colors of the layers under the epidermis (the same on every skin tone: they hold no melanin)
const C_BG = '#0f172a';
const C_DERMIS = '#c9958a';
const C_FAT = '#dcc06a';
const C_MASS = '#a56c63';
const C_EDEMA = '#ecd2ca';
const C_BLOOD_DEEP = '#b0202a';
const C_LABEL_DARK = '#1e293b';

type Mode = 'explore' | 'quiz' | 'describe';
const MODES: { id: Mode; label: string }[] = [
  { id: 'explore', label: 'Explore' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'describe', label: 'Describe a rash' },
];

/* ------------------------------------------------------------------------------------------------------------------
 * Drawings (original schematics drawn for this page; not photographs, not to anatomical scale)
 * ---------------------------------------------------------------------------------------------------------------- */

const SURFACE_Y = 34, EPI_BOTTOM = 44, DERMIS_BOTTOM = 76, CX = 112;

/** The lesion cut through: epidermis (in the chosen tone), dermis and fat */
function CrossSection({ lesion, tone, pressed }: { lesion: Lesion; tone: SkinToneId; pressed: boolean }) {
  const t = TONE_BY_ID[tone];
  const { profile, widthMm, color } = lesion.drawing;
  const c = pressed ? pressedColor(color, tone) : lesionColor(color, tone);
  const small = widthMm < SIZE_CUTOFF_MM;
  const basal = mixHex(t.skin, '#000000', 0.3);
  const dome = (w: number, h: number) => `M${CX - w / 2} ${SURFACE_Y}Q${CX} ${SURFACE_Y - 2 * h} ${CX + w / 2} ${SURFACE_Y}Z`;
  /**
   * Redness is blood in widened vessels of the upper dermis: the epidermis has no blood vessels. The vessels are drawn
   * in the dermis (the same red on every skin tone, and emptied by pressure); the color seen through the epidermis is
   * the tone's own.
   */
  const erythema = (x: number, w: number) => (<>
    <rect x={x - w / 2} y={EPI_BOTTOM} width={w} height={7} rx={3} fill={C_BLOOD_DEEP} opacity={pressed ? 0.12 : 0.6} />
    <rect x={x - w / 2} y={SURFACE_Y} width={w} height={EPI_BOTTOM - SURFACE_Y - 1.5} fill={pressed ? pressedColor('redness', tone) : lesionColor('redness', tone)} opacity={0.4} />
  </>);
  /**
   * A pocket of fluid inside the epidermis: its upper part is lifted as the roof (thinner at the top) and its lowest
   * part stays as the floor, so the fluid never lies on top of an intact epidermis.
   */
  const pocket = (w: number, h: number, fill: string) => {
    const floor = EPI_BOTTOM - 3;
    const top = SURFACE_Y - h + Math.max(2, Math.min(4, h * 0.25));
    const inner = w - 6;
    return (<>
      <path d={dome(w, h)} fill={t.skin} />
      <path d={`M${CX - inner / 2} ${floor}Q${CX} ${2 * top - floor} ${CX + inner / 2} ${floor}Z`} fill={fill} />
    </>);
  };
  let over: React.ReactNode = null;
  switch (profile) {
    case 'flat': {
      const w = small ? 20 : 110;
      over = color === 'redness' ? erythema(CX, w) : <rect x={CX - w / 2} y={SURFACE_Y} width={w} height={EPI_BOTTOM - SURFACE_Y} fill={c} />;
      break;
    }
    case 'dome':
      over = (<>
        <rect x={CX - 11} y={SURFACE_Y} width={22} height={EPI_BOTTOM - SURFACE_Y + 4} rx={3} fill={c} />
        <path d={dome(22, 9)} fill={c} />
      </>);
      break;
    case 'plateau':
      over = (<>
        <rect x={CX - 55} y={SURFACE_Y} width={110} height={EPI_BOTTOM - SURFACE_Y + 5} rx={3} fill={c} />
        <path d={`M${CX - 55} ${SURFACE_Y}q2 -8 9 -8h92q7 0 9 8z`} fill={c} />
      </>);
      break;
    case 'deep-dome':
      over = (<>
        <path d={dome(64, 7)} fill={t.skin} />
        <ellipse cx={CX} cy={62} rx={27} ry={21} fill={C_MASS} stroke="#7c4a43" strokeWidth={1} />
      </>);
      break;
    case 'fluid-dome':
      over = small ? pocket(24, 9, c) : pocket(100, 17, c);
      break;
    case 'pus-dome':
      over = (<>
        {erythema(CX, 40)}
        {pocket(24, 9, c)}
      </>);
      break;
    case 'wheal':
      over = (<>
        {erythema(CX - 59, 14)}
        {erythema(CX + 59, 14)}
        <ellipse cx={CX} cy={EPI_BOTTOM + 7} rx={50} ry={7} fill={C_EDEMA} />
        <path d={dome(104, 6)} fill={mixHex(t.skin, '#ffffff', 0.22)} />
        <rect x={CX - 52} y={SURFACE_Y} width={104} height={EPI_BOTTOM - SURFACE_Y - 1.5} fill={mixHex(t.skin, '#ffffff', 0.22)} />
      </>);
      break;
    case 'flakes':
      over = (
        <g fill={c} stroke="#94a3b8" strokeWidth={0.5}>
          {[-44, -26, -8, 10, 28, 46].map((dx, i) => (
            <path key={dx} d={`M${CX + dx - 7} ${SURFACE_Y}l12 ${i % 2 ? -5 : -3}l2 2l-11 ${i % 2 ? 4 : 2.5}z`} />
          ))}
        </g>
      );
      break;
    case 'crust':
      over = (<>
        <rect x={CX - 20} y={SURFACE_Y} width={40} height={3} fill={FIXED_COLORS.woundBed} />
        <path d={`M${CX - 24} ${SURFACE_Y + 1}q2 -9 10 -7q5 -5 11 -1q7 -4 12 1q9 -1 9 7z`} fill={c} stroke={mixHex(c, '#000000', 0.35)} strokeWidth={0.8} />
      </>);
      break;
    case 'shallow-loss':
      over = (<>
        <rect x={CX - 36} y={SURFACE_Y - 1} width={72} height={EPI_BOTTOM - SURFACE_Y - 1} fill={C_BG} />
        <rect x={CX - 36} y={EPI_BOTTOM - 2.5} width={72} height={2.5} fill={c} />
      </>);
      break;
    case 'deep-loss':
      over = (<>
        <path d={`M${CX - 32} ${SURFACE_Y - 1}L${CX - 21} 62Q${CX} 69 ${CX + 21} 62L${CX + 32} ${SURFACE_Y - 1}Z`} fill={C_BG} />
        <path d={`M${CX - 21} 62Q${CX} 69 ${CX + 21} 62`} fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" />
      </>);
      break;
    case 'dots':
      over = (
        <g fill={C_BLOOD_DEEP}>
          {[-30, -14, 2, 17, 33].map((dx, i) => <circle key={dx} cx={CX + dx} cy={EPI_BOTTOM + 4 + (i % 2) * 3} r={2} />)}
        </g>
      );
      break;
  }
  return (
    <svg viewBox="0 0 200 100" className="block h-auto w-full" aria-hidden focusable="false">
      <rect x={0} y={0} width={200} height={100} rx={6} fill={C_BG} />
      <rect x={0} y={DERMIS_BOTTOM} width={200} height={100 - DERMIS_BOTTOM - 4} fill={C_FAT} />
      <rect x={0} y={EPI_BOTTOM} width={200} height={DERMIS_BOTTOM - EPI_BOTTOM} fill={C_DERMIS} />
      <rect x={0} y={SURFACE_Y} width={200} height={EPI_BOTTOM - SURFACE_Y} fill={t.skin} />
      <rect x={0} y={EPI_BOTTOM - 1.5} width={200} height={1.5} fill={basal} />
      {over}
      <text x={4} y={SURFACE_Y - 5} fontSize={7.5} fill="#cbd5e1">epidermis</text>
      <text x={4} y={63} fontSize={7.5} fill={C_LABEL_DARK}>dermis</text>
      <text x={4} y={89} fontSize={7.5} fill={C_LABEL_DARK}>fat</text>
    </svg>
  );
}

const SPOTS: [number, number][] = [[58, 34], [104, 26], [152, 38], [84, 66], [136, 68]];
const DOTS: [number, number][] = [[40, 22], [66, 40], [92, 20], [118, 38], [146, 24], [170, 44], [56, 62], [84, 74], [110, 60], [136, 76], [160, 64], [124, 18], [74, 54], [150, 50]];
const FLAKES: [number, number, number][] = [[52, 26, 10], [78, 40, -20], [104, 24, 30], [130, 42, -8], [156, 28, 16], [66, 62, -30], [94, 58, 12], [120, 68, -14], [148, 60, 24], [108, 44, 0], [84, 22, 40], [138, 20, -24]];

/** The lesion from above, on the chosen skin tone, with a 1 cm scale bar */
function SurfaceView({ lesion, tone, pressed }: { lesion: Lesion; tone: SkinToneId; pressed: boolean }) {
  const t = TONE_BY_ID[tone];
  const { profile, widthMm, color } = lesion.drawing;
  const c = pressed ? pressedColor(color, tone) : lesionColor(color, tone);
  const ppm = widthMm <= 5 ? 4 : widthMm <= 15 ? 3 : 1.6;
  const r = (widthMm * ppm) / 2;
  const shade = mixHex(t.skin, '#000000', 0.35);
  const lift = mixHex(t.skin, '#ffffff', 0.25);
  const ink = tone === 'light' || tone === 'medium' ? C_LABEL_DARK : '#f1f5f9';
  const at: [number, number][] = widthMm <= 5 ? SPOTS : profile === 'fluid-dome' ? [[46, 40], [102, 54], [158, 38]] : [[104, 46]];
  const one = (x: number, y: number, k: number): React.ReactNode => {
    switch (profile) {
      case 'flat': return <ellipse key={k} cx={x} cy={y} rx={r} ry={r * 0.85} fill={c} />;
      case 'dome': return (<g key={k}>
        <circle cx={x + 1} cy={y + 1.5} r={r} fill={shade} />
        <circle cx={x} cy={y} r={r} fill={c} />
        <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#ffffff" opacity={0.3} />
      </g>);
      case 'plateau': return (<g key={k}>
        <ellipse cx={x + 1.5} cy={y + 2} rx={r} ry={r * 0.7} fill={shade} />
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.7} fill={c} stroke={mixHex(c, '#000000', 0.3)} strokeWidth={1.2} />
      </g>);
      case 'deep-dome': return (<g key={k}>
        <ellipse cx={x + 3} cy={y + 4} rx={r * 1.1} ry={r} fill={shade} />
        <circle cx={x} cy={y} r={r} fill={mixHex(t.skin, '#ffffff', 0.1)} />
        <ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.35} ry={r * 0.22} fill="#ffffff" opacity={0.3} />
      </g>);
      case 'fluid-dome': return (<g key={k}>
        <circle cx={x + 1.2} cy={y + 1.8} r={r} fill={shade} />
        <circle cx={x} cy={y} r={r} fill={c} stroke={mixHex(t.skin, '#000000', 0.2)} strokeWidth={1} />
        <ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.3} ry={r * 0.18} fill="#ffffff" opacity={0.85} />
      </g>);
      case 'pus-dome': return (<g key={k}>
        {/* the pustule itself is `widthMm` across; the red ring is the inflamed skin round it */}
        <circle cx={x} cy={y} r={r * 1.6} fill={t.redness} />
        <circle cx={x} cy={y} r={r} fill={c} />
        <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.25} fill="#ffffff" opacity={0.5} />
      </g>);
      case 'wheal': {
        // q scales the irregular outline so that its greatest diameter is `widthMm` on the scale bar
        const q = r / 1.5;
        return (<g key={k}>
          <path d={`M${x - q * 1.5} ${y}q${q * 0.2} ${-q * 1.2} ${q * 1.3} ${-q}q${q * 1.4} ${-q * 0.3} ${q * 1.7} ${q * 0.8}q${q * 0.2} ${q * 1.2} ${-q * 1.4} ${q * 1.1}q${-q * 1.4} ${q * 0.3} ${-q * 1.6} ${-q * 0.9}z`} fill={c} />
          <ellipse cx={x} cy={y} rx={q * 1.05} ry={q * 0.6} fill={lift} />
        </g>);
      }
      case 'flakes': return (
        <g key={k} fill={c} stroke="#94a3b8" strokeWidth={0.6}>
          {FLAKES.map(([fx, fy, rot], i) => <path key={i} d="M-5 -2l7 -1l4 3l-6 3l-6 -1z" transform={`translate(${fx} ${fy}) rotate(${rot})`} />)}
        </g>
      );
      case 'crust': return (<g key={k}>
        <path d={`M${x - r} ${y}q${-r * 0.1} ${-r * 0.8} ${r * 0.7} ${-r * 0.8}q${r * 0.5} ${-r * 0.4} ${r * 0.9} ${r * 0.1}q${r * 0.7} ${r * 0.2} ${r * 0.4} ${r * 0.9}q${-r * 0.2} ${r * 0.7} ${-r} ${r * 0.5}q${-r * 0.9} ${r * 0.1} ${-r} ${-r * 0.7}z`} fill={c} stroke={mixHex(c, '#000000', 0.4)} strokeWidth={1} />
        <g fill={mixHex(c, '#000000', 0.3)}><circle cx={x - 4} cy={y - 3} r={1.5} /><circle cx={x + 5} cy={y + 2} r={1.8} /><circle cx={x - 1} cy={y + 6} r={1.2} /></g>
      </g>);
      case 'shallow-loss': return (<g key={k}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.72} fill={c} stroke={lift} strokeWidth={1.2} strokeDasharray="3 2" />
        <ellipse cx={x - r * 0.3} cy={y - r * 0.3} rx={r * 0.35} ry={r * 0.12} fill="#ffffff" opacity={0.55} />
      </g>);
      case 'deep-loss': return (<g key={k}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.8} fill={shade} />
        <ellipse cx={x} cy={y + 1} rx={r * 0.8} ry={r * 0.62} fill={mixHex(c, '#000000', 0.45)} />
        <ellipse cx={x} cy={y + 2.5} rx={r * 0.52} ry={r * 0.36} fill={c} />
      </g>);
      case 'dots': return null;
    }
  };
  return (
    <svg viewBox="0 0 200 100" className="block h-auto w-full" aria-hidden focusable="false">
      <rect x={0} y={0} width={200} height={100} rx={6} fill={t.skin} />
      {profile === 'dots'
        ? <g fill={c}>{DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={r * 0.6} />)}</g>
        : at.map(([x, y], i) => one(x, y, i))}
      <path d={`M8 92h${10 * ppm}M8 89v6M${8 + 10 * ppm} 89v6`} stroke={ink} strokeWidth={1.2} fill="none" />
      <text x={12 + 10 * ppm} y={95} fontSize={7.5} fill={ink}>1 cm</text>
    </svg>
  );
}

/** Both views, as one labelled figure. `alt` is the full text alternative */
function LesionFigure({ lesion, tone, pressed, alt }: { lesion: Lesion; tone: SkinToneId; pressed: boolean; alt: string }) {
  return (
    <div role="img" aria-label={alt} className="grid gap-2 min-[480px]:grid-cols-2">
      <div>
        <SurfaceView lesion={lesion} tone={tone} pressed={pressed} />
        <p className="mt-1 text-[11px] text-slate-400" aria-hidden>From above</p>
      </div>
      <div>
        <CrossSection lesion={lesion} tone={tone} pressed={pressed} />
        <p className="mt-1 text-[11px] text-slate-400" aria-hidden>Cut through (schematic, not to scale)</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Shared controls
 * ---------------------------------------------------------------------------------------------------------------- */

interface ChoiceOption<T extends string> { id: T; label: string; hint?: string }

/** One question as a group of native radio buttons. After checking it is locked and marks right and wrong in words */
function Choice<T extends string>({ legend, options, value, onChange, correct, locked }: {
  legend: string; options: ChoiceOption<T>[]; value: T | null; onChange: (v: T) => void; correct?: T; locked?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-semibold text-white">{legend}</legend>
      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
        {options.map((o) => {
          const chosen = value === o.id;
          const isRight = locked && correct === o.id;
          const isWrong = locked && chosen && correct !== o.id;
          const tone = isRight ? 'border-emerald-400/70 bg-emerald-500/10' : isWrong ? 'border-rose-400/70 bg-rose-500/10' : chosen ? 'border-sky-400/70 bg-sky-500/10' : 'border-slate-600';
          return (
            <label key={o.id} className={`flex ${TOUCH} cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-sm text-slate-200 focus-within:ring-2 focus-within:ring-sky-400 ${tone}`}>
              <input type="radio" name={name} value={o.id} checked={chosen} disabled={locked} onChange={() => onChange(o.id)} className="mt-0.5 h-4 w-4 shrink-0 accent-sky-500" />
              <span className="min-w-0">
                <span className="block">{o.label}{isRight ? ' (correct answer)' : isWrong ? ' (your answer, not correct)' : ''}</span>
                {o.hint && <span className="block text-[11px] leading-snug text-slate-400">{o.hint}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function ToneSelector({ tone, setTone }: { tone: SkinToneId; setTone: (t: SkinToneId) => void }) {
  const name = useId();
  const t = TONE_BY_ID[tone];
  return (
    <section className={PANEL} aria-label="Skin tone">
      <fieldset>
        <legend className="text-sm font-semibold text-white">Skin tone of the drawings</legend>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {SKIN_TONES.map((s) => (
            <label key={s.id} className={`flex ${TOUCH} cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-sm text-slate-200 focus-within:ring-2 focus-within:ring-sky-400 ${tone === s.id ? 'border-sky-400/70 bg-sky-500/10' : 'border-slate-600'}`}>
              <input type="radio" name={name} value={s.id} checked={tone === s.id} onChange={() => setTone(s.id)} className="h-4 w-4 shrink-0 accent-sky-500" />
              <span className="h-4 w-4 shrink-0 rounded-full border border-slate-400" style={{ background: s.skin }} aria-hidden />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <dl className="mt-3 grid gap-2 text-[13px] leading-relaxed sm:grid-cols-3" aria-live="polite">
        <div>
          <dt className={H3}>Inflammation looks</dt>
          <dd className="mt-0.5 text-slate-200">
            <span className="mr-1.5 inline-block h-3 w-3 rounded-sm border border-slate-500 align-middle" style={{ background: t.redness }} aria-hidden />
            {t.rednessWords}. {t.rednessNote}
          </dd>
        </div>
        <div>
          <dt className={H3}>Pigment change</dt>
          <dd className="mt-0.5 text-slate-200">
            <span className="mr-1.5 inline-block h-3 w-3 rounded-sm border border-slate-500 align-middle" style={{ background: t.pigment }} aria-hidden />
            {t.pigmentNote}
          </dd>
        </div>
        <div>
          <dt className={H3}>Blanching</dt>
          <dd className="mt-0.5 text-slate-200">{t.blanchNote}</dd>
        </div>
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Explore
 * ---------------------------------------------------------------------------------------------------------------- */

const PRESS_WORDS: Record<BlanchingId, string> = {
  'blanches': 'The color fades under the glass and returns when you lift it: blood inside widened vessels has been pushed aside.',
  'does-not-blanch': 'The color stays under the glass: it is blood or pigment lying in the skin itself.',
  'not-useful': 'Nothing changes, and nothing was expected to: this finding is not color from blood. Pressing may hurt or break a blister, so it is not done here.',
};

function SizeWords() {
  const [family, setFamily] = useState<SizeFamily>('flat');
  const [size, setSize] = useState(6);
  const sliderId = useId();
  const term = LESION_BY_ID[termForSize(family, size)];
  const alt = LESION_BY_ID[termForSize(family, size, SIZE_CUTOFF_ALT_MM)];
  return (
    <section className={PANEL} aria-label="Size words">
      <h2 className="text-base font-semibold text-white">The same lesion at different sizes</h2>
      <p className="mt-1 text-[13px] leading-relaxed text-slate-300">Pick what the lesion is made of, then change its size. The word switches at the cut-off.</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Choice<SizeFamily> legend="What is it?" options={SIZE_FAMILIES.map((f) => ({ id: f.id, label: f.label }))} value={family} onChange={setFamily} />
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor={sliderId} className="text-sm font-semibold text-white">Greatest diameter</label>
            <span className="text-sm tabular-nums text-white">{size} mm</span>
          </div>
          <input
            id={sliderId} type="range" min={SIZE_SLIDER_MIN_MM} max={SIZE_SLIDER_MAX_MM} step={1} value={size}
            onChange={(e) => setSize(Number(e.target.value))} aria-valuetext={`${size} millimeters: ${term.term}`} className="h-6 w-full accent-sky-500 touch:h-10"
          />
          <div className="relative h-4 text-[10px] text-slate-400" aria-hidden>
            <span className="absolute left-0">{SIZE_SLIDER_MIN_MM} mm</span>
            <span className="absolute -translate-x-1/2" style={{ left: `${((SIZE_CUTOFF_MM - SIZE_SLIDER_MIN_MM) / (SIZE_SLIDER_MAX_MM - SIZE_SLIDER_MIN_MM)) * 100}%` }}>| {SIZE_CUTOFF_MM} mm</span>
            <span className="absolute right-0">{SIZE_SLIDER_MAX_MM} mm</span>
          </div>
          <p className="mt-2 rounded-lg border border-sky-400/50 bg-sky-500/10 px-3 py-2 text-sm text-slate-100" role="status">
            At {size} mm this is a <strong className="text-white">{term.term.toLowerCase()}</strong>.
            {conventionsDisagree(size) && alt.id !== term.id && ` A textbook that uses a ${SIZE_CUTOFF_ALT_MM} mm cut-off would call it a ${alt.term.toLowerCase()}: write "${size} mm" as well as the word.`}
          </p>
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-slate-400">{SIZE_CONVENTION_NOTE}</p>
    </section>
  );
}

function Explore({ tone }: { tone: SkinToneId }) {
  const graph = useGraph();
  const [id, setId] = useState<LesionId>('macule');
  const [pressed, setPressed] = useState(false);
  const lesion = LESION_BY_ID[id];
  const press = pressResult(lesion.drawing.color);
  const group = (kind: Lesion['kind'], label: string) => (
    <div role="group" aria-label={label}>
      <h3 className={H3}>{label}</h3>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {LESIONS.filter((l) => l.kind === kind).map((l) => (
          <Button key={l.id} variant="outline" active={id === l.id} aria-pressed={id === l.id} onClick={() => { setId(l.id); setPressed(false); }} className={TOUCH}>
            {l.term}
          </Button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="space-y-4">
      <section className={PANEL} aria-label="Lesion terms">
        <div className="space-y-3">
          {group('primary', 'Primary lesions (the first change)')}
          {group('secondary', 'Secondary changes (what happens next)')}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div>
            <LesionFigure lesion={lesion} tone={tone} pressed={pressed} alt={drawingDescription(id, tone)} />
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Button variant="outline" active={pressed} aria-pressed={pressed} onClick={() => setPressed((p) => !p)} className={`${TOUCH} whitespace-normal`}>
                {pressed ? 'Lift the glass' : 'Press with a clear glass'}
              </Button>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-300" role="status">
              {pressed ? PRESS_WORDS[press] : colorNote(lesion.drawing.color, tone)}
            </p>
          </div>
          <div className="min-w-0 space-y-3 text-[13px] leading-relaxed">
            <div>
              <h2 className="text-lg font-semibold text-white">{lesion.term}</h2>
              <p className="text-[11px] uppercase tracking-wider text-slate-400">{lesion.kind} · plural: {lesion.plural} · deepest layer drawn: {lesion.layer}</p>
              <p className="mt-1.5 text-sm text-slate-200">{lesion.definition}</p>
            </div>
            <div><h3 className={H3}>Size rule</h3><p className="mt-0.5 text-slate-200">{lesion.sizeRule}</p></div>
            <div><h3 className={H3}>How to tell at the bedside</h3><p className="mt-0.5 text-slate-200">{lesion.howToTell}</p></div>
            <div>
              <h3 className={H3}>Often confused with</h3>
              <p className="mt-0.5 text-slate-200">{lesion.contrast}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {lesion.confusedWith.map((c) => (
                  <Button key={c} variant="outline" onClick={() => { setId(c); setPressed(false); }} className={TOUCH} aria-label={`Show ${LESION_BY_ID[c].term}`}>
                    {LESION_BY_ID[c].term}
                  </Button>
                ))}
              </div>
            </div>
            {lesion.linkId && graph.nodes[lesion.linkId] && (
              <p className="text-slate-300">Read more: <NodeLink id={lesion.linkId} graph={graph}>{graph.nodes[lesion.linkId].title}</NodeLink></p>
            )}
          </div>
        </div>
      </section>

      <SizeWords />

      <section className={PANEL} aria-label="Distribution and blanching words">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h2 className="text-base font-semibold text-white">Distribution words</h2>
            <dl className="mt-2 space-y-2 text-[13px] leading-relaxed">
              {DISTRIBUTIONS.map((d) => (<div key={d.id}><dt className="font-semibold text-slate-100">{d.label}</dt><dd className="text-slate-300">{d.meaning}</dd></div>))}
            </dl>
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Blanching</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-300">Press a clear glass or a finger on the color and watch what it does.</p>
            <dl className="mt-2 space-y-2 text-[13px] leading-relaxed">
              {BLANCHING.map((b) => (<div key={b.id}><dt className="font-semibold text-slate-100">{b.label}</dt><dd className="text-slate-300">{b.meaning}</dd></div>))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Quiz
 * ---------------------------------------------------------------------------------------------------------------- */

function readRecord(): PracticeRecord {
  try { return parseRecord(window.localStorage.getItem(STORAGE_KEY)); } catch { return EMPTY_RECORD; }
}
function writeRecord(rec: PracticeRecord) {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rec)); } catch { /* private browsing or a full store: the score is simply not kept */ }
}

const yesNo = (ok: boolean) => (ok ? 'Correct.' : 'Not quite.');

function Quiz({ tone }: { tone: SkinToneId }) {
  const [order, setOrder] = useState<number[] | null>(null);
  const [pos, setPos] = useState(0);
  const [answer, setAnswer] = useState<QuizAnswer>(EMPTY_ANSWER);
  const [checked, setChecked] = useState(false);
  const [scores, setScores] = useState<ItemScore[]>([]);
  const [record, setRecord] = useState<PracticeRecord>(EMPTY_RECORD);
  useEffect(() => { setRecord(readRecord()); }, []);

  const start = () => { setOrder(quizOrder(Date.now())); setPos(0); setAnswer(EMPTY_ANSWER); setChecked(false); setScores([]); };

  if (!order) {
    return (
      <section className={PANEL} aria-label="Quiz">
        <h2 className="text-base font-semibold text-white">Name what you see</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-300">
          {QUIZ_ITEMS.length} synthetic findings, some drawn and some described. For each one choose the term, the distribution word and
          what pressing on it would show. One point for each part.
        </p>
        {record.quizzesFinished > 0 && <p className="mt-2 text-sm text-slate-300">Your best so far: {record.bestPercent}% ({record.quizzesFinished} finished).</p>}
        <Button variant="outline" active onClick={start} className={`mt-3 ${TOUCH}`}>Start the quiz</Button>
      </section>
    );
  }

  if (pos >= order.length) {
    const total = scoreQuiz(scores);
    return (
      <section className={PANEL} aria-label="Quiz result">
        <h2 className="text-base font-semibold text-white">Quiz finished</h2>
        <div role="status" className="mt-2 space-y-1 text-sm text-slate-200">
          <p><span className="text-2xl font-semibold tabular-nums text-white">{total.points}</span> of {total.max} points ({total.percent}%).</p>
          <p>Terms: {total.termCorrect} of {total.items} · Distribution: {total.distributionCorrect} of {total.items} · Blanching: {total.blanchingCorrect} of {total.items}</p>
          <p className="text-slate-300">Best so far: {record.bestPercent}% ({record.quizzesFinished} finished).</p>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{NO_DIAGNOSIS_NOTE}</p>
        <Button variant="outline" active onClick={start} className={`mt-3 ${TOUCH}`}>Start again in a new order</Button>
      </section>
    );
  }

  const item = QUIZ_ITEMS[order[pos]];
  const lesion = LESION_BY_ID[item.lesion];
  const result = scoreItem(item, answer);
  const check = () => { if (!checked && answerComplete(answer)) setChecked(true); };
  const next = () => {
    const all = scores.concat([result]);
    setScores(all);
    if (pos + 1 >= order.length) {
      const rec = updateRecord(readRecord(), scoreQuiz(all).percent);
      writeRecord(rec);
      setRecord(rec);
    }
    setPos(pos + 1); setAnswer(EMPTY_ANSWER); setChecked(false);
  };
  const running = scoreQuiz(scores);

  return (
    <section className={PANEL} aria-label="Quiz question">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Finding {pos + 1} of {order.length}</h2>
        <span className="text-sm tabular-nums text-slate-300">{running.points} of {running.max} points so far</span>
      </div>

      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          {item.shownAs === 'drawing' ? (
            <>
              <LesionFigure lesion={lesion} tone={tone} pressed={false} alt={quizDrawingDescription(item, tone)} />
              <details className={CARD}>
                <summary className="cursor-pointer text-sm text-slate-200">Read the finding in words instead</summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-200">{item.finding}</p>
              </details>
            </>
          ) : (
            <div className={CARD}>
              <h3 className={H3}>What you see and feel</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-100">{item.finding}</p>
            </div>
          )}
          <div className={CARD}>
            <h3 className={H3}>Where it is</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-100">{item.where}</p>
          </div>
        </div>

        <form className="min-w-0 space-y-4" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <Choice<LesionId>
            legend="1. Which term fits?" value={answer.term} correct={item.lesion} locked={checked}
            options={termOptions(item).map((t) => ({ id: t, label: LESION_BY_ID[t].term }))}
            onChange={(v) => setAnswer({ ...answer, term: v })}
          />
          <Choice<DistributionId>
            legend="2. Which distribution word fits?" value={answer.distribution} correct={item.distribution} locked={checked}
            options={DISTRIBUTIONS.map((d) => ({ id: d.id, label: d.label }))}
            onChange={(v) => setAnswer({ ...answer, distribution: v })}
          />
          <Choice<BlanchingId>
            legend="3. What would pressing on it show?" value={answer.blanching} correct={item.blanching} locked={checked}
            options={BLANCHING.map((b) => ({ id: b.id, label: b.label, hint: b.meaning }))}
            onChange={(v) => setAnswer({ ...answer, blanching: v })}
          />
          {!checked && (
            <div>
              <Button type="submit" variant="outline" active disabled={!answerComplete(answer)} className={TOUCH}>Check my answers</Button>
              {!answerComplete(answer) && <p className="mt-1 text-[11px] text-slate-400">Answer all three parts to check.</p>}
            </div>
          )}
        </form>
      </div>

      {checked && (
        <div className="mt-4 rounded-lg border border-sky-400/50 bg-sky-500/10 p-3 text-sm leading-relaxed text-slate-100" role="status">
          <p className="font-semibold text-white">{result.points} of {result.max} for this finding. The term is {lesion.term.toLowerCase()}.</p>
          <ul className="mt-1.5 space-y-1.5">
            <li><strong>Term. {yesNo(result.term)}</strong> {item.termWhy}</li>
            <li><strong>Distribution. {yesNo(result.distribution)}</strong> {item.distributionWhy}</li>
            <li><strong>Blanching. {yesNo(result.blanching)}</strong> {item.blanchingWhy} {TONE_BY_ID[tone].blanchNote}</li>
          </ul>
          <Button variant="outline" active onClick={next} className={`mt-3 ${TOUCH}`}>{pos + 1 >= order.length ? 'See my result' : 'Next finding'}</Button>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Describe a rash: assemble one sentence
 * ---------------------------------------------------------------------------------------------------------------- */

function Describe() {
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<SentencePicks>(EMPTY_PICKS);
  const [checked, setChecked] = useState(false);
  const ex = SENTENCE_EXERCISES[index];
  const result = checkSentence(ex, picks);
  const open = (i: number) => { setIndex(i); setPicks(EMPTY_PICKS); setChecked(false); };
  const pick = (slot: SlotId, id: string) => setPicks({ ...picks, [slot]: id });
  return (
    <section className={PANEL} aria-label="Describe a rash">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Build the sentence: exercise {index + 1} of {SENTENCE_EXERCISES.length}</h2>
        <span className="text-[11px] text-slate-400">Synthetic patient · skin tone: {TONE_BY_ID[ex.tone].label.toLowerCase()}</span>
      </div>
      <div className={`${CARD} mt-3`}>
        <h3 className={H3}>What you find</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-100">{ex.findings}</p>
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-slate-300">
        A useful description runs in a fixed order: distribution, the lesion and its size, color, any secondary change, then the site. Choose one piece for each part.
      </p>

      <form className="mt-3 space-y-4" onSubmit={(e) => { e.preventDefault(); if (picksComplete(picks)) setChecked(true); }}>
        {SENTENCE_SLOTS.map((slot, i) => (
          <div key={slot.id}>
            <Choice<string>
              legend={`${i + 1}. ${slot.label}`} value={picks[slot.id]} correct={ex.correct[slot.id]} locked={checked}
              options={ex.options[slot.id].map((o) => ({ id: o.id, label: o.label }))}
              onChange={(v) => pick(slot.id, v)}
            />
            <p className="mt-1 text-[11px] leading-snug text-slate-400">{slot.why}</p>
            {checked && <p className="mt-1 text-[13px] leading-relaxed text-slate-200"><strong>{yesNo(result.slots[slot.id])}</strong> {ex.why[slot.id]}</p>}
          </div>
        ))}

        <div className="rounded-lg border border-slate-600 bg-slate-950/50 p-3">
          <h3 className={H3}>Your sentence</h3>
          <p className="mt-1 text-base leading-relaxed text-white" aria-live="polite">{assembleSentence(ex, picks)}</p>
        </div>

        {!checked && (
          <div>
            <Button type="submit" variant="outline" active disabled={!picksComplete(picks)} className={TOUCH}>Check my sentence</Button>
            {!picksComplete(picks) && <p className="mt-1 text-[11px] text-slate-400">Choose one piece for each of the five parts to check.</p>}
          </div>
        )}
      </form>

      {checked && (
        <div className="mt-4 rounded-lg border border-sky-400/50 bg-sky-500/10 p-3 text-sm leading-relaxed text-slate-100" role="status">
          <p className="font-semibold text-white">{result.correctCount} of {result.total} parts right.</p>
          <p className="mt-1.5"><span className="text-slate-300">Model sentence:</span> {modelSentence(ex)}</p>
          <p className="mt-1.5 text-[13px] text-slate-300">{NO_DIAGNOSIS_NOTE}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" active onClick={() => open((index + 1) % SENTENCE_EXERCISES.length)} className={TOUCH}>
              {index + 1 < SENTENCE_EXERCISES.length ? 'Next exercise' : 'Back to the first exercise'}
            </Button>
            <Button variant="outline" onClick={() => open(index)} className={TOUCH}>Try this one again</Button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Page
 * ---------------------------------------------------------------------------------------------------------------- */

export default function SkinLesionDescriber() {
  const graph = useGraph();
  const [mode, setMode] = useState<Mode>('explore');
  const [tone, setTone] = useState<SkinToneId>(DEFAULT_TONE);
  const sources = SOURCE_IDS.map((s) => SOURCE_BY_ID[s]).filter(Boolean);
  return (
    // Space on a control must not also reach the simulator's play / pause shortcut
    <div className="h-full overflow-y-auto bg-cardiac-dark text-slate-200" onKeyDown={(e) => { if (e.key === ' ') e.stopPropagation(); }}>
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-5">
        <header>
          <h1 className="text-xl font-semibold text-white">Skin lesion describer</h1>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-300">
            Learn the words used to describe a rash: what the lesion is, how big, what color on this person&apos;s skin, where on the body,
            and whether the color fades under pressure. The drawings are schematic, not photographs.
          </p>
        </header>

        <p role="note" className="rounded-lg border border-amber-400/60 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
          {TEACHING_BANNER} {NO_DIAGNOSIS_NOTE}
        </p>

        <div role="group" aria-label="Mode" className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <Button key={m.id} variant="outline" active={mode === m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)} className={`${TOUCH} flex-1 whitespace-normal sm:flex-none`}>
              {m.label}
            </Button>
          ))}
        </div>

        {mode !== 'describe' && <ToneSelector tone={tone} setTone={setTone} />}

        {/* all three stay mounted so a quiz in progress survives a look at Explore */}
        <div hidden={mode !== 'explore'}><Explore tone={tone} /></div>
        <div hidden={mode !== 'quiz'}><Quiz tone={tone} /></div>
        <div hidden={mode !== 'describe'}><Describe /></div>

        <footer className="space-y-1 pb-4">
          <NodeChips ids={RELATED_IDS} graph={graph} label="Related pages" />
          <p className="text-[11px] leading-snug text-slate-500">
            Skin layers after {sources.map((s) => `${s.title} (${s.year})`).join(' · ')}. Lesion terms and size cut-offs follow common textbook
            usage, which varies; no single source is claimed for them. Colors are drawing choices, not measurements. Education only.
          </p>
        </footer>
      </div>
    </div>
  );
}

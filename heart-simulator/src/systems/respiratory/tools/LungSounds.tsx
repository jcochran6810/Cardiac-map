'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedText, NodeChips } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import {
  LUNG_SOUNDS, QUIZ_LENGTH, RATE_DEFAULT, RATE_MAX, RATE_MIN, SCENARIOS, SITES,
  audioAvailable, breathSchedule, breathTiming, buildQuiz, chestPoint, describeSchedule, findingText, lobesOf, lungAudio, lungSound, reviewExam,
  scenarioById, siteSchedule, sitesOf, typicalIE,
  type BreathTiming, type ChestView, type LobeId, type LungSoundId, type QuizItem, type ScenarioId, type SoundEvent,
} from '@/systems/respiratory/lib/lungSounds';

const STORE_KEY = 'cardiosim.resp.lungsounds';
/** breaths in the block that is drawn and, when playing, repeated */
const CYCLES = 2;
const NOTICE = 'Synthesized for teaching — real breath sounds vary; learn them at the bedside with a supervisor.';

type Tab = 'sounds' | 'chest' | 'quiz';
const TABS: { id: Tab; label: string }[] = [
  { id: 'sounds', label: 'Sounds' },
  { id: 'chest', label: 'Listen to a chest' },
  { id: 'quiz', label: 'Quiz' },
];

/** Space on a control must not also reach the simulator's play / pause shortcut */
const keepSpace = (e: React.KeyboardEvent) => { if (e.key === ' ') e.stopPropagation(); };

function readBest(): number | null {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const best = (JSON.parse(raw) as { best?: unknown }).best;
    return typeof best === 'number' && best >= 0 && best <= QUIZ_LENGTH ? best : null;
  } catch {
    return null;
  }
}
function writeBest(best: number) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify({ best }));
  } catch { /* private browsing or a full store: the score is simply not kept */ }
}

/* ------------------------------------------------------------------------------------------------------------------
 * The timing diagram: one sound's breaths drawn as time (left to right) against pitch (low to high)
 * ---------------------------------------------------------------------------------------------------------------- */

const W = 320;
const H = 96;
const LEFT = 30;
const TOP = 22;
const BOTTOM = 92;
const F_LOW = 80;
const F_HIGH = 2400;
const yOf = (f: number) => BOTTOM - (BOTTOM - TOP) * (Math.log(Math.max(F_LOW, Math.min(F_HIGH, f)) / F_LOW) / Math.log(F_HIGH / F_LOW));

function Timeline({ events, timing, live, className = '' }: { events: SoundEvent[]; timing: BreathTiming; live: boolean; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const total = timing.period * CYCLES;
  const xOf = (t: number) => LEFT + (W - LEFT - 2) * (t / total);
  const marker = useRef<SVGLineElement>(null);

  // while this sound plays, a marker follows the audio clock across the diagram
  useEffect(() => {
    const line = marker.current;
    if (!line) return;
    if (!live) { line.setAttribute('opacity', '0'); return; }
    let raf = 0;
    const tick = () => {
      const at = lungAudio.position();
      if (at >= 0) {
        const x = String(LEFT + (W - LEFT - 2) * (at / total));
        line.setAttribute('x1', x);
        line.setAttribute('x2', x);
        line.setAttribute('opacity', '1');
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); line.setAttribute('opacity', '0'); };
  }, [live, total]);

  const cycles: number[] = [];
  for (let c = 0; c < CYCLES; c++) cycles.push(c);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Timing diagram of one breath, repeated. ${describeSchedule(events, timing)}`} className={`block w-full h-auto ${className}`}>
      <defs>
        <linearGradient id={`${uid}-swell`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopOpacity="0.2" stopColor="#94a3b8" />
          <stop offset="0.55" stopOpacity="1" stopColor="#94a3b8" />
          <stop offset="1" stopOpacity="0.15" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={`${uid}-fade`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopOpacity="1" stopColor="#94a3b8" />
          <stop offset="1" stopOpacity="0.1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <rect x={LEFT} y={TOP} width={W - LEFT - 2} height={BOTTOM - TOP} fill="#0f172a" stroke="#334155" strokeWidth="0.75" />
      {/* the two phases of each breath */}
      {cycles.map((c) => {
        const x0 = xOf(c * timing.period);
        const x1 = xOf(c * timing.period + timing.inspiration);
        const x2 = xOf((c + 1) * timing.period);
        return (
          <g key={c}>
            <rect x={x0} y={2} width={x1 - x0} height={15} fill="#0ea5e9" opacity="0.5" />
            <rect x={x1} y={2} width={x2 - x1} height={15} fill="#475569" />
            <text x={x0 + 3} y={13} fontSize="10" fill="#f1f5f9">{x1 - x0 > 58 ? 'Inspiration' : 'In'}</text>
            <text x={x1 + 3} y={13} fontSize="10" fill="#f1f5f9">{x2 - x1 > 58 ? 'Expiration' : 'Out'}</text>
            <line x1={x1} x2={x1} y1={TOP} y2={BOTTOM} stroke="#334155" strokeWidth="0.75" strokeDasharray="2 3" />
            {c > 0 && <line x1={x0} x2={x0} y1={2} y2={BOTTOM} stroke="#94a3b8" strokeWidth="0.75" />}
          </g>
        );
      })}
      <text x={1} y={TOP + 8} fontSize="9" fill="#94a3b8">high</text>
      <text x={1} y={BOTTOM - 1} fontSize="9" fill="#94a3b8">low</text>
      <text x={1} y={(TOP + BOTTOM) / 2 + 3} fontSize="9" fill="#94a3b8">pitch</text>
      {events.map((e, i) => {
        const x = xOf(e.t);
        const loud = 0.25 + 0.75 * Math.min(1, e.gain / 0.5);
        if (e.kind === 'noise') {
          const band = e.band ?? [e.frequency * 0.6, e.frequency * 1.6];
          const width = Math.max(1.5, xOf(e.t + e.duration) - x);
          const fill = e.layer === 'added' ? '#fbbf24' : e.shape === 'flat' ? '#94a3b8' : `url(#${uid}-${e.shape})`;
          return <rect key={i} x={x} y={yOf(band[1])} width={width} height={yOf(band[0]) - yOf(band[1])} fill={fill} opacity={loud} rx="1" />;
        }
        if (e.kind === 'tone') {
          return <line key={i} x1={x} x2={xOf(e.t + e.duration)} y1={yOf(e.frequency)} y2={yOf(e.glideTo ?? e.frequency)} stroke="#fbbf24" strokeWidth={e.wave === 'sine' ? 2.5 : 4} strokeDasharray={e.flutter ? '3 1.5' : undefined} strokeLinecap="butt" opacity={loud} />;
        }
        // a pop: a longer, thicker tick for a coarse crackle
        const half = e.duration < 0.01 ? 6 : 9;
        return <line key={i} x1={x} x2={x} y1={yOf(e.frequency) - half} y2={yOf(e.frequency) + half} stroke="#fde68a" strokeWidth={e.duration < 0.01 ? 1.25 : 2.5} opacity={loud} />;
      })}
      {!events.length && <text x={(LEFT + W) / 2} y={(TOP + BOTTOM) / 2 + 3} fontSize="9" fill="#94a3b8" textAnchor="middle">no sound in either phase</text>}
      <line ref={marker} x1={LEFT} x2={LEFT} y1={2} y2={BOTTOM} stroke="#f8fafc" strokeWidth="1" opacity="0" />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * The torso: an original schematic, front or back, drawn to one scale (CHEST_DIAGRAM: 7.4 units to the cm, jugular
 * notch at 150, 58). The lobes come from the library's surface markings; the bones are drawn here so that the same
 * markings read true against them: the horizontal fissure runs in from the 4th costal cartilage, the lower border
 * crosses the 6th rib in the midclavicular line and the 8th rib at the side, the oblique fissure starts beside the
 * 3rd thoracic spinous process. Ribs are numbered from the first, which lies behind the collar bone.
 * ---------------------------------------------------------------------------------------------------------------- */

const OUTLINE = 'M108 2 L108 14 Q106 30 70 35 Q30 39 12 43 Q4 45 4 54 L4 100 L28 100 Q30.5 110 31.6 122 L31.6 165 Q33 215 44 262 Q47 300 34 356 L266 356 Q253 300 256 262 Q267 215 268.4 165 L268.4 122 Q269.5 110 272 100 L296 100 L296 54 Q296 45 288 43 Q270 39 230 35 Q194 30 192 14 L192 2';

type Cm = [number, number];
type BodySide = 'right' | 'left';
const BODY_SIDES: BodySide[] = ['right', 'left'];
const at = (view: ChestView, side: BodySide, p: Cm) => chestPoint(view, side, p[0], p[1]).map((n) => n.toFixed(1)).join(' ');
/** a curve from a to b that passes through `via` halfway along */
const arc = (view: ChestView, side: BodySide, a: Cm, via: Cm, b: Cm) =>
  `M${at(view, side, a)} Q${at(view, side, [(4 * via[0] - a[0] - b[0]) / 2, (4 * via[1] - a[1] - b[1]) / 2])} ${at(view, side, b)}`;
/** a smooth line through the points */
const curve = (view: ChestView, side: BodySide, points: Cm[]) => {
  let d = `M${at(view, side, points[0])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const end: Cm = i === points.length - 2 ? points[i + 1] : [(points[i][0] + points[i + 1][0]) / 2, (points[i][1] + points[i + 1][1]) / 2];
    d += ` Q${at(view, side, points[i])} ${at(view, side, end)}`;
  }
  return d;
};

/** Front ribs 1–10 in cm (out from the midline, below the notch): at the breastbone or costal margin · lowest point · at the side */
const FRONT_RIBS: [Cm, Cm, Cm][] = [
  [[2.4, 1.7], [5.6, 1.9], [8.6, 0.3]],
  [[1.8, 5], [6, 5.3], [9.8, 2.1]],
  [[1.8, 7.6], [7, 8.3], [11.9, 4.9]],
  [[1.9, 10], [8, 11], [13.2, 7.7]],
  [[1.9, 12.2], [8.3, 13.8], [14, 10.5]],
  [[1.9, 14], [8.3, 16.85], [14.2, 13.3]],
  [[1.75, 15.5], [9, 19.8], [14.2, 16.2]],
  [[7.2, 22], [11, 21.6], [14.2, 19]],
  [[9.6, 24.7], [12.2, 24.2], [14.1, 21.8]],
  [[12.2, 27.2], [13.5, 26.6], [13.9, 24.6]],
];
/** the lower edge of the rib cage, from the breastbone out to where the 10th rib takes over */
const COSTAL_MARGIN: Cm[] = [[1.75, 15.7], [4.5, 18.9], [7.2, 22], [9.6, 24.7], [12.2, 27.2]];
/** Back ribs 1–12: level of the vertebra each leaves (the notch is level with the disc between T2 and T3) · outer end */
const BACK_RIBS: [number, Cm][] = [
  [-3.5, [6.8, -2]], [-1.17, [9.8, 2.1]], [1.17, [11.9, 4.9]], [3.5, [13.2, 7.7]], [5.83, [14, 10.5]], [8.16, [14.2, 13.3]],
  [10.5, [14.2, 16.2]], [12.8, [14.2, 19]], [15.15, [14.1, 21.8]], [17.5, [13.8, 24.6]], [19.8, [11.5, 25.6]], [22.1, [8, 26.3]],
];
/** Tips of the spinous processes, C7 to L5, cm below the notch; the four landmarks used in the text are drawn larger */
const SPINOUS: number[] = [-4.6, -2.5, -0.3, 2, 4.5, 7, 9.5, 12, 14.3, 16.5, 18.6, 20.7, 22.8, 25.5, 28.8, 32.1, 35.4, 38.5];
const SPINOUS_LANDMARKS = [0, 3, 7, 10]; // C7, T3, T7, T10
/** Shoulder blade, arms by the sides: upper corner · root of its spine · lower tip (level with T7) · shoulder socket · upper edge */
const SCAPULA: Cm[] = [[6.6, -0.6], [6, 2.2], [7.6, 12], [14.8, 3.6], [14.9, 1.2], [12, -0.5]];
/** the spine of the shoulder blade runs from its root out to the acromion at the point of the shoulder */
const ACROMION: Cm = [18.6, -1.3];

const LOBE_STYLE: Record<'upper' | 'middle' | 'lower', { color: string; label: string }> = {
  upper: { color: '#38bdf8', label: 'Upper lobe' },
  middle: { color: '#fbbf24', label: 'Right middle lobe' },
  lower: { color: '#a78bfa', label: 'Lower lobe' },
};
const lobeKind = (lobe: LobeId) => (lobe.indexOf('upper') > 0 ? 'upper' : lobe.indexOf('middle') > 0 ? 'middle' : 'lower');

function Torso({ view }: { view: ChestView }) {
  return (
    <svg viewBox="0 0 300 360" className="absolute inset-0 w-full h-full" aria-hidden focusable="false">
      <path d={OUTLINE} fill="#1e293b" stroke="#64748b" strokeWidth="2" strokeLinejoin="round" />
      {/* the lobes, as they lie under the chest wall in quiet breathing */}
      {lobesOf(view).map((l) => {
        const color = LOBE_STYLE[lobeKind(l.lobe)].color;
        return <polygon key={l.lobe} points={l.outline.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')} fill={color} fillOpacity={0.2} stroke={color} strokeOpacity={0.85} strokeWidth="1.2" strokeLinejoin="round" />;
      })}
      {view === 'anterior' ? (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#64748b" strokeWidth="1.4" opacity="0.75">
            {BODY_SIDES.map((side) => FRONT_RIBS.map((r, i) => <path key={side + i} d={arc(view, side, r[0], r[1], r[2])} />))}
          </g>
          <g stroke="#64748b" strokeWidth="2">
            {/* the lower edge of the ribs, the collar bones and the breastbone with its angle at the 2nd rib */}
            {BODY_SIDES.map((side) => <path key={side} d={curve(view, side, COSTAL_MARGIN)} />)}
            {BODY_SIDES.map((side) => <path key={side} d={arc(view, side, [2, 0.4], [9.6, -0.3], [18.2, -1.5])} strokeWidth="3" />)}
            <path d="M130.8 58.5 Q150 65 169.2 58.5 L162.6 95 L164 150 L162.6 172.7 L150 189 L137.4 172.7 L136 150 L137.4 95 Z" fill="#334155" fillOpacity="0.85" strokeWidth="1.5" />
            <path d="M137.4 95 H162.6 M137.4 172.7 H162.6" strokeWidth="1.2" />
          </g>
        </g>
      ) : (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#64748b" strokeWidth="1.4" opacity="0.75">
            {BODY_SIDES.map((side) => BACK_RIBS.map((r, i) => {
              const from: Cm = [1.5, r[0]];
              return <path key={side + i} d={`M${at(view, side, from)} Q${at(view, side, [0.6 * r[1][0], r[0] + 0.3 * (r[1][1] - r[0])])} ${at(view, side, r[1])}`} />;
            }))}
          </g>
          {/* the shoulder blades (arms by the sides: tip level with the 7th thoracic spine) and the spinous processes */}
          <g stroke="#64748b" strokeWidth="1.6">
            {BODY_SIDES.map((side) => (
              <g key={side}>
                <path d={`M${SCAPULA.map((p) => at(view, side, p)).join(' L')} Z`} fill="#334155" fillOpacity="0.45" />
                <path d={`M${at(view, side, SCAPULA[1])} L${at(view, side, ACROMION)}`} strokeWidth="2.6" />
              </g>
            ))}
          </g>
          <g stroke="none">
            {SPINOUS.map((y, i) => {
              const big = SPINOUS_LANDMARKS.indexOf(i) >= 0;
              return <circle key={y} cx="150" cy={(58 + 7.4 * y).toFixed(1)} r={big ? 3.2 : 2} fill={big ? '#cbd5e1' : '#64748b'} />;
            })}
          </g>
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Small shared pieces
 * ---------------------------------------------------------------------------------------------------------------- */

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  const id = useId();
  return (
    <div className="flex-1 min-w-[150px]">
      <label htmlFor={id} className="flex justify-between text-xs text-slate-300">
        <span>{label}</span>
        <span className="tabular-nums text-slate-100">{value}{unit}</span>
      </label>
      <input
        id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} onKeyDown={keepSpace}
        className="w-full h-6 touch:h-11 accent-sky-400 cursor-pointer"
      />
    </div>
  );
}

function Row({ term, text, graph }: { term: string; text: string; graph: KnowledgeGraph }) {
  return (
    <div className="flex gap-2">
      <dt className="w-16 shrink-0 text-[11px] uppercase tracking-wide text-slate-400 pt-[2px]">{term}</dt>
      <dd className="text-slate-300 leading-relaxed min-w-0"><LinkedText text={text} graph={graph} /></dd>
    </div>
  );
}

function Danger({ text, graph }: { text: string; graph: KnowledgeGraph }) {
  return (
    <p className="rounded-lg border border-rose-400/50 bg-rose-500/10 px-3 py-2 text-[13px] leading-relaxed text-rose-100">
      <b>Danger sign: </b><LinkedText text={text} graph={graph} />
    </p>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * The tool
 * ---------------------------------------------------------------------------------------------------------------- */

export default function LungSounds() {
  const graph = useGraph();
  const [tab, setTab] = useState<Tab>('sounds');
  const [volume, setVolume] = useState(80);
  const [rate, setRate] = useState(RATE_DEFAULT);
  const [polyphonic, setPolyphonic] = useState(false);
  /** what is sounding now: 'sound:<id>', 'site:<id>' or 'quiz' */
  const [playing, setPlaying] = useState<string | null>(null);
  const [audioOk, setAudioOk] = useState(true);

  const stop = useCallback(() => {
    lungAudio.stop();
    setPlaying(null);
  }, []);
  /** Only ever called from a tap, click or key press: browsers start audio on a user gesture, and nothing here autoplays */
  const play = useCallback((key: string, events: SoundEvent[], seconds: number) => {
    if (lungAudio.start(events, seconds)) setPlaying(key);
    else { setAudioOk(false); setPlaying(null); }
  }, []);

  useEffect(() => {
    setAudioOk(audioAvailable());
    // no sound left hanging when the page is hidden, or when the tool is closed
    const hidden = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', stop);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', stop);
      lungAudio.stop();
    };
  }, [stop]);

  const changeVolume = (v: number) => { setVolume(v); lungAudio.setVolume(v / 100); };
  const chooseTab = (t: Tab) => { if (t !== tab) { stop(); setTab(t); } };
  const tabKeys = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = TABS.map((t) => t.id).indexOf(tab);
    const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length].id;
    chooseTab(next);
    document.getElementById(`lungsounds-tab-${next}`)?.focus();
  };

  return (
    <div className="h-full overflow-y-auto text-slate-200">
      <div className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-5 space-y-4">
        <header className="space-y-2">
          <h2 className="text-lg font-semibold text-white">Lung sounds</h2>
          <p className="rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-[13px] leading-relaxed text-amber-100">{NOTICE}</p>
          {!audioOk && (
            <p role="status" className="rounded-lg border border-slate-600 bg-slate-800/70 px-3 py-2 text-[13px] leading-relaxed text-slate-200">
              This browser cannot play sound here (the Web Audio API is unavailable). Everything still works through the timing diagrams and the written descriptions.
            </p>
          )}
        </header>

        <div className="flex flex-wrap items-end gap-x-5 gap-y-2 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2">
          <Slider label="Volume" value={volume} min={0} max={100} step={5} unit="%" onChange={changeVolume} />
          {tab === 'sounds' && (
            <Slider label="Breathing rate" value={rate} min={RATE_MIN} max={RATE_MAX} unit=" /min" onChange={(v) => { stop(); setRate(v); }} />
          )}
          <Button variant="outline" disabled={!playing} onClick={stop} className="touch:min-h-[44px]">Stop sound</Button>
        </div>

        <div role="tablist" aria-label="Lung sounds trainer" className="flex gap-1 overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/60 p-1" onKeyDown={tabKeys}>
          {TABS.map((t) => (
            <Button
              key={t.id} id={`lungsounds-tab-${t.id}`} role="tab" aria-selected={tab === t.id} aria-controls="lungsounds-panel"
              tabIndex={tab === t.id ? 0 : -1} active={tab === t.id} onClick={() => chooseTab(t.id)} className="flex-1 touch:min-h-[44px]"
            >
              {t.label}
            </Button>
          ))}
        </div>

        <div id="lungsounds-panel" role="tabpanel" aria-labelledby={`lungsounds-tab-${tab}`}>
          {tab === 'sounds' && (
            <Library graph={graph} rate={rate} polyphonic={polyphonic} setPolyphonic={(v) => { stop(); setPolyphonic(v); }} playing={playing} audioOk={audioOk} play={play} stop={stop} />
          )}
          {tab === 'chest' && <Chest graph={graph} playing={playing} audioOk={audioOk} play={play} stop={stop} />}
          {tab === 'quiz' && <Quiz graph={graph} playing={playing} audioOk={audioOk} play={play} stop={stop} />}
        </div>
      </div>
    </div>
  );
}

interface Player {
  graph: KnowledgeGraph;
  playing: string | null;
  audioOk: boolean;
  play: (key: string, events: SoundEvent[], seconds: number) => void;
  stop: () => void;
}

/* ------------------------------------------------------------------------------------------------------------------
 * Tab 1: the library of sounds
 * ---------------------------------------------------------------------------------------------------------------- */

function Library({ graph, rate, polyphonic, setPolyphonic, playing, audioOk, play, stop }: Player & { rate: number; polyphonic: boolean; setPolyphonic: (v: boolean) => void }) {
  return (
    <div className="space-y-3">
      <p className="text-[13px] leading-relaxed text-slate-300">
        Each diagram shows two breaths: time runs left to right, pitch from low to high. A grey band is breath noise (brighter where it is louder), an amber line a continuous note, a thin tick a brief pop and an amber block a creak. Play a sound and watch the marker, or read the diagram and the description on their own.
        Headphones bring out the low, soft sounds. How to listen at the bedside: <LinkedText text="[[proc.auscultation]]." graph={graph} />
      </p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {LUNG_SOUNDS.map((s) => {
          const poly = s.id === 'wheeze' && polyphonic;
          const timing = breathTiming(rate, typicalIE(s.id));
          const events = breathSchedule(s.id, rate, CYCLES, { polyphonic: poly });
          const key = `sound:${s.id}`;
          const on = playing === key;
          return (
            <li key={s.id} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white">{s.name}</h3>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">{s.group === 'breath' ? 'Breath sound' : 'Added sound'}</p>
                </div>
                <Button
                  variant="outline" active={on} aria-pressed={on} disabled={!audioOk} aria-label={`${on ? 'Stop' : 'Play'} ${s.name}`}
                  onClick={() => (on ? stop() : play(key, events, timing.period * CYCLES))} className="w-[76px] touch:min-h-[44px]"
                >
                  {on ? '■ Stop' : '▶ Play'}
                </Button>
              </div>
              {s.id === 'wheeze' && (
                <label className="flex items-center gap-2 text-[13px] text-slate-200 touch:min-h-[44px]">
                  <input type="checkbox" checked={polyphonic} onChange={(e) => setPolyphonic(e.target.checked)} onKeyDown={keepSpace} className="h-4 w-4 accent-sky-400" />
                  Polyphonic (several notes at once, as in widespread narrowing)
                </label>
              )}
              <Timeline events={events} timing={timing} live={on} />
              {s.id === 'absent' && <p className="text-[13px] text-slate-300">Playing this gives silence: that is the finding.</p>}
              <dl className="space-y-1.5 text-[13px]">
                <Row term="Pitch" text={s.pitch} graph={graph} />
                <Row term="Timing" text={s.timing} graph={graph} />
                <Row term="Quality" text={s.quality} graph={graph} />
                <Row term="Cause" text={s.cause} graph={graph} />
                <Row term="Where" text={s.where} graph={graph} />
              </dl>
              {s.danger && <Danger text={s.danger} graph={graph} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Tab 2: listen to a chest
 * ---------------------------------------------------------------------------------------------------------------- */

function Chest({ graph, playing, audioOk, play, stop }: Player) {
  const [choice, setChoice] = useState<ScenarioId | 'mystery'>('normal');
  const [scenarioId, setScenarioId] = useState<ScenarioId>('normal');
  const [view, setView] = useState<ChestView>('anterior');
  const [visits, setVisits] = useState<string[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [diagram, setDiagram] = useState(false);
  const [answer, setAnswer] = useState<ScenarioId | null>(null);

  const mystery = choice === 'mystery';
  const scenario = scenarioById(scenarioId);
  /** the sounds are named once the scenario is known */
  const open = !mystery || answer !== null;
  const timing = useMemo(() => breathTiming(scenario.rate, scenario.ie), [scenario]);
  const review = useMemo(() => reviewExam(visits), [visits]);
  const site = current ? SITES.filter((s) => s.id === current)[0] : null;
  const events = useMemo(() => (site ? siteSchedule(scenario.sites[site.id], scenario.rate, CYCLES, scenario.ie) : []), [site, scenario]);

  const begin = (next: ScenarioId | 'mystery') => {
    stop();
    setChoice(next);
    // a mystery patient is any of the scenarios, picked here, at the moment of the tap
    setScenarioId(next === 'mystery' ? SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)].id : next);
    setVisits([]);
    setCurrent(null);
    setAnswer(null);
    setView('anterior');
  };

  const listen = (id: string) => {
    if (playing === `site:${id}`) { stop(); return; }
    setCurrent(id);
    setVisits((v) => v.concat([id]));
    if (audioOk) play(`site:${id}`, siteSchedule(scenario.sites[id], scenario.rate, CYCLES, scenario.ie), timing.period * CYCLES);
  };

  const views: ChestView[] = ['anterior', 'posterior'];
  const visited = (id: string) => visits.indexOf(id) >= 0;
  const showDiagram = open || diagram || !audioOk;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-[220px] text-xs text-slate-300">
          Patient
          <select
            value={choice} onChange={(e) => begin(e.target.value as ScenarioId | 'mystery')} onKeyDown={keepSpace}
            className="mt-1 block w-full h-10 touch:h-11 rounded-lg border border-slate-600 bg-slate-900 px-2 text-sm text-slate-100"
          >
            <option value="mystery">Mystery patient (you work it out)</option>
            {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </label>
        {mystery && <Button variant="outline" onClick={() => begin('mystery')} className="touch:min-h-[44px]">New mystery patient</Button>}
      </div>

      <p className="text-[13px] leading-relaxed text-slate-300">
        Listen in order: start at the top and work down, and at each level compare one side with the same place on the other before moving on. Then turn the patient and do the back.
        Tap a numbered circle to put the stethoscope there; tap it again to lift it.
      </p>

      <div className="grid gap-4 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="space-y-2">
          <div role="group" aria-label="Side of the chest" className="flex gap-1 rounded-xl border border-slate-700 bg-slate-900/60 p-1">
            {views.map((v) => (
              <Button key={v} active={view === v} aria-pressed={view === v} onClick={() => setView(v)} className="flex-1 touch:min-h-[44px]">
                {v === 'anterior' ? 'Front' : 'Back'}
              </Button>
            ))}
          </div>
          <div className="flex justify-between text-[11px] uppercase tracking-wide text-slate-400">
            <span>Patient’s {view === 'anterior' ? 'right' : 'left'}</span>
            <span>Patient’s {view === 'anterior' ? 'left' : 'right'}</span>
          </div>
          <div className="relative mx-auto w-full max-w-[340px] aspect-[5/6]">
            <Torso view={view} />
            {sitesOf(view).map((s, i) => {
              const on = playing === `site:${s.id}`;
              const here = current === s.id;
              const done = visited(s.id);
              return (
                <button
                  key={s.id} type="button" onClick={() => listen(s.id)} onKeyDown={keepSpace} aria-pressed={on}
                  aria-label={`${on ? 'Stop listening at' : 'Listen at'} the ${s.name}${done ? ' (already listened to)' : ''}`}
                  style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 touch:w-11 touch:h-11 rounded-full border-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${
                    on ? 'bg-sky-500 border-white text-white' : here ? 'bg-sky-500/30 border-sky-300 text-white' : done ? 'bg-emerald-500/25 border-emerald-300 text-emerald-50' : 'bg-slate-900/80 border-slate-300 text-slate-100 hover:bg-slate-700'
                  }`}
                >
                  {done && !on ? <span aria-hidden>✓</span> : <span aria-hidden>{i + 1}</span>}
                </button>
              );
            })}
          </div>
          <ul className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-300" aria-label="Colors of the lung lobes on the diagram">
            {(view === 'anterior' ? (['upper', 'middle', 'lower'] as const) : (['upper', 'lower'] as const)).map((k) => (
              <li key={k} className="flex items-center gap-1.5">
                <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-sm border" style={{ backgroundColor: `${LOBE_STYLE[k].color}55`, borderColor: LOBE_STYLE[k].color }} />
                {LOBE_STYLE[k].label}
              </li>
            ))}
          </ul>
          <p className="text-[11px] leading-snug text-slate-400">
            {view === 'anterior'
              ? 'From the front the upper lobes fill most of the chest. The right middle lobe lies between the 4th and 6th ribs; on the left that place is the lingula of the upper lobe. The lower lobes reach the front only at the outer base.'
              : 'From the back the lower lobes fill the chest from about the 3rd thoracic spine (the oblique fissure) down to the 10th; only the tops of the upper lobes show, and the middle lobe cannot be heard here. Larger dots on the spine: C7, T3, T7 (level with the tips of the shoulder blades) and T10.'}
            {' '}Schematic of the usual surface markings in quiet breathing: they vary with build and move down with a deep breath.
          </p>
        </div>

        <div className="space-y-3 min-w-0">
          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-2" aria-live="polite">
            {site ? (
              <>
                <h3 className="text-sm font-semibold text-white">
                  {playing === `site:${site.id}` ? 'Listening at' : 'Last listened at'} the {site.name}
                </h3>
                <p className="text-xs text-slate-400">Under the stethoscope: {site.under}. Breathing {scenario.rate} times a minute.</p>
                {open && <p className="text-[13px] text-slate-200"><b>Heard here:</b> {findingText(scenario.sites[site.id])}.</p>}
                {showDiagram ? (
                  <>
                    <Timeline events={events} timing={timing} live={playing === `site:${site.id}`} />
                    <p className="text-[13px] leading-relaxed text-slate-300">{describeSchedule(events, timing)}</p>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setDiagram(true)} className="touch:min-h-[44px] whitespace-normal">Show the timing diagrams instead of listening</Button>
                )}
              </>
            ) : (
              <p className="text-[13px] text-slate-300">No site chosen yet. Start with circle 1 on the front.</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-2">
            <h3 className="text-sm font-semibold text-white">Sites listened to: {review.visited} of {review.total}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
              {views.map((v) => (
                <div key={v}>
                  <div className="text-[11px] uppercase tracking-wide text-slate-400">{v === 'anterior' ? 'Front' : 'Back'}</div>
                  <ol className="space-y-0.5">
                    {sitesOf(v).map((s, i) => (
                      <li key={s.id} className={visited(s.id) ? 'text-emerald-200' : 'text-slate-400'}>
                        <span aria-hidden className="inline-block w-4">{visited(s.id) ? '✓' : '○'}</span>
                        {i + 1}. {s.name}<span className="sr-only">{visited(s.id) ? ': listened to' : ': not yet'}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
            <ul className="text-[13px] text-slate-300 space-y-0.5">
              <li>{review.pairsCompared} of {review.pairsTotal} levels compared side with side (one side straight after the other).</li>
              <li>{review.visited < 2 ? 'Work from the top down.' : review.topToBottom ? 'Top to bottom so far: good.' : 'A lower level was reached before a higher one: working from the top down makes sure nothing is missed.'}</li>
            </ul>
            {review.systematic && (
              <p className="rounded-lg border border-emerald-400/50 bg-emerald-500/10 px-3 py-2 text-[13px] text-emerald-100">
                A complete, systematic examination: every site, top to bottom, each side compared with the other.
              </p>
            )}
          </div>
        </div>
      </div>

      {mystery && (
        <fieldset className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-2">
          <legend className="px-1 text-sm font-semibold text-white">What do you think?</legend>
          {!review.allVisited && answer === null && (
            <p className="text-[13px] text-slate-300">You can answer at any time, but the pattern is only clear once every site has been compared ({review.total - review.visited} still to listen to).</p>
          )}
          <div className="grid gap-2 sm:grid-cols-2">
            {SCENARIOS.map((s) => {
              const right = answer !== null && s.id === scenario.id;
              const wrong = answer === s.id && s.id !== scenario.id;
              return (
                <Button
                  key={s.id} variant="outline" disabled={answer !== null && !right && !wrong} aria-pressed={answer === s.id}
                  onClick={() => { if (answer === null) setAnswer(s.id); }}
                  className={`justify-start text-left whitespace-normal touch:min-h-[44px] ${right ? 'border-emerald-300 bg-emerald-500/15 text-emerald-50' : wrong ? 'border-rose-300 bg-rose-500/15 text-rose-50' : ''}`}
                >
                  {right && <span aria-hidden>✓</span>}{wrong && <span aria-hidden>✗</span>}
                  {s.title}
                  {right && <span className="sr-only"> (the answer)</span>}{wrong && <span className="sr-only"> (your answer, not correct)</span>}
                </Button>
              );
            })}
          </div>
          {answer !== null && (
            <p role="status" className="text-[13px] text-slate-200">
              {answer === scenario.id ? 'Correct.' : `Not this time: this chest is "${scenario.title}".`}
              {review.systematic ? ' And the examination was complete and systematic.' : review.allVisited ? '' : ' Listening at every site, side against side, would have shown the whole pattern.'}
            </p>
          )}
        </fieldset>
      )}

      {open && (
        <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 space-y-2 text-[13px]">
          <h3 className="text-sm font-semibold text-white">{scenario.title}</h3>
          <p className="leading-relaxed text-slate-200"><b>Pattern:</b> <LinkedText text={scenario.pattern} graph={graph} /></p>
          <ul className="space-y-1.5">
            {scenario.teaching.map((t, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-sky-300 shrink-0" aria-hidden>•</span>
                <span className="leading-relaxed text-slate-300"><LinkedText text={t} graph={graph} /></span>
              </li>
            ))}
          </ul>
          {scenario.danger && <Danger text={scenario.danger} graph={graph} />}
          <NodeChips ids={scenario.links} graph={graph} label="Read more" />
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------------------------
 * Tab 3: quiz
 * ---------------------------------------------------------------------------------------------------------------- */

function Quiz({ graph, playing, audioOk, play, stop }: Player) {
  const [quiz, setQuiz] = useState<QuizItem[] | null>(null);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<LungSoundId | null>(null);
  const [score, setScore] = useState(0);
  const [diagram, setDiagram] = useState(false);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => { setBest(readBest()); }, []);

  const start = () => {
    stop();
    setQuiz(buildQuiz(Date.now() % 2147483647));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDiagram(false);
    setFinished(false);
  };

  if (!quiz) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3 text-[13px] text-slate-300">
        <p className="leading-relaxed">
          {QUIZ_LENGTH} sounds, one at a time. Play each one and pick its name. Every question can also be answered from its timing diagram, without hearing it.
        </p>
        <p>Best score so far: <b className="text-white">{best === null ? 'none yet' : `${best} of ${QUIZ_LENGTH}`}</b></p>
        <Button variant="outline" active onClick={start} className="touch:min-h-[44px]">Start the quiz</Button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 space-y-3 text-[13px] text-slate-300" role="status">
        <h3 className="text-base font-semibold text-white">You scored {score} of {QUIZ_LENGTH}</h3>
        <p>Best score: <b className="text-white">{best === null ? score : best} of {QUIZ_LENGTH}</b></p>
        <p className="leading-relaxed">Naming a synthesized sound is a first step. At the bedside the same sounds are softer, mixed together and change from breath to breath: practice them with a supervisor.</p>
        <Button variant="outline" active onClick={start} className="touch:min-h-[44px]">Try again</Button>
      </div>
    );
  }

  const item = quiz[index];
  const timing = breathTiming(item.rate, typicalIE(item.sound));
  const events = breathSchedule(item.sound, item.rate, CYCLES, { polyphonic: item.polyphonic });
  const on = playing === 'quiz';
  const answered = picked !== null;
  const correct = picked === item.sound;
  const sound = lungSound(item.sound);

  const choose = (o: LungSoundId) => {
    if (answered) return;
    setPicked(o);
    if (o === item.sound) setScore((s) => s + 1);
  };
  const next = () => {
    stop();
    if (index + 1 >= quiz.length) {
      const top = best === null ? score : Math.max(best, score);
      setBest(top);
      writeBest(top);
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setDiagram(false);
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 sm:p-4 space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>Question {index + 1} of {quiz.length}</span>
        <span>Score {score}</span>
      </div>
      <h3 className="text-sm font-semibold text-white">Which sound is this?</h3>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline" active={on} aria-pressed={on} disabled={!audioOk}
          onClick={() => (on ? stop() : play('quiz', events, timing.period * CYCLES))} className="touch:min-h-[44px]"
        >
          {on ? '■ Stop' : '▶ Play the sound'}
        </Button>
        {!answered && audioOk && (
          <Button variant="outline" aria-pressed={diagram} active={diagram} onClick={() => setDiagram(!diagram)} className="touch:min-h-[44px] whitespace-normal">
            Show the timing diagram instead
          </Button>
        )}
      </div>
      {(diagram || answered || !audioOk) && (
        <div className="max-w-xl">
          <Timeline events={events} timing={timing} live={on} />
          <p className="text-[13px] leading-relaxed text-slate-300">{describeSchedule(events, timing)}</p>
        </div>
      )}
      <div role="group" aria-label="Choose the name of the sound" className="grid gap-2 sm:grid-cols-2">
        {item.options.map((o) => {
          const right = answered && o === item.sound;
          const wrong = picked === o && o !== item.sound;
          return (
            <Button
              key={o} variant="outline" disabled={answered && !right && !wrong} aria-pressed={picked === o} onClick={() => choose(o)}
              className={`justify-start text-left whitespace-normal touch:min-h-[44px] ${right ? 'border-emerald-300 bg-emerald-500/15 text-emerald-50' : wrong ? 'border-rose-300 bg-rose-500/15 text-rose-50' : ''}`}
            >
              {right && <span aria-hidden>✓</span>}{wrong && <span aria-hidden>✗</span>}
              {lungSound(o).name}
              {right && <span className="sr-only"> (the answer)</span>}{wrong && <span className="sr-only"> (your answer, not correct)</span>}
            </Button>
          );
        })}
      </div>
      {answered && (
        <div className="space-y-2 text-[13px]" role="status">
          <p className="text-slate-100">
            <b>{correct ? 'Correct.' : `Not this time: it was ${sound.name.toLowerCase()}.`}</b>{' '}
            {item.polyphonic ? 'This one was polyphonic: several notes at once. ' : ''}{sound.timing} {sound.quality}
          </p>
          <p className="leading-relaxed text-slate-300"><LinkedText text={sound.cause} graph={graph} /></p>
          <Button variant="outline" active onClick={next} className="touch:min-h-[44px]">{index + 1 >= quiz.length ? 'See the score' : 'Next sound'}</Button>
        </div>
      )}
    </div>
  );
}

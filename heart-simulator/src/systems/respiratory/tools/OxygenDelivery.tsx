'use client';

import React, { useId, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  DEVICE_BY_ID, ESCALATION_LADDER, GENERAL_HAZARDS, OXYGEN_DEVICES, OXYGEN_SCENARIOS, ROLE_NOTE, ROOM_AIR, TARGET_BANDS, TARGET_NOTE,
  approximateRange, cannulaRuleOfThumb, deviceMix,
  type OxygenDevice, type OxygenDeviceId,
} from '../lib/oxygen';

const pct = (f: number) => `${Math.round(f * 100)}%`;
// oxygen and air in the mixing bars: checked for color-vision separation; each segment is also labelled in words
const C_OXYGEN = '#0ea5e9';
const C_AIR = '#64748b';

/**
 * Schematic line drawings (original, drawn for this page): a head and shoulders from the front with the device on it.
 * The picker shows the bare drawing; the facts panel shows the same drawing with its defining parts labelled
 * (`labels`), at a size where the words can be read on a phone. Parts are drawn in the order the gas meets them;
 * proportions are schematic. Venturi valves are left one color: valve colors differ between manufacturers.
 */
type DeviceTag = { lines: string[]; y: number; to: [number, number] };

function DeviceDrawing({ id, title, labels = false }: { id: OxygenDeviceId; title: string; labels?: boolean }) {
  const stroke = '#cbd5e1', accent = '#38bdf8', label = '#94a3b8', dark = '#0c4a6e';
  // arrows for room air, in a color of their own so they are not read as part of the patient or the device
  const air = '#fcd34d';
  const body = (
    <g fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M46.5 74v12q0 8 -10 12l-20 7M65.5 74v12q0 8 10 12l20 7" opacity={0.55} />
      <ellipse cx="56" cy="46" rx="24" ry="30" />
      <path d="M32.4 41q-4.5 1 -3.8 6.5q0.8 4.5 4.4 4M79.6 41q4.5 1 3.8 6.5q-0.8 4.5 -4.4 4" />
      <path d="M45 38h7M60 38h7" />
      <path d="M56 41v9M52 52.5q4 3 8 0" />
      <path d="M49 63q7 4 14 0" />
    </g>
  );
  // a mask over the nose and mouth, lightly tinted so the face shows through it
  const mask = <path d="M56 40q17 4 16 20q-2 13 -16 13q-14 0 -16 -13q-1 -16 16 -20z" fill={accent} fillOpacity={0.1} />;
  const strap = <path d="M40.5 56L33 51M71.5 56L79 51" strokeWidth={1.2} />;
  // narrow oxygen tubing running off to the supply, from a point under the chin
  const supply = (from: string) => <path d={`${from}q0 22 30 22h46`} strokeWidth={1.5} />;
  const line = { fill: 'none', stroke: accent, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const oxygenTubing: DeviceTag = { lines: ['oxygen tubing'], y: 129, to: [135, 126] };
  let device: React.ReactNode = null;
  let tags: DeviceTag[] = [];
  switch (id) {
    case 'nasal-cannula':
      device = (
        <g {...line}>
          <path d="M53.5 56.5v-3M58.5 56.5v-3M49 57h14" />
          <path d="M49 57q-9 1 -16 -9M63 57q9 1 16 -9" strokeWidth={1.5} />
          <path d="M32.5 50q-2 20 19 34M79.5 50q2 20 -19 34" strokeWidth={1.5} />
          <rect x="51" y="83" width="10" height="5" rx="2" fill={dark} strokeWidth={1.5} />
          {supply('M56 88v16')}
        </g>
      );
      tags = [
        { lines: ['two soft prongs in the', 'nostrils'], y: 26, to: [60, 54] },
        { lines: ['tubing over both ears'], y: 54, to: [81, 50] },
        { lines: ['slide under the chin'], y: 88, to: [62, 86] },
        oxygenTubing,
      ];
      break;
    case 'simple-mask':
      device = (
        <g {...line}>
          {mask}{strap}
          <rect x="53" y="72" width="6" height="5" rx="1" fill={dark} strokeWidth={1.5} />
          {supply('M56 77v27')}
          <g fill={accent} stroke="none"><circle cx="45.5" cy="59" r="1.4" /><circle cx="45.5" cy="64" r="1.4" /><circle cx="66.5" cy="59" r="1.4" /><circle cx="66.5" cy="64" r="1.4" /></g>
        </g>
      );
      tags = [
        { lines: ['elastic strap'], y: 30, to: [78, 51] },
        { lines: ['side holes: breath out,', 'room air in'], y: 60, to: [68.5, 61.5] },
        oxygenTubing,
      ];
      break;
    case 'venturi-mask':
      device = (
        <g {...line}>
          {mask}{strap}
          <g fill={accent} stroke="none"><circle cx="45.5" cy="61" r="1.8" /><circle cx="66.5" cy="61" r="1.8" /></g>
          {supply('M56 104v0')}
          <path d="M52 73v13M60 73v13M52 77h8M52 81.5h8" strokeWidth={1.2} />
          <rect x="47" y="86" width="18" height="20" rx="2" fill={dark} />
          {/* the openings in the valve wall, the air they let in, and the narrow jet the oxygen is forced through */}
          <path d="M47 92v8M65 92v8" stroke="#020617" strokeWidth={2.6} strokeLinecap="butt" />
          <path d="M53 105.5L56 96L59 105.5z" fill={accent} strokeWidth={1} />
          <g stroke={air} strokeWidth={1.4}><path d="M29 96h14M39.5 93l3.5 3l-3.5 3" /><path d="M83 96h-14M72.5 93l-3.5 3l3.5 3" /></g>
        </g>
      );
      tags = [
        { lines: ['color-coded valve:', 'each gives one fraction'], y: 58, to: [66, 88] },
        { lines: ['room air drawn in through', 'fixed openings'], y: 86, to: [83, 95.5] },
        { lines: ['narrow oxygen jet'], y: 112, to: [59, 101] },
        oxygenTubing,
      ];
      break;
    case 'non-rebreather':
      device = (
        <g {...line}>
          {mask}{strap}
          <path d="M52 81q-10 8 -8 26q1 12 12 12q11 0 12 -12q2 -18 -8 -26z" fill={dark} />
          <rect x="52" y="73" width="8" height="8" rx="1" fill={dark} strokeWidth={1.5} />
          <path d="M60 79h4q8 0 8 10v22q0 15 16 15h44" strokeWidth={1.5} />
          {/* one-way valves: a disc between the bag and the mask, and a flap over each side port */}
          <path d="M53 77h6" stroke={stroke} strokeWidth={2} />
          <g fill={stroke} stroke={accent} strokeWidth={1}><circle cx="45.5" cy="61" r="2.8" /><circle cx="66.5" cy="61" r="2.8" /></g>
        </g>
      );
      tags = [
        { lines: ['one-way flaps on the', 'side ports'], y: 40, to: [69.5, 60] },
        { lines: ['one-way valve between', 'bag and mask'], y: 68, to: [60.5, 77] },
        { lines: ['reservoir bag: must stay', 'inflated'], y: 96, to: [68, 104] },
        oxygenTubing,
      ];
      break;
    case 'high-flow-nasal':
      device = (
        <g {...line}>
          <path d="M48 57q-8 0 -15 -8M64 57q8 0 15 -8" strokeWidth={1.3} />
          <path d="M53.2 57v-3.5M58.8 57v-3.5M48 57.5h16" strokeWidth={3.6} />
          <path d="M64 58q14 4 14 22q0 20 21 22" strokeWidth={4} />
          <rect x="98" y="96" width="38" height="32" rx="3" fill={dark} strokeWidth={1.5} />
          <rect x="103" y="101" width="15" height="8" rx="1" strokeWidth={1} />
          <path d="M124 105h7M124 109h7" strokeWidth={1} />
          <path d="M103 122v-6q0 -3 3 -3h8q3 0 3 3v6z" strokeWidth={1} />
        </g>
      );
      tags = [
        { lines: ['wide soft prongs'], y: 34, to: [61, 54.5] },
        { lines: ['wide heated tube'], y: 70, to: [80.5, 78] },
        { lines: ['machine: blends air and', 'oxygen, warms, humidifies'], y: 104, to: [137, 104] },
      ];
      break;
    case 'bag-valve-mask':
      device = (
        <g {...line}>
          {mask}
          <path d="M72 58h5" />
          <rect x="77" y="53" width="8" height="10" rx="1.5" fill={dark} strokeWidth={1.5} />
          <ellipse cx="103" cy="58" rx="17" ry="11.5" fill={dark} />
          <path d="M97 48q-3 10 0 20M109 48q3 10 0 20" strokeWidth={1} opacity={0.7} />
          <rect x="120" y="54" width="4" height="8" rx="1" fill={dark} strokeWidth={1.5} />
          <path d="M124 53q14 -3 14 5q0 8 -14 5z" fill={dark} strokeWidth={1.5} />
          <path d="M122 62v12q0 12 12 12h5" strokeWidth={1.5} />
        </g>
      );
      tags = [
        { lines: ['one-way valve'], y: 18, to: [81, 52] },
        { lines: ['self-inflating bag'], y: 36, to: [108, 47.5] },
        { lines: ['oxygen reservoir'], y: 60, to: [139, 57] },
        { lines: ['oxygen in'], y: 89, to: [140, 86] },
        { lines: ['mask sealed on the face', 'by hand'], y: 112, to: [65, 72] },
      ];
      break;
    case 'cpap-niv':
      device = (
        <g {...line}>
          <path d="M56 37q20 4 19 24q-2 15 -19 15q-17 0 -19 -15q-1 -20 19 -24z" fill={accent} fillOpacity={0.1} />
          <path d="M56 42q15 3 14.5 18.5q-1.5 11 -14.5 11q-13 0 -14.5 -11q-0.5 -15.5 14.5 -18.5z" strokeWidth={1} opacity={0.7} />
          <path d="M38.5 50L31 44M73.5 50L81 44M39.5 67L31.5 72M72.5 67L80.5 72" strokeWidth={1.6} />
          <path d="M56 64v18q0 28 26 28h16" strokeWidth={3.6} />
          <circle cx="56" cy="61" r="4" fill={dark} strokeWidth={1.5} />
          <rect x="98" y="96" width="38" height="30" rx="3" fill={dark} strokeWidth={1.5} />
          <rect x="103" y="101" width="16" height="8" rx="1" strokeWidth={1} />
          <circle cx="128" cy="105" r="3.5" strokeWidth={1} />
        </g>
      );
      tags = [
        { lines: ['straps: tight seal'], y: 30, to: [82, 44] },
        { lines: ['tight-fitting mask'], y: 56, to: [76, 58] },
        { lines: ['wide tubing'], y: 82, to: [62, 96] },
        { lines: ['machine: sets the pressure'], y: 108, to: [137, 105] },
      ];
      break;
    case 'invasive-ventilation':
      device = (
        <g {...line}>
          {/* seen through the neck: the windpipe, the vocal cords across its top and its division into two */}
          <g stroke={stroke} strokeWidth={1.2} opacity={0.8}>
            <path d="M51 84v38l-13 13M61 84v38l13 13M48 137l8 -9l8 9" />
            <path d="M51 86.5h3.4M57.6 86.5h3.4" strokeWidth={1.6} />
          </g>
          <path d="M56 64v52" strokeWidth={3} strokeDasharray="3 2.5" strokeLinecap="butt" />
          <ellipse cx="56" cy="102" rx="5" ry="4.2" fill={accent} fillOpacity={0.35} strokeWidth={1.2} />
          <path d="M56 64q1 -7 9 -7h12" strokeWidth={3} />
          <path d="M77 57q11 -6 23 -3M77 57q10 6 23 9" strokeWidth={2.2} />
          <rect x="100" y="42" width="36" height="34" rx="3" fill={dark} strokeWidth={1.5} />
          <path d="M105 58h5l3 -8l4 14l3 -6h10" strokeWidth={1.2} />
        </g>
      );
      tags = [
        { lines: ['ventilator and its circuit'], y: 26, to: [128, 41] },
        { lines: ['tube passes between the', 'vocal cords'], y: 84, to: [62.5, 86.5] },
        { lines: ['inflated cuff seals the', 'trachea'], y: 106, to: [62, 103] },
        { lines: ['tip above the point where', 'the airway divides'], y: 128, to: [58.5, 116] },
      ];
      break;
  }
  const parts = tags.map((t) => t.lines.join(' ')).join('; ');
  return (
    <svg
      viewBox={labels ? '0 0 290 144' : '0 0 140 144'} role="img"
      aria-label={labels ? `Schematic drawing: ${title}. Labelled parts: ${parts}.` : `Schematic drawing: ${title}`}
      className={labels ? 'h-auto w-full' : 'mx-auto block h-32 w-32 md:h-36 md:w-36'}
    >
      {body}
      {device}
      {labels && tags.map((t) => (
        <g key={t.lines[0]}>
          <path d={`M146 ${t.y - 3}L${t.to[0]} ${t.to[1]}`} fill="none" stroke={label} strokeWidth={0.75} />
          {t.lines.map((s, i) => <text key={s} x={150} y={t.y + i * 10.5} fontSize={9.5} fill={label}>{s}</text>)}
        </g>
      ))}
    </svg>
  );
}

function Slider({ label, value, min, max, step, display, note, onChange }: {
  label: string; value: number; min: number; max: number; step: number; display: string; note?: string; onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm text-slate-200">{label}</label>
        <span className="text-sm tabular-nums text-white">{display}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full h-6 touch:h-10 accent-sky-500" />
      {note && <p className="text-[11px] leading-snug text-slate-400">{note}</p>}
    </div>
  );
}

const breathingWords = (pif: number) =>
  pif < 35 ? 'quiet breathing' : pif < 60 ? 'breathless, working harder' : pif < 90 ? 'marked distress' : 'severe distress, gasping';

const airLabel = (d: OxygenDevice, roomAir: boolean) =>
  d.mixing === 'low-flow' ? 'room air drawn in by the patient'
    : d.mixing === 'fixed-performance' ? 'air entrained by the valve (fixed)'
      : d.mixing === 'high-flow' ? (roomAir ? 'air: blended by the machine, plus room air drawn in around the prongs' : 'air blended by the machine')
        : 'air (blended by the machine, or none)';

function Mixing({ device, flow, pif, setting }: { device: OxygenDevice; flow: number; pif: number; setting: number }) {
  const mix = deviceMix(device.id, flow, pif, setting);
  const range = approximateRange(device.id, mix);
  // share of the breath that is pure oxygen vs air, whatever route the air took
  const oxygenShare = Math.min(1, Math.max(0, (mix.fio2 - ROOM_AIR) / (1 - ROOM_AIR)));
  const airShare = 1 - oxygenShare;
  const scale = (f: number) => ((f - ROOM_AIR) / (1 - ROOM_AIR)) * 100;
  const rangeText = range.low === range.high ? `about ${pct(mix.fio2)}` : `about ${pct(range.low)} to ${pct(range.high)}`;
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Mixing diagram">
      <h2 className="text-sm font-semibold text-white">What is in each breath</h2>
      <p className="sr-only" aria-live="polite">
        Each breath is {Math.round(oxygenShare * 100)}% added oxygen and {Math.round(airShare * 100)}% air. Approximate inspired oxygen fraction: {rangeText}.
      </p>
      <div className="mt-2 flex h-9 w-full gap-0.5 overflow-hidden rounded-md" aria-hidden>
        <div className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${Math.max(oxygenShare * 100, 0.5)}%`, background: C_OXYGEN }} />
        <div className="h-full flex-1" style={{ background: C_AIR }} />
      </div>
      <ul className="mt-1.5 grid gap-1 text-xs text-slate-300 sm:grid-cols-2" aria-hidden>
        <li className="flex items-start gap-1.5"><span className="mt-0.5 h-3 w-3 shrink-0 rounded-sm" style={{ background: C_OXYGEN }} />Added oxygen: {Math.round(oxygenShare * 100)}% of the breath</li>
        <li className="flex items-start gap-1.5"><span className="mt-0.5 h-3 w-3 shrink-0 rounded-sm" style={{ background: C_AIR }} />{airLabel(device, mix.roomAirShare > 0.001)}: {Math.round(airShare * 100)}% (air is itself 21% oxygen)</li>
      </ul>

      <h3 className="mt-4 text-xs uppercase tracking-wider text-slate-400">Approximate oxygen fraction breathed in</h3>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <span className="text-2xl font-semibold tabular-nums text-white">{rangeText}</span>
        <span className="text-xs text-slate-400">commonly taught range for this device: {pct(device.fio2.min)} to {pct(device.fio2.max)}</span>
      </div>
      <div className="relative mt-2 h-5" aria-hidden>
        <div className="absolute inset-x-0 top-2 h-1 rounded bg-slate-700" />
        {/* the device's taught range */}
        <div className="absolute top-1 h-3 rounded-sm border border-slate-400/70" style={{ left: `${scale(device.fio2.min)}%`, width: `${Math.max(1, scale(device.fio2.max) - scale(device.fio2.min))}%` }} />
        {/* the model's value, as a band */}
        <div
          className="absolute top-0.5 h-4 rounded-sm transition-all duration-500 ease-out motion-reduce:transition-none"
          style={{ left: `${scale(range.low)}%`, width: `${Math.max(1.5, scale(range.high) - scale(range.low))}%`, background: C_OXYGEN }}
        />
      </div>
      <div className="flex justify-between text-[10px] text-slate-500" aria-hidden><span>21% (room air)</span><span>60%</span><span>100%</span></div>
      <p className="mt-2 text-sm text-slate-300">{mix.explanation}</p>
      {device.id === 'nasal-cannula' && (
        <p className="mt-1 text-xs text-slate-400">Rule of thumb (about 4% per L/min, quiet breathing only): about {pct(cannulaRuleOfThumb(flow))}. It is a rough guide, and it ignores how hard the patient is breathing.</p>
      )}
      <p className="mt-2 text-[11px] leading-snug text-slate-400">
        A simplification that shows why the delivered fraction falls when the patient breathes harder: oxygen flow topped up to the patient’s inspiratory flow with room air. It is not a prediction of what a patient receives.
      </p>
    </section>
  );
}

function Facts({ device }: { device: OxygenDevice }) {
  const graph = useGraph();
  const block = (title: string, items: string[]) => (
    <div>
      <h3 className="mb-1 text-xs uppercase tracking-wider text-slate-400">{title}</h3>
      <div className="text-sm"><LinkedBullets items={items} graph={graph} /></div>
    </div>
  );
  return (
    <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label={`${device.title}: facts`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">{device.title}</h2>
        <span className="text-sm"><NodeLink id={device.linkId} graph={graph}>Open the full page</NodeLink></span>
      </div>
      <div className="mx-auto w-full max-w-md"><DeviceDrawing id={device.id} title={device.title} labels /></div>
      {block('How it works', device.howItWorks)}
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Typical flow</dt>
          <dd className="mt-0.5 text-slate-200">{device.flow.note}</dd>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/50 p-2">
          <dt className="text-xs uppercase tracking-wider text-slate-400">Approximate oxygen fraction</dt>
          <dd className="mt-0.5 text-slate-200">{device.fio2.note}</dd>
        </div>
      </dl>
      {block('Why the delivered fraction varies', device.whyItVaries)}
      {block('What it needs to work', device.needs)}
      {block('Limits and hazards', device.limitsAndHazards)}
      {block('When it is not enough', device.escalation)}
      <NodeChips ids={device.seeAlso} graph={graph} label="Related pages" />
      <p className="text-[11px] text-slate-500">Source: {device.sources.map((s) => SOURCE_BY_ID[s]).filter(Boolean).map((s) => `${s.title} (${s.year})`).join(' · ')}. Ranges are approximate teaching figures.</p>
    </section>
  );
}

function Scenarios() {
  const graph = useGraph();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const s = OXYGEN_SCENARIOS[index];
  const chosen = answers[s.id];
  const answered = chosen !== undefined;
  const score = OXYGEN_SCENARIOS.filter((x) => answers[x.id] !== undefined && x.options[answers[x.id]].correct).length;
  const done = Object.keys(answers).length;
  return (
    <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Decision scenarios">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Scenario {index + 1} of {OXYGEN_SCENARIOS.length}: {s.title}</h2>
        <span className="text-sm text-slate-300">{score} right of {done} answered</span>
      </div>
      <p className="mt-2 text-slate-200 leading-relaxed">{s.stem}</p>
      <p className="mt-1 text-sm text-slate-400">Choose a first device and target.</p>
      <div className="mt-2 grid gap-2 md:grid-cols-2" role="group" aria-label="Choose a first device and target">
        {s.options.map((o, i) => {
          const picked = chosen === i;
          const reveal = answered && o.correct;
          return (
            <Button
              key={o.label} variant="outline" aria-pressed={picked} disabled={answered && !picked && !reveal}
              onClick={() => { if (!answered) setAnswers((a) => ({ ...a, [s.id]: i })); }}
              className={`!whitespace-normal !justify-start text-left ${reveal ? '!border-emerald-400 !text-emerald-200' : picked ? '!border-rose-400 !text-rose-200' : ''}`}
            >
              {answered && (reveal ? '✓ ' : picked ? '✗ ' : '')}{o.label}
            </Button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-3 space-y-2 rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm">
            <p className="font-semibold text-white">{s.options[chosen].correct ? 'A reasonable first choice.' : 'Not the best first choice.'}</p>
            <p className="text-slate-300 leading-relaxed"><LinkedText text={s.options[chosen].feedback} graph={graph} /></p>
            {!s.options[chosen].correct && (
              <p className="text-slate-300 leading-relaxed">
                <span className="text-slate-100">Better: {s.options.filter((o) => o.correct)[0].label}. </span>
                <LinkedText text={s.options.filter((o) => o.correct)[0].feedback} graph={graph} />
              </p>
            )}
            <p className="text-slate-300 leading-relaxed"><span className="text-slate-100">Take away: </span><LinkedText text={s.takeaway} graph={graph} /></p>
            <p className="text-[11px] text-slate-500">Teaching feedback within general principles; no doses. Your protocol and prescriber decide.</p>
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>Previous</Button>
        <Button variant="outline" disabled={index === OXYGEN_SCENARIOS.length - 1} onClick={() => setIndex((i) => Math.min(OXYGEN_SCENARIOS.length - 1, i + 1))}>Next scenario</Button>
        {done > 0 && <Button onClick={() => { setAnswers({}); setIndex(0); }}>Start again</Button>}
      </div>
    </section>
  );
}

export default function OxygenDelivery() {
  const graph = useGraph();
  const [id, setId] = useState<OxygenDeviceId>('nasal-cannula');
  const [flows, setFlows] = useState<Partial<Record<OxygenDeviceId, number>>>({});
  const [settings, setSettings] = useState<Partial<Record<OxygenDeviceId, number>>>({});
  const [pif, setPif] = useState(30);
  const [bagOxygen, setBagOxygen] = useState(true);
  const device = DEVICE_BY_ID[id];
  const flow = flows[id] ?? device.flow.typicalStart;
  const setting = useMemo(() => {
    if (id === 'bag-valve-mask') return bagOxygen ? 1 : ROOM_AIR;
    if (id === 'venturi-mask') return settings[id] ?? 0.28;
    if (id === 'high-flow-nasal') return settings[id] ?? 0.4;
    return settings[id] ?? 0.4;
  }, [id, settings, bagOxygen]);
  const belowMinimum = device.minimumSafeFlow !== null && device.mixing === 'low-flow' && flow < device.minimumSafeFlow;
  const hasFlowSlider = device.mixing === 'low-flow' || device.mixing === 'high-flow';
  // a low-flow slider may go below the device's range so the learner can see why that is unsafe
  const flowMin = device.mixing === 'low-flow' && device.minimumSafeFlow !== null ? Math.max(1, device.flow.min - 4) : device.flow.min;

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <header>
          <h1 className="text-xl font-semibold text-white">Oxygen delivery trainer</h1>
          <p className="mt-0.5 max-w-3xl text-sm text-slate-300">
            <LinkedText text="Compare oxygen devices: how each works, the flow it needs, roughly what oxygen fraction it gives and when it stops being enough. Background: [[drug.oxygen]], [[find.hypoxemia]] and [[phys.oxygen-transport]]." graph={graph} />
          </p>
          <p className="mt-1 max-w-3xl text-xs text-slate-400">{ROLE_NOTE}</p>
        </header>

        <section className="mt-4" aria-label="Choose a device">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {OXYGEN_DEVICES.map((d) => {
              const on = d.id === id;
              return (
                <button
                  key={d.id} type="button" aria-pressed={on} onClick={() => setId(d.id)}
                  className={`rounded-xl border p-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'}`}
                >
                  <DeviceDrawing id={d.id} title={d.title} />
                  <span className="mt-1 block text-sm font-semibold text-white">{d.title}</span>
                  <span className="block text-xs text-slate-400">{d.short}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="space-y-4">
            <section className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Settings">
              <h2 className="text-sm font-semibold text-white">{device.title}: settings</h2>
              {hasFlowSlider && (
                <Slider
                  label={device.mixing === 'high-flow' ? 'Gas flow (air and oxygen blended)' : 'Oxygen flow'}
                  value={flow} min={flowMin} max={device.flow.max} step={device.mixing === 'high-flow' ? 5 : 1}
                  display={`${flow} L/min`} note={device.flow.note}
                  onChange={(v) => setFlows((f) => ({ ...f, [id]: v }))}
                />
              )}
              {belowMinimum && (
                <p role="alert" className="rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs text-amber-100">
                  ⚠ Below the minimum flow for this device (about {device.minimumSafeFlow} L/min): {id === 'simple-mask' ? 'exhaled carbon dioxide is not flushed out of the mask and is rebreathed.' : 'the reservoir bag will collapse on each breath in.'} Do not run it like this.
                </p>
              )}
              {id === 'venturi-mask' && device.settings && (
                <div>
                  <div className="text-sm text-slate-200">Valve</div>
                  <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Venturi valve">
                    {device.settings.map((v) => (
                      <Button key={v} variant="outline" active={setting === v} aria-pressed={setting === v} onClick={() => setSettings((s) => ({ ...s, [id]: v }))}>{pct(v)}</Button>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-400">{device.flow.note}</p>
                </div>
              )}
              {(id === 'high-flow-nasal' || id === 'cpap-niv' || id === 'invasive-ventilation') && (
                <Slider
                  label="Oxygen fraction set on the machine" value={Math.round(setting * 100)} min={21} max={100} step={1} display={`${Math.round(setting * 100)}%`}
                  note={id === 'cpap-niv' ? 'Only machines with a blender can set this; others take added oxygen and the fraction varies.' : undefined}
                  onChange={(v) => setSettings((s) => ({ ...s, [id]: v / 100 }))}
                />
              )}
              {id === 'bag-valve-mask' && (
                <label className="flex items-center gap-2 text-sm text-slate-200 touch:min-h-[44px]">
                  <input type="checkbox" className="h-4 w-4 accent-sky-500" checked={bagOxygen} onChange={(e) => setBagOxygen(e.target.checked)} />
                  Oxygen and a filled reservoir attached
                </label>
              )}
              <Slider
                label="How hard is the patient breathing?" value={pif} min={15} max={120} step={5} display={`${pif} L/min`}
                note={`Peak inspiratory flow: ${breathingWords(pif)}. Quiet adult breathing is roughly 20 to 30 L/min; in distress it can exceed 60 L/min. Approximate figures.`}
                onChange={setPif}
              />
              {!deviceMix(id, flow, pif, setting).dependsOnPatient && (
                <p className="text-xs text-slate-400">
                  {device.mixing === 'fixed-performance' ? 'Move the breathing slider: the fraction does not change. That is what "fixed performance" means.' : device.mixing === 'high-flow' ? 'The set flow is meeting the patient’s demand. Push the breathing slider above the gas flow to see dilution begin.' : 'A sealed system: the breathing slider does not change the fraction.'}
                </p>
              )}
            </section>
            <Mixing device={device} flow={flow} pif={pif} setting={setting} />

            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Target saturations">
              <h2 className="text-sm font-semibold text-white">Oxygen is given to a target</h2>
              <dl className="mt-2 space-y-2 text-sm">
                {(['standard', 'lower'] as const).map((b) => (
                  <div key={b} className="rounded-lg border border-slate-800 bg-slate-950/50 p-2">
                    <dt className="font-semibold tabular-nums text-white">{TARGET_BANDS[b].label}</dt>
                    <dd className="mt-0.5 text-slate-300">{TARGET_BANDS[b].text}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-[11px] leading-snug text-slate-400">{TARGET_NOTE}</p>
            </section>
          </div>

          <div className="min-w-0 space-y-4">
            <Facts device={device} />
            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Escalation ladder">
              <h2 className="text-sm font-semibold text-white">The usual ladder</h2>
              <ol className="mt-2 space-y-2">
                {ESCALATION_LADDER.map((step, i) => (
                  <li key={step.step} className={`rounded-lg border p-2 text-sm ${step.devices.indexOf(id) >= 0 ? 'border-sky-400/60 bg-sky-500/5' : 'border-slate-800 bg-slate-950/50'}`}>
                    <div className="font-semibold text-slate-100">{i + 1}. {step.step}{step.devices.indexOf(id) >= 0 ? ' (the selected device sits here)' : ''}</div>
                    <p className="mt-0.5 text-slate-300">{step.text}</p>
                    {step.devices.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {step.devices.map((dv) => (
                          <Button key={dv} variant="outline" active={dv === id} aria-pressed={dv === id} onClick={() => setId(dv)}>{DEVICE_BY_ID[dv].title}</Button>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-xs text-slate-400">The ladder is not climbed one rung at a time: a critically ill patient starts high. Call for help early, at any rung.</p>
            </section>
            <section className="rounded-xl border border-slate-700 bg-slate-900/60 p-3" aria-label="Hazards of oxygen">
              <h2 className="mb-2 text-sm font-semibold text-white">True of every device</h2>
              <div className="text-sm"><LinkedBullets items={GENERAL_HAZARDS} graph={graph} /></div>
            </section>
          </div>
        </div>

        <div className="mt-4"><Scenarios /></div>

        <footer className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
          Education only. Follow local oxygen protocols; delivered oxygen fractions are approximate.
        </footer>
      </div>
    </div>
  );
}

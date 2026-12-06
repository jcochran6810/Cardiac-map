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

/** Schematic line drawings (original, drawn for this page): a face from the front with the device on it, labelled */
function DeviceDrawing({ id, title }: { id: OxygenDeviceId; title: string }) {
  const stroke = '#cbd5e1', accent = '#38bdf8', label = '#94a3b8';
  const face = (
    <g fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="50" cy="50" rx="24" ry="30" />
      <path d="M40 42h6M54 42h6" />
      <path d="M50 46v9l-3 2" />
      <path d="M43 66q7 4 14 0" />
    </g>
  );
  const text = (x: number, y: number, t: string) => <text x={x} y={y} fontSize={8.5} fill={label}>{t}</text>;
  const lead = (d: string) => <path d={d} fill="none" stroke={label} strokeWidth={0.75} />;
  let device: React.ReactNode = null;
  switch (id) {
    case 'nasal-cannula':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinecap="round">
          <path d="M24 50q10 10 23 8M76 50q-10 10 -23 8" /><path d="M47 58v-3M53 58v-3" /><path d="M47 58h6" />
          <path d="M26 54q-4 22 24 40" strokeWidth={1.5} /><path d="M74 54q4 22 -24 40" strokeWidth={1.5} />
        </g>
        {lead('M54 57L92 40')}{text(94, 42, 'two prongs')}
        {lead('M66 86L92 86')}{text(94, 89, 'oxygen tubing')}
      </>);
      break;
    case 'simple-mask':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 44q16 4 15 20q-2 12 -15 12q-13 0 -15 -12q-1 -16 15 -20z" />
          <path d="M50 76v18" strokeWidth={1.5} />
        </g>
        <g fill={accent}><circle cx="40" cy="62" r="1.6" /><circle cx="60" cy="62" r="1.6" /></g>
        {lead('M61 62L92 48')}{text(94, 50, 'side holes:')}{text(94, 60, 'air in, breath out')}
        {lead('M51 90L92 90')}{text(94, 93, 'oxygen in')}
      </>);
      break;
    case 'venturi-mask':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 44q16 4 15 20q-2 12 -15 12q-13 0 -15 -12q-1 -16 15 -20z" />
          <path d="M46 76v8h8v-8" strokeWidth={1.5} />
          <rect x="43" y="84" width="14" height="10" rx="2" fill="#0c4a6e" />
          <path d="M50 94v10" strokeWidth={1.5} />
        </g>
        <path d="M34 89h8M58 89h8" stroke={stroke} strokeWidth={1} strokeDasharray="2 2" />
        {lead('M58 86L92 70')}{text(94, 72, 'color-coded valve')}
        {lead('M66 89L92 89')}{text(94, 92, 'room air drawn in')}
        {text(94, 104, 'oxygen jet')}{lead('M51 101L92 101')}
      </>);
      break;
    case 'non-rebreather':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 44q16 4 15 20q-2 12 -15 12q-13 0 -15 -12q-1 -16 15 -20z" />
          <path d="M44 78q-8 10 -3 24q9 6 18 0q5 -14 -3 -24z" fill="#0c4a6e" />
        </g>
        <g fill={stroke}><rect x="37" y="60" width="5" height="4" rx="1" /><rect x="58" y="60" width="5" height="4" rx="1" /></g>
        {lead('M63 62L92 48')}{text(94, 50, 'one-way valves')}
        {lead('M59 92L92 86')}{text(94, 88, 'reservoir bag:')}{text(94, 98, 'must stay inflated')}
      </>);
      break;
    case 'high-flow-nasal':
      device = (<>
        <g fill="none" stroke={accent} strokeLinecap="round" strokeLinejoin="round">
          <path d="M26 52q12 8 21 6M74 52q-12 8 -21 6" strokeWidth={3.5} /><path d="M46 58v-4M54 58v-4" strokeWidth={3.5} /><path d="M46 58h8" strokeWidth={3.5} />
          <path d="M74 54q6 24 -10 40" strokeWidth={3.5} />
          <rect x="44" y="92" width="26" height="14" rx="2" strokeWidth={1.5} fill="#0c4a6e" />
        </g>
        {lead('M55 56L92 40')}{text(94, 42, 'wide prongs')}
        {lead('M77 74L92 68')}{text(94, 70, 'warmed, humid gas')}
        {lead('M70 99L92 99')}{text(94, 102, 'blender + humidifier')}
      </>);
      break;
    case 'bag-valve-mask':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 44q16 4 15 20q-2 12 -15 12q-13 0 -15 -12q-1 -16 15 -20z" />
          <path d="M64 62h8" />
          <ellipse cx="88" cy="62" rx="16" ry="10" fill="#0c4a6e" />
          <path d="M104 62h6" /><path d="M110 54q14 8 0 16z" strokeWidth={1.5} />
        </g>
        {text(80, 40, 'self-inflating bag')}{lead('M92 43L90 52')}
        {text(104, 84, 'reservoir')}{lead('M116 68L116 76')}
        {text(72, 98, 'mask sealed by hand')}{lead('M60 74L74 90')}
      </>);
      break;
    case 'cpap-niv':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 42q18 4 17 22q-2 14 -17 14q-15 0 -17 -14q-1 -18 17 -22z" />
          <path d="M33 54L26 46M67 54L74 46M34 70L27 76M66 70L73 76" strokeWidth={1.5} />
          <path d="M50 78q0 16 34 16" strokeWidth={3} />
          <rect x="84" y="84" width="30" height="18" rx="2" strokeWidth={1.5} fill="#0c4a6e" />
        </g>
        {lead('M72 47L92 40')}{text(94, 42, 'straps: tight seal')}
        {text(86, 78, 'pressure machine')}
      </>);
      break;
    case 'invasive-ventilation':
      device = (<>
        <g fill="none" stroke={accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <path d="M50 68v-6" strokeWidth={3} /><path d="M50 68q2 22 34 22" strokeWidth={3} />
          <rect x="84" y="78" width="32" height="24" rx="2" strokeWidth={1.5} fill="#0c4a6e" />
          <path d="M89 92h5l3 -8l4 14l3 -6h7" strokeWidth={1.2} />
        </g>
        {lead('M52 64L92 50')}{text(94, 52, 'tube in the trachea')}
        {text(88, 72, 'ventilator')}
      </>);
      break;
  }
  return (
    <svg viewBox="0 0 190 112" className="w-full h-auto" role="img" aria-label={`Schematic drawing: ${title}`}>
      {face}
      {device}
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
      <div className="mx-auto w-full max-w-sm md:hidden"><DeviceDrawing id={device.id} title={device.title} /></div>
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

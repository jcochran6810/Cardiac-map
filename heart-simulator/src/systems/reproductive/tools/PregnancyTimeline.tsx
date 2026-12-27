'use client';

import React, { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { LinkedBullets, LinkedText, NodeChips, NodeLink } from '@/platform/ui/LinkedText';
import { useGraph } from '@/platform/ui/useGraph';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import {
  AXIS_NOTE, BANNER, CONDITION_MARKERS, DIRECTION_ARROW, FETAL_STAGES, FIRST_POSITION, FUNDUS_LANDMARKS, FUNDUS_NOTE, FUNDUS_SYMPHYSIS_WEEK,
  FUNDUS_UMBILICUS_WEEK, FUNDUS_XIPHOID_WEEK, HORMONE_PEAK_LEVEL, HORMONE_TRENDS, JUMPS, LAST_POSITION,
  LEVEL_MAX, LEVEL_MIN, MATERNAL_TRENDS, PHASES, PLACENTAL_STAGES, RELATED_IDS, SCALE_NOTE, SCOPE_NOTE, SOURCE_IDS, TERM_WEEK, TREND_BY_ID,
  UMBILICUS_HEIGHT_CM, XIPHOID_HEIGHT_CM,
  chartSummary, clampPosition, describeTrend, directionAt, fetalStageAt, fundusAt, isMarkerActive, isMarkerAtPeak, levelAt, levelWord, phaseLabel, placentalStageAt,
  positionLabel, rangeLabel, seriesFor, snapshot,
  type HormoneTrendId, type MaternalTrendId, type Stage, type Track, type Trend, type TrendId,
} from '../lib/pregnancyTimeline';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
const PANEL = 'rounded-xl border border-slate-600 bg-cardiac-panel p-3';

// The selected line is told apart from the others by weight, brightness and its end dot, and is always named in words beside the chart.
const C_SELECTED = '#38bdf8';
const C_OTHER = '#64748b';
const C_CURSOR = '#fbbf24';
const C_GRID = '#334155';
const C_LABEL = '#94a3b8';

const WEEKS = LAST_POSITION - FIRST_POSITION + 1;
/** center of a week's column, as a fraction of the axis */
const fraction = (position: number) => (position - FIRST_POSITION + 0.5) / WEEKS;
/** left edge and width of a span of weeks, in percent of the axis */
const span = (from: number, to: number) => ({ left: `${((from - FIRST_POSITION) / WEEKS) * 100}%`, width: `${((to - from + 1) / WEEKS) * 100}%` });

/* ------------------------------------------------------------------ the trend chart */

// The words of the vertical scale sit in their own gutter on the left (PAD_L wide), where no line can run through them.
const VB_W = 320, VB_H = 150, PAD_L = 54, PAD_R = 4, TOP = 16, BOTTOM = 132;

function TrendChart({ track, trends, selected, position }: { track: Track; trends: Trend[]; selected: TrendId; position: number }) {
  const min = track === 'maternal' ? LEVEL_MIN : 0;
  const max = track === 'maternal' ? LEVEL_MAX : HORMONE_PEAK_LEVEL;
  const x = (p: number) => PAD_L + fraction(p) * (VB_W - PAD_L - PAD_R);
  const edge = (p: number) => PAD_L + ((p - FIRST_POSITION) / WEEKS) * (VB_W - PAD_L - PAD_R);
  const y = (level: number) => BOTTOM - ((level - min) / (max - min)) * (BOTTOM - TOP);
  const path = (id: TrendId) => seriesFor(id).map((s, i) => `${i === 0 ? 'M' : 'L'}${x(s.position).toFixed(1)} ${y(s.level).toFixed(1)}`).join(' ');
  const ordered = trends.filter((t) => t.id !== selected).concat(trends.filter((t) => t.id === selected));
  const cx = x(position);
  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="h-auto w-full" role="img" aria-label={`Trend chart. ${chartSummary(track, position)}`}>
      {PHASES.map((ph, i) => (
        <g key={ph.id}>
          {i % 2 === 1 && <rect x={edge(ph.from)} y={TOP - 4} width={edge(ph.to + 1) - edge(ph.from)} height={BOTTOM - TOP + 8} fill="#0f172a" opacity={0.45} />}
          <text x={(edge(ph.from) + edge(ph.to + 1)) / 2} y={9} fontSize={8} fill={C_LABEL} textAnchor="middle">{ph.label}</text>
        </g>
      ))}
      {track === 'maternal' ? (
        <>
          <line x1={PAD_L} x2={VB_W - PAD_R} y1={y(0)} y2={y(0)} stroke={C_LABEL} strokeWidth={0.75} strokeDasharray="3 3" />
          <text x={PAD_L - 4} y={y(0) - 1.5} fontSize={7.5} fill={C_LABEL} textAnchor="end">non-pregnant</text>
          <text x={PAD_L - 4} y={y(0) + 6.5} fontSize={7.5} fill={C_LABEL} textAnchor="end">baseline</text>
          <text x={PAD_L - 4} y={TOP + 6} fontSize={7.5} fill={C_LABEL} textAnchor="end">above</text>
          <text x={PAD_L - 4} y={BOTTOM - 2} fontSize={7.5} fill={C_LABEL} textAnchor="end">below</text>
        </>
      ) : (
        <>
          <line x1={PAD_L} x2={VB_W - PAD_R} y1={y(0)} y2={y(0)} stroke={C_GRID} strokeWidth={0.75} />
          <line x1={PAD_L} x2={VB_W - PAD_R} y1={y(max)} y2={y(max)} stroke={C_GRID} strokeWidth={0.75} strokeDasharray="3 3" />
          <text x={PAD_L - 4} y={y(max) + 1} fontSize={7.5} fill={C_LABEL} textAnchor="end">its own</text>
          <text x={PAD_L - 4} y={y(max) + 9} fontSize={7.5} fill={C_LABEL} textAnchor="end">highest</text>
          <text x={PAD_L - 4} y={y(0) + 2.5} fontSize={7.5} fill={C_LABEL} textAnchor="end">none</text>
        </>
      )}
      <line x1={edge(TERM_WEEK + 1)} x2={edge(TERM_WEEK + 1)} y1={TOP - 4} y2={BOTTOM + 4} stroke={C_LABEL} strokeWidth={0.75} />
      <text x={edge(TERM_WEEK + 1) - 3} y={BOTTOM + 14} fontSize={7.5} fill={C_LABEL} textAnchor="end">birth (drawn at week {TERM_WEEK})</text>
      <text x={PAD_L} y={BOTTOM + 14} fontSize={7.5} fill={C_LABEL}>week {FIRST_POSITION}</text>
      {ordered.map((t) => (
        <path
          key={t.id} d={path(t.id)} fill="none" strokeLinejoin="round" strokeLinecap="round"
          stroke={t.id === selected ? C_SELECTED : C_OTHER} strokeWidth={t.id === selected ? 2.5 : 1} opacity={t.id === selected ? 1 : 0.75}
        />
      ))}
      <line x1={cx} x2={cx} y1={TOP - 4} y2={BOTTOM + 4} stroke={C_CURSOR} strokeWidth={1} />
      <circle cx={cx} cy={y(levelAt(selected, position))} r={3.5} fill={C_SELECTED} stroke="#0f172a" strokeWidth={1} />
    </svg>
  );
}

function TrendPicker({ label, trends, selected, position, onSelect }: {
  label: string; trends: Trend[]; selected: TrendId; position: number; onSelect: (id: TrendId) => void;
}) {
  return (
    <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2" role="group" aria-label={label}>
      {trends.map((t) => {
        const on = t.id === selected;
        const word = levelWord(t.track, levelAt(t.id, position));
        const direction = directionAt(t.id, position);
        return (
          <button
            key={t.id} type="button" aria-pressed={on} onClick={() => onSelect(t.id)}
            className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left ${on ? 'border-sky-400 bg-sky-500/10' : 'border-slate-600 bg-slate-900/50 hover:border-slate-400'} ${FOCUS}`}
          >
            <span className="min-w-0">
              <span className={`block text-sm font-semibold ${on ? 'text-white' : 'text-slate-200'}`}>{t.title}</span>
              <span className="block text-xs text-slate-300">{word}</span>
            </span>
            <span className="shrink-0 text-right text-xs text-slate-300">
              <span aria-hidden="true" className="mr-1 text-base leading-none text-white">{DIRECTION_ARROW[direction]}</span>{direction}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TrendExplanation({ trend, position }: { trend: Trend; position: number }) {
  const graph = useGraph();
  const block = (title: string, items: string[]) => items.length > 0 && (
    <div>
      <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">{title}</h4>
      <div className="text-sm"><LinkedBullets items={items} graph={graph} /></div>
    </div>
  );
  return (
    <section className={`${PANEL} space-y-3`} aria-label={`${trend.title}: explanation`}>
      <div>
        <h3 className="text-base font-semibold text-white">{trend.title}</h3>
        <p className="text-xs text-slate-400">Ranked here: {trend.measure}.</p>
        <p className="mt-1 text-sm text-slate-200" aria-live="polite">{positionLabel(position)}: {describeTrend(trend.id, position).slice(trend.title.length + 2)}.</p>
      </div>
      {block('What changes and why', trend.why)}
      {block('What it means for assessment', trend.assessment)}
      {block('Laboratory values that shift', trend.labs)}
      <div>
        <h4 className="mb-1 text-xs uppercase tracking-wider text-slate-400">Where people and sources differ</h4>
        <p className="text-sm text-slate-300">{trend.uncertainty}</p>
      </div>
      <NodeChips ids={trend.seeAlso} graph={graph} label="Related pages" />
    </section>
  );
}

function TrendTrack({ track, heading, lead, trends, selected, position, onSelect }: {
  track: Track; heading: string; lead: string; trends: Trend[]; selected: TrendId; position: number; onSelect: (id: TrendId) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <section className={PANEL} aria-label={heading}>
        <h2 className="text-sm font-semibold text-white">{heading}</h2>
        <p className="mt-0.5 text-xs text-slate-300">{lead}</p>
        <div className="mt-2"><TrendChart track={track} trends={trends} selected={selected} position={position} /></div>
        <p className="mt-1 text-[11px] leading-snug text-slate-400">
          Bright line: {TREND_BY_ID[selected].title.toLowerCase()}. Yellow line: the week chosen above. Choose a trend below to highlight it and read what it means.
        </p>
        <TrendPicker label={`${heading}: choose a trend to explain`} trends={trends} selected={selected} position={position} onSelect={onSelect} />
      </section>
      <div className="min-w-0"><TrendExplanation trend={TREND_BY_ID[selected]} position={position} /></div>
    </div>
  );
}

/* ------------------------------------------------------------------ where the top of the uterus is felt */

// Front view of the abdomen (original schematic, drawn for this page). Heights are measured up from the pubic symphysis.
const FD_W = 320, FD_H = 258, FD_MID = 128, FD_SYMPHYSIS_Y = 222, FD_PX_PER_CM = 4.3;
const fundusY = (cm: number) => FD_SYMPHYSIS_Y - cm * FD_PX_PER_CM;
const C_UTERUS = '#f472b6';

function FundusDrawing({ position }: { position: number }) {
  const f = fundusAt(position);
  const after = position > TERM_WEEK;
  const base = FD_SYMPHYSIS_Y + 15; // the lower end of the uterus, in the pelvis behind the pubic bone
  const top = Math.min(fundusY(f.heightCm), base - 11);
  const ry = (base - top) / 2, rx = Math.min(44, 9 + 0.42 * (base - top));
  const yUmbilicus = fundusY(UMBILICUS_HEIGHT_CM), yXiphoid = fundusY(XIPHOID_HEIGHT_CM);
  // ruler on the left: the usual height of the top of the uterus at each of these weeks of pregnancy
  const ruler = [FUNDUS_SYMPHYSIS_WEEK, 16, FUNDUS_UMBILICUS_WEEK, 24, 28, 32, FUNDUS_XIPHOID_WEEK];
  const landmark = (yy: number, name: string, week: number) => (
    <g>
      <path d={`M${FD_MID + 9} ${yy}H210`} stroke={C_LABEL} strokeWidth={0.7} strokeDasharray="2 2" />
      <text x={214} y={yy - 1} fontSize={9} fill="#e2e8f0">{name}</text>
      <text x={214} y={yy + 9} fontSize={8} fill={C_LABEL}>reached at about week {week}</text>
    </g>
  );
  return (
    <svg
      viewBox={`0 0 ${FD_W} ${FD_H}`} className="h-auto w-full" role="img"
      aria-label={`Schematic of the abdomen from the front, with the xiphoid process, the umbilicus and the pubic symphysis marked. ${positionLabel(position)}: top of the uterus. ${f.where}`}
    >
      {/* the trunk from the lower chest to the tops of the thighs: flanks, breastbone, lower edge of the ribs and the groin creases */}
      <path d="M66 8C64 50 70 86 68 116C66 146 54 170 56 200C57 222 62 240 64 258H192C194 240 199 222 200 200C202 170 190 146 188 116C186 86 192 50 190 8Z" fill="#0f172a" />
      <g fill="none" stroke="#64748b" strokeWidth={1.4} strokeLinecap="round">
        <path d="M66 8C64 50 70 86 68 116C66 146 54 170 56 200C57 222 62 240 64 258" />
        <path d="M190 8C192 50 186 86 188 116C190 146 202 170 200 200C199 222 194 240 192 258" />
        <path d={`M116 258C120 248 125 242 ${FD_MID} 241C131 242 136 248 140 258`} />
      </g>
      <g fill="none" stroke="#475569" strokeWidth={1.1} strokeLinecap="round">
        <path d={`M${FD_MID} 8V${yXiphoid - 3}`} />
        <path d={`M${FD_MID} ${yXiphoid}C110 ${yXiphoid + 6} 88 ${yXiphoid + 24} 76 ${yXiphoid + 52}`} />
        <path d={`M${FD_MID} ${yXiphoid}C146 ${yXiphoid + 6} 168 ${yXiphoid + 24} 180 ${yXiphoid + 52}`} />
        <path d={`M70 188C88 204 104 217 ${FD_MID - 10} ${FD_SYMPHYSIS_Y + 3}`} /><path d={`M186 188C168 204 152 217 ${FD_MID + 10} ${FD_SYMPHYSIS_Y + 3}`} />
      </g>
      {/* the uterus at this week */}
      <ellipse cx={FD_MID} cy={base - ry} rx={rx} ry={ry} fill={C_UTERUS} fillOpacity={0.22} stroke={C_UTERUS} strokeWidth={1.6} strokeDasharray={f.palpable ? undefined : '3 2.5'} />
      {/* the three landmarks */}
      <path d={`M${FD_MID - 3.5} ${yXiphoid - 3}h7l-3.5 6z`} fill="#94a3b8" />
      <circle cx={FD_MID} cy={yUmbilicus} r={2.6} fill="none" stroke="#e2e8f0" strokeWidth={1.2} />
      <path d={`M${FD_MID - 7} ${FD_SYMPHYSIS_Y}h14`} stroke="#e2e8f0" strokeWidth={3} strokeLinecap="round" />
      {landmark(yXiphoid, 'xiphoid process', FUNDUS_XIPHOID_WEEK)}
      {landmark(yUmbilicus, 'umbilicus', FUNDUS_UMBILICUS_WEEK)}
      {landmark(FD_SYMPHYSIS_Y, 'pubic symphysis', FUNDUS_SYMPHYSIS_WEEK)}
      {/* ruler */}
      <g opacity={after ? 0.45 : 1}>
        <text x={36} y={fundusY(XIPHOID_HEIGHT_CM) - 12} fontSize={8} fill={C_LABEL} textAnchor="middle">week</text>
        <path d={`M44 ${FD_SYMPHYSIS_Y}V${yXiphoid}`} stroke="#475569" strokeWidth={1} />
        {ruler.map((w) => {
          const yy = fundusY(fundusAt(w).heightCm);
          return (
            <g key={w}>
              <path d={`M40 ${yy}h8`} stroke={C_LABEL} strokeWidth={1} />
              <text x={36} y={yy + 3} fontSize={8.5} fill={C_LABEL} textAnchor="end">{w}</text>
            </g>
          );
        })}
      </g>
      {/* the top of the uterus now: a line across the abdomen and a pointer on the ruler */}
      {f.palpable && (
        <g>
          <path d={`M${after ? FD_MID - rx - 6 : 52} ${top}H${FD_MID + rx + 6}`} stroke={C_SELECTED} strokeWidth={1.2} strokeDasharray="5 3" />
          {/* the ruler counts weeks of pregnancy, so nothing points at it after the birth */}
          {!after && <path d={`M52 ${top}l-7 -4v8z`} fill={C_SELECTED} />}
        </g>
      )}
    </svg>
  );
}

function FundusCard({ position }: { position: number }) {
  const f = fundusAt(position);
  return (
    <section className={PANEL} aria-label="Where the top of the uterus is felt">
      <h2 className="text-sm font-semibold text-white">Where the top of the uterus is felt (fundal height)</h2>
      <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div>
          <div className="mx-auto max-w-[352px]"><FundusDrawing position={position} /></div>
          <p className="mt-1 text-[11px] leading-snug text-slate-400">
            Pink shape: the uterus (dashed while it is inside the pelvis and cannot be felt). Blue dashed line: its top at the week chosen above. The ruler on the left shows the usual height at each week of pregnancy (the pointer on it is shown only before the birth).
          </p>
        </div>
        <div className="min-w-0 text-sm">
          <p className="text-slate-200" aria-live="polite"><span className="font-semibold text-white">{positionLabel(position)}: </span>{f.where}</p>
          <h3 className="mb-1 mt-3 text-xs uppercase tracking-wider text-slate-400">The usual landmarks</h3>
          <ul className="list-disc space-y-0.5 pl-5 text-slate-300">
            {FUNDUS_LANDMARKS.map((l) => <li key={l}>{l}</li>)}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">{FUNDUS_NOTE}</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ stages and markers */

function Cursor({ position }: { position: number }) {
  return <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-amber-400" style={{ left: `${fraction(position) * 100}%` }} />;
}

function StageCard({ heading, stages, stage, position }: { heading: string; stages: Stage[]; stage: Stage; position: number }) {
  const graph = useGraph();
  return (
    <section className={PANEL} aria-label={heading}>
      <h2 className="text-sm font-semibold text-white">{heading}</h2>
      <div className="relative mt-2 h-4" aria-hidden="true">
        {stages.map((s, i) => (
          <span
            key={s.id} style={span(s.from, s.to)}
            className={`absolute inset-y-0 border-r border-slate-950 ${s.id === stage.id ? 'bg-sky-400' : i % 2 ? 'bg-slate-600' : 'bg-slate-700'}`}
          />
        ))}
        <Cursor position={position} />
      </div>
      <div aria-live="polite">
        <h3 className="mt-2 text-base font-semibold text-white">{stage.title}</h3>
        <p className="text-xs capitalize text-slate-400">{rangeLabel(stage.from, stage.to)}</p>
      </div>
      <div className="mt-1.5 text-sm"><LinkedBullets items={stage.points} graph={graph} /></div>
    </section>
  );
}

function Markers({ position }: { position: number }) {
  const graph = useGraph();
  return (
    <section className={PANEL} aria-label="When the linked conditions typically present">
      <h2 className="text-sm font-semibold text-white">When the linked conditions typically present</h2>
      <p className="mt-0.5 text-xs text-slate-300">
        Each bar is the usual span; the brighter part is where the condition is most common. A condition can occur outside its bar, and a bar is not a risk estimate.
      </p>
      <ul className="mt-2 space-y-1.5">
        {CONDITION_MARKERS.map((m) => {
          const active = isMarkerActive(m, position);
          const peak = isMarkerAtPeak(m, position);
          const state = peak ? 'most common around now' : active ? 'typically presents around now' : 'not typical at this week';
          return (
            <li key={m.id} className={`rounded-lg border p-2 ${active ? 'border-sky-400/70 bg-sky-500/10' : 'border-slate-700 bg-slate-900/40'}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="text-sm"><NodeLink id={m.id} graph={graph}>{m.label}</NodeLink></span>
                <span className={`text-xs ${active ? 'font-semibold text-sky-100' : 'text-slate-400'}`}>{state} ({rangeLabel(m.from, m.to)})</span>
              </div>
              <div className="relative mt-1 h-2.5 rounded bg-slate-800" aria-hidden="true">
                <span className="absolute inset-y-0 rounded bg-slate-500" style={span(m.from, m.to)} />
                {m.peak && <span className="absolute inset-y-0 rounded bg-sky-400" style={span(m.peak.from, m.peak.to)} />}
                <Cursor position={position} />
              </div>
              {active && <p className="mt-1 text-xs text-slate-300">{m.note}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------ the page */

export default function PregnancyTimeline() {
  const graph = useGraph();
  const sliderId = useId();
  const [position, setPositionRaw] = useState(20);
  const [maternal, setMaternal] = useState<MaternalTrendId>('blood-volume');
  const [hormone, setHormone] = useState<HormoneTrendId>('hcg');
  const setPosition = (p: number) => setPositionRaw(clampPosition(p));
  const now = snapshot(position);
  const sources = SOURCE_IDS.map((id) => SOURCE_BY_ID[id]).filter(Boolean);

  return (
    <div className="h-full overflow-y-auto bg-slate-950 text-slate-200">
      <div className="mx-auto max-w-7xl p-3 sm:p-4">
        <p className="max-w-3xl text-sm text-slate-300">
          <LinkedText
            text="Pick a week and read down the three tracks: the pregnant body ([[phys.maternal-adaptations-to-pregnancy]]), the placenta and its hormones ([[phys.placental-function]]) and the fetus ([[phys.fetal-development]]), then the weeks after birth ([[phys.puerperium]])."
            graph={graph}
          />
        </p>
        <p role="note" className="mt-2 max-w-3xl rounded-md border border-amber-500/60 bg-amber-500/10 p-2 text-xs font-medium text-amber-100">{BANNER}</p>
        <p className="mt-2 max-w-3xl text-xs text-slate-400">{AXIS_NOTE} {SCOPE_NOTE}</p>

        <section className={`${PANEL} sticky top-0 z-10 mt-3 shadow-lg shadow-slate-950/60`} aria-label="Choose a week">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <label htmlFor={sliderId} className="text-sm text-slate-200">Week on the timeline</label>
            <span className="text-sm font-semibold text-white" aria-live="polite">{now.label} <span className="font-normal text-slate-300">· {phaseLabel(position).toLowerCase()}</span></span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Button variant="outline" aria-label="One week earlier" disabled={position <= FIRST_POSITION} onClick={() => setPosition(position - 1)}>−</Button>
            <input
              id={sliderId} type="range" min={FIRST_POSITION} max={LAST_POSITION} step={1} value={position}
              aria-valuetext={`${now.label}, ${phaseLabel(position).toLowerCase()}`}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="h-8 w-full min-w-0 flex-1 accent-sky-500"
            />
            <Button variant="outline" aria-label="One week later" disabled={position >= LAST_POSITION} onClick={() => setPosition(position + 1)}>+</Button>
          </div>
        </section>

        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Jump to a point on the timeline">
          {JUMPS.map((j) => (
            <Button key={j.label} variant="outline" active={position === j.position} aria-pressed={position === j.position} onClick={() => setPosition(j.position)}>{j.label}</Button>
          ))}
        </div>

        <div className="mt-4 space-y-4">
          <TrendTrack
            track="maternal" heading="The pregnant body" trends={MATERNAL_TRENDS} selected={maternal} position={position}
            lead="Eight changes, each ranked against the same person’s non-pregnant baseline (the dashed line)."
            onSelect={(id) => setMaternal(id as MaternalTrendId)}
          />
          <TrendTrack
            track="hormone" heading="Placenta and hormones" trends={HORMONE_TRENDS} selected={hormone} position={position}
            lead="Five hormones, each drawn against its own highest level on this timeline. The heights of different hormones cannot be compared."
            onSelect={(id) => setHormone(id as HormoneTrendId)}
          />
          <FundusCard position={position} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <StageCard heading="The placenta at this week" stages={PLACENTAL_STAGES} stage={placentalStageAt(position)} position={position} />
            <StageCard heading={now.postpartum ? 'The newborn' : 'The embryo or fetus at this week'} stages={FETAL_STAGES} stage={fetalStageAt(position)} position={position} />
          </div>
          <Markers position={position} />

          <section className={PANEL} aria-label="About this model">
            <h2 className="mb-1 text-sm font-semibold text-white">About this model</h2>
            <p className="text-xs leading-relaxed text-slate-300">{BANNER} {SCALE_NOTE}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              It leaves out twins and other multiple pregnancies, pre-existing illness, the hours of labor and birth themselves, and differences between people. {SCOPE_NOTE}
            </p>
            <NodeChips ids={RELATED_IDS} graph={graph} label="Read more" />
            {sources.length > 0 && (
              <p className="mt-2 text-[11px] text-slate-400">General sources for the physiology described: {sources.map((s) => `${s.title} (${s.year})`).join(' · ')}. The lines themselves are hand-drawn for teaching and are not taken from either.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

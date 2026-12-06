'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { IconClose, IconExpand, IconList } from '@/components/ui/icons';
import {
  describeGraph, layoutGraph, visibleGraph, LABEL_METRICS, NODE_METRICS,
  type GraphLayout, type ImpactTier, type LayoutEdge, type LayoutNode,
} from '@/platform/impact/layout';
import type { ConditionImpactGraph, ImpactEdge, ImpactNode, ImpactNodeKind, ImpactRelation } from '@/platform/impact/types';
import { systemsOf } from '@/platform/impact/validate';
import type { KnowledgeGraph } from '@/platform/knowledge/registry';
import { usePlatformLibrary } from '@/platform/library';
import { SYSTEM_BY_ID } from '@/platform/registry/systems';
import type { ReviewStatus, SystemId } from '@/platform/registry/types';
import { SOURCE_BY_ID } from '@/platform/sources/register';
import { usePlatformStore } from '@/store/usePlatformStore';
import { NodeChips } from './LinkedText';
import { useGraph } from './useGraph';

/* ------------------------------------------------------------------ words and marks */

export const KIND_LABEL: Record<ImpactNodeKind, string> = {
  trigger: 'Cause or trigger',
  mechanism: 'Mechanism',
  compensation: 'Body’s response',
  finding: 'Sign or finding',
  complication: 'Complication',
  intervention: 'Treatment',
};
const KINDS: ImpactNodeKind[] = ['trigger', 'mechanism', 'compensation', 'finding', 'complication', 'intervention'];

export const RELATION_LABEL: Record<ImpactRelation, string> = {
  causes: 'Causes',
  contributes: 'Contributes to',
  compensates: 'Compensates',
  associated: 'Associated with',
  conditional: 'Only if… (conditional)',
};
const RELATIONS: ImpactRelation[] = ['causes', 'contributes', 'compensates', 'associated', 'conditional'];

const REVIEW_LABEL: Record<ReviewStatus, string> = {
  draft: 'Draft — not yet reviewed by a clinician',
  'technical-review': 'Technical review — not yet reviewed by a clinician',
  'clinical-review': 'In clinical review',
  approved: 'Clinically reviewed',
  retired: 'Retired',
};

const TIME_LABEL: Record<NonNullable<ImpactEdge['timeScale']>, string> = {
  seconds: 'within seconds', minutes: 'within minutes', hours: 'over hours', days: 'over days', weeks: 'over weeks', chronic: 'over the long term',
};

const systemOf = (id: string) => SYSTEM_BY_ID[id as SystemId] as (typeof SYSTEM_BY_ID)[SystemId] | undefined;
const systemShort = (id: string) => systemOf(id)?.short ?? id;
const systemAccent = (id: string) => systemOf(id)?.accent ?? '#94a3b8';

/** line style per relation (the relation is also written in the label: style is never the only cue) */
const EDGE_STYLE: Record<ImpactRelation, { width: number; dash?: string; cap?: 'round' | 'butt' }> = {
  causes: { width: 1.9 },
  contributes: { width: 1 },
  compensates: { width: 1.9, dash: '6 3' },
  associated: { width: 1.7, dash: '0.1 4.5', cap: 'round' },
  conditional: { width: 1.5, dash: '11 5' },
};
const EDGE_COLOR = '#8a9bb3';
const EDGE_COLOR_STRONG = '#f1f5f9';
const COMPENSATES_COLOR = '#4ade80';

/** A 12 × 12 glyph per node kind (decorative: the kind is in the node's name for assistive technology) */
function KindGlyph({ kind, x = 0, y = 0 }: { kind: ImpactNodeKind; x?: number; y?: number }) {
  const common = { fill: 'none', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <g transform={`translate(${x} ${y})`} aria-hidden>
      {kind === 'trigger' && <path d="M7.2 0.5 2.2 7h3.4l-0.9 4.5 5-6.6H6.4z" fill="#e2e8f0" stroke="none" />}
      {kind === 'mechanism' && <><circle cx="6" cy="6" r="4.6" stroke="#cbd5e1" {...common} /><circle cx="6" cy="6" r="1.6" fill="#cbd5e1" /></>}
      {kind === 'compensation' && <path d="M1 4h9.5M8 1.2 10.8 4 8 6.8M11 9H1.5M4 6.2 1.2 9 4 11.8" stroke="#86efac" {...common} />}
      {kind === 'finding' && <><circle cx="5" cy="5" r="3.7" stroke="#cbd5e1" {...common} /><path d="M7.8 7.8 11.3 11.3" stroke="#cbd5e1" {...common} strokeWidth={1.9} /></>}
      {kind === 'complication' && <><path d="M6 0.8 11.5 11h-11z" stroke="#fbbf24" {...common} /><path d="M6 4.6v3" stroke="#fbbf24" {...common} /><circle cx="6" cy="9.3" r="0.7" fill="#fbbf24" /></>}
      {kind === 'intervention' && <><rect x="0.7" y="0.7" width="10.6" height="10.6" rx="2.4" stroke="#7dd3fc" {...common} /><path d="M6 3.2v5.6M3.2 6h5.6" stroke="#7dd3fc" {...common} /></>}
    </g>
  );
}

/* ------------------------------------------------------------------ the chart (pure: props in, SVG out) */

export interface ImpactChartSvgProps {
  layout: GraphLayout;
  /** the accessible name of the chart */
  label: string;
  selected?: string | null;
  /** systems picked in the filter: nodes of every other system are dimmed (empty = no filter) */
  systems?: string[];
  scale?: number;
  describedBy?: string;
  onSelect?: (id: string | null) => void;
  onNodeKeyDown?: (e: React.KeyboardEvent<SVGGElement>, id: string) => void;
  registerNode?: (id: string, el: SVGGElement | null) => void;
}

function edgeTitle(edge: LayoutEdge, titles: Record<string, string>): string {
  const e = edge.edge;
  const parts = [`${titles[e.from]} → ${RELATION_LABEL[e.relation].toLowerCase()}: ${e.label.replace(/:$/, '')} → ${titles[e.to]}`];
  if (e.qualifiers?.length) parts.push(`${e.relation === 'conditional' ? 'If' : 'Note'}: ${e.qualifiers.join('; ')}`);
  if (e.timeScale) parts.push(`Time course: ${TIME_LABEL[e.timeScale]}`);
  if (edge.back) parts.push('Feedback loop: this arrow returns to an earlier step');
  return parts.join('. ');
}

/** The flowchart itself. It keeps no state and reads nothing from the page, so it also renders on a server. */
export function ImpactChartSvg({ layout, label, selected = null, systems = [], scale = 1, describedBy, onSelect, onNodeKeyDown, registerNode }: ImpactChartSvgProps) {
  const [focused, setFocused] = useState<string | null>(null);
  const titles: Record<string, string> = {};
  const systemById: Record<string, string> = {};
  layout.nodes.forEach((b) => { titles[b.id] = b.node.title; systemById[b.id] = b.node.system; });
  const filtered = (id: string) => systems.length > 0 && systems.indexOf(systemById[id]) < 0;
  const near: Record<string, true> = {};
  if (selected) {
    near[selected] = true;
    layout.edges.forEach((e) => { if (e.from === selected) near[e.to] = true; if (e.to === selected) near[e.from] = true; });
  }
  const M = NODE_METRICS;
  const L = LABEL_METRICS;

  const edgeState = (e: LayoutEdge): 'strong' | 'dim' | 'plain' => {
    if (selected) return e.from === selected || e.to === selected ? 'strong' : 'dim';
    return filtered(e.from) || filtered(e.to) ? 'dim' : 'plain';
  };
  const edgeColor = (e: LayoutEdge, state: string) => (e.relation === 'compensates' ? COMPENSATES_COLOR : state === 'strong' ? EDGE_COLOR_STRONG : EDGE_COLOR);
  // dimmed edges first, highlighted ones last (on top)
  const rank = { dim: 0, plain: 1, strong: 2 };
  const edges = layout.edges.map((e) => ({ e, state: edgeState(e) })).sort((a, b) => rank[a.state] - rank[b.state]);

  return (
    <svg
      role="group"
      aria-label={label}
      aria-describedby={describedBy}
      width={Math.round(layout.width * scale)}
      height={Math.round(layout.height * scale)}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="block select-none"
      style={{ fontFamily: 'inherit', maxWidth: 'none' }}
    >
      <g aria-hidden>
        {edges.map(({ e, state }) => {
          const style = EDGE_STYLE[e.relation];
          const color = edgeColor(e, state);
          return (
            <g key={e.key} opacity={state === 'dim' ? 0.22 : 1}>
              <title>{edgeTitle(e, titles)}</title>
              <path d={e.d} fill="none" stroke={color} strokeWidth={style.width + (state === 'strong' ? 0.7 : 0)} strokeDasharray={style.dash} strokeLinecap={style.cap ?? 'butt'} />
              {/* a wide invisible stroke: easier to hover */}
              <path d={e.d} fill="none" stroke="transparent" strokeWidth={12} />
              <path d="M0 0-9-4.2-7.2 0-9 4.2z" fill={color} transform={`translate(${e.arrow.x} ${e.arrow.y}) rotate(${e.arrow.angle})`} />
            </g>
          );
        })}
        {edges.map(({ e, state }) => {
          const l = e.label;
          const cx = l.x + l.w / 2;
          return (
            <g key={e.key} opacity={state === 'dim' ? 0.3 : 1}>
              <title>{edgeTitle(e, titles)}</title>
              <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={4} fill="#0b1322" fillOpacity={0.94} stroke={state === 'strong' ? '#64748b' : '#1e293b'} strokeWidth={1} />
              <text x={cx} textAnchor="middle" fontSize={10} fill={state === 'strong' ? '#f8fafc' : '#cbd5e1'}>
                {l.tag && <tspan x={cx} y={l.y + L.padY + 9} fontStyle="italic" fontWeight={600} fill={e.relation === 'compensates' ? '#86efac' : '#93c5fd'}>{l.tag}</tspan>}
                {l.lines.map((line, i) => <tspan key={i} x={cx} y={l.y + L.padY + 9 + (i + (l.tag ? 1 : 0)) * L.lineHeight}>{line}</tspan>)}
              </text>
            </g>
          );
        })}
      </g>
      {layout.nodes.map((b: LayoutNode) => {
        const n = b.node;
        const isSelected = selected === b.id;
        const dim = selected ? !near[b.id] : filtered(b.id);
        const accent = systemAccent(n.system);
        const rx = M.stripe;
        const clip = `M${b.x + rx} ${b.y}v${b.h}a${rx} ${rx} 0 0 1 ${-rx} ${-rx}v${-(b.h - 2 * rx)}a${rx} ${rx} 0 0 1 ${rx} ${-rx}z`;
        return (
          <g
            key={b.id}
            ref={(el) => registerNode?.(b.id, el)}
            role="button"
            tabIndex={0}
            aria-label={`${systemShort(n.system)}: ${n.title}. ${KIND_LABEL[n.kind]}`}
            aria-pressed={isSelected}
            data-node={b.id}
            opacity={dim ? 0.42 : 1}
            style={{ cursor: 'pointer', outline: 'none' }}
            onClick={() => onSelect?.(isSelected ? null : b.id)}
            onKeyDown={(e) => onNodeKeyDown?.(e, b.id)}
            onFocus={() => setFocused(b.id)}
            onBlur={() => setFocused((f) => (f === b.id ? null : f))}
          >
            {(focused === b.id || isSelected) && (
              <rect x={b.x - 3.5} y={b.y - 3.5} width={b.w + 7} height={b.h + 7} rx={rx + 3} fill="none" stroke={isSelected ? '#38bdf8' : '#e2e8f0'} strokeWidth={2} strokeDasharray={isSelected ? undefined : '4 3'} />
            )}
            <rect
              x={b.x} y={b.y} width={b.w} height={b.h} rx={rx}
              fill={isSelected ? '#16233a' : '#111c2e'}
              stroke={n.kind === 'complication' ? '#b45309' : '#4b5d78'}
              strokeWidth={n.kind === 'complication' ? 1.6 : 1.1}
              strokeDasharray={n.kind === 'intervention' ? '5 3' : undefined}
            />
            <path d={clip} fill={accent} />
            <text x={b.x + M.stripe + M.padX} y={b.y + M.systemBaseline} fontSize={10} fill="#a5b4c8" style={{ letterSpacing: '0.02em' }}>{systemShort(n.system)}</text>
            <KindGlyph kind={n.kind} x={b.x + b.w - M.glyph - 3} y={b.y + 7} />
            <text x={b.x + M.stripe + M.padX} fontSize={12} fontWeight={600} fill="#f1f5f9">
              {b.lines.map((line, i) => <tspan key={i} x={b.x + M.stripe + M.padX} y={b.y + M.titleBaseline + i * M.lineHeight}>{line}</tspan>)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** What the shapes and lines mean */
export function ImpactLegend() {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-300" aria-label="Legend">
      <span className="text-slate-400">Boxes:</span>
      {KINDS.map((k) => (
        <span key={k} className="inline-flex items-center gap-1.5">
          <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden><KindGlyph kind={k} /></svg>{KIND_LABEL[k]}
        </span>
      ))}
      <span className="basis-full h-0" aria-hidden />
      <span className="text-slate-400">Arrows:</span>
      {RELATIONS.map((r) => (
        <span key={r} className="inline-flex items-center gap-1.5">
          <svg width={30} height={8} viewBox="0 0 30 8" aria-hidden>
            <path d="M0 4h24" fill="none" stroke={r === 'compensates' ? COMPENSATES_COLOR : '#cbd5e1'} strokeWidth={EDGE_STYLE[r].width} strokeDasharray={EDGE_STYLE[r].dash} strokeLinecap={EDGE_STYLE[r].cap ?? 'butt'} />
            <path d="M30 4 22 0.6 23.6 4 22 7.4z" fill={r === 'compensates' ? COMPENSATES_COLOR : '#cbd5e1'} />
          </svg>
          {RELATION_LABEL[r]}
        </span>
      ))}
      <span className="basis-full text-slate-400">The colored stripe and the first line of a box name the body system. An arrow that runs backwards closes a feedback loop.</span>
    </div>
  );
}

/* ------------------------------------------------------------------ interactive pieces */

/** Width of an element's content box, in steps (so a few pixels of resize do not redraw the chart) */
function useContentWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setWidth(Math.floor(el.clientWidth / 16) * 16);
    read();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', read);
      return () => window.removeEventListener('resize', read);
    }
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

function ChartArea({ graph, tier, title, selected, onSelect, systems, big, describedBy }: {
  graph: ConditionImpactGraph; tier: ImpactTier; title: string; selected: string | null; onSelect: (id: string | null) => void;
  systems: string[]; big?: boolean; describedBy?: string;
}) {
  const [ref, width] = useContentWidth<HTMLDivElement>();
  const scale = big && width >= 900 ? 1.15 : 1;
  const layout = useMemo(() => {
    if (width <= 0) return null;
    const room = Math.floor((width - 4) / scale);
    // narrow containers (phones) read top to bottom. Wider ones read left to right when the whole chart fits; a chart
    // too long for that also reads top to bottom, so it grows down the page and never needs sideways scrolling
    if (room >= 640) {
      const across = layoutGraph(graph, { tier, width: room, orientation: 'horizontal' });
      if (across.width <= room) return across;
    }
    return layoutGraph(graph, { tier, width: room, orientation: 'vertical' });
  }, [graph, tier, width, scale]);
  const els = useRef<Record<string, SVGGElement | null>>({});
  const register = useCallback((id: string, el: SVGGElement | null) => { els.current[id] = el; }, []);

  const onNodeKeyDown = useCallback((e: React.KeyboardEvent<SVGGElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      // Space must not scroll the page or reach the simulator's own shortcut
      e.preventDefault();
      e.stopPropagation();
      onSelect(selected === id ? null : id);
      return;
    }
    if (e.key === 'Escape') {
      if (selected) { e.stopPropagation(); onSelect(null); }
      return;
    }
    const forward = e.key === 'ArrowRight' || e.key === 'ArrowDown';
    const backward = e.key === 'ArrowLeft' || e.key === 'ArrowUp';
    if (!forward && !backward) return;
    e.preventDefault();
    e.stopPropagation();
    const { edges } = visibleGraph(graph, tier);
    const step = forward ? edges.find((x) => x.from === id) : edges.find((x) => x.to === id);
    const next = step ? (forward ? step.to : step.from) : null;
    if (!next) return;
    onSelect(next);
    const el = els.current[next];
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }, [graph, tier, onSelect, selected]);

  return (
    <div
      ref={ref}
      className={`relative overflow-auto rounded-lg border border-slate-700 bg-slate-950/60 ${big ? 'h-full min-h-0' : 'min-h-[120px]'}`}
      // both directions pan natively: a sideways drag scrolls the chart, an up/down drag still scrolls the page
      style={{ touchAction: 'pan-x pan-y', overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch' }}
    >
      {layout && (
        <div className="p-0.5" style={{ width: 'max-content', minWidth: '100%' }}>
          <div style={{ width: Math.round(layout.width * scale), margin: '0 auto' }}>
            <ImpactChartSvg
              layout={layout}
              label={`Flowchart: how ${title} can affect the body. ${layout.nodes.length} steps. Tab moves between steps; the arrow keys follow the arrows; Enter opens the details.`}
              selected={selected}
              systems={systems}
              scale={scale}
              describedBy={describedBy}
              onSelect={onSelect}
              onNodeKeyDown={onNodeKeyDown}
              registerNode={register}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function cite(id: string): { text: string; full: string; url?: string } {
  const s = SOURCE_BY_ID[id];
  if (!s) return { text: id, full: id };
  const first = s.by.split(/[,;]/)[0].trim();
  const many = /,|;|et al/.test(s.by);
  return { text: `${first}${many ? ' et al.' : ''}, ${s.where}`, full: `${s.title}. ${s.by}. ${s.where}.`, url: s.url ?? (s.doi ? `https://doi.org/${s.doi}` : undefined) };
}

function SystemDot({ system }: { system: string }) {
  return <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: systemAccent(system) }} aria-hidden />;
}

function NodeDetails({ graph, tier, node, knowledge, onSelect, onClose }: {
  graph: ConditionImpactGraph; tier: ImpactTier; node: ImpactNode | null; knowledge: KnowledgeGraph;
  onSelect: (id: string) => void; onClose: () => void;
}) {
  if (!node) {
    return (
      <div className="rounded-lg border border-dashed border-slate-700 p-3 text-xs leading-relaxed text-slate-400">
        Select a box to read what happens at that step, when it applies and where to read more. With a keyboard: Tab to a box, Enter to open it, arrow keys to follow the arrows, Escape to close.
      </div>
    );
  }
  const { nodes, edges } = visibleGraph(graph, tier);
  const titleOf = (id: string) => nodes.find((n) => n.id === id)?.title ?? id;
  const incoming = edges.filter((e) => e.to === node.id);
  const outgoing = edges.filter((e) => e.from === node.id);
  const edgeRow = (e: ImpactEdge, other: string, key: string) => (
    <li key={key} className="leading-snug">
      <button
        type="button"
        onClick={() => onSelect(other)}
        className="text-left text-sky-300 underline decoration-sky-300/40 underline-offset-2 hover:decoration-sky-300 touch:py-1.5"
      >
        {titleOf(other)}
      </button>
      <span className="text-slate-400"> — {RELATION_LABEL[e.relation].toLowerCase()}: {e.label.replace(/:$/, '')}</span>
      {e.timeScale && <span className="text-slate-300"> · {TIME_LABEL[e.timeScale]}</span>}
      {e.qualifiers && e.qualifiers.length > 0 && <span className="block text-amber-200/90">{e.relation === 'conditional' ? 'If: ' : 'Note: '}{e.qualifiers.join('; ')}</span>}
    </li>
  );
  return (
    <div className="rounded-lg border border-slate-600 bg-slate-900/80 p-3 text-sm" role="region" aria-live="polite" aria-label={`Details: ${node.title}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1.5"><SystemDot system={node.system} />{systemOf(node.system)?.label ?? node.system}</span>
            <span className="inline-flex items-center gap-1.5 rounded border border-slate-600 px-1.5 py-0.5">
              <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden><KindGlyph kind={node.kind} /></svg>{KIND_LABEL[node.kind]}
            </span>
            {node.tier === 'advanced' && <span className="rounded border border-slate-600 px-1.5 py-0.5">Advanced</span>}
          </div>
          <h4 className="mt-1 text-base font-semibold leading-snug text-white">{node.title}</h4>
        </div>
        <Button variant="outline" onClick={onClose} aria-label="Close details" className="shrink-0"><IconClose size={14} /></Button>
      </div>
      <p className="mt-2 leading-relaxed text-slate-200">{node.plain}</p>
      {tier === 'advanced' && node.advanced && (
        <p className="mt-2 border-l-2 border-slate-600 pl-2 text-[13px] leading-relaxed text-slate-300"><span className="font-semibold text-slate-200">Mechanism: </span>{node.advanced}</p>
      )}
      {tier === 'overview' && node.advanced && <p className="mt-2 text-xs text-slate-400">Switch to Advanced to read the deeper mechanism.</p>}
      {node.qualifiers && node.qualifiers.length > 0 && (
        <div className="mt-2 text-[13px] text-amber-200/90">
          <span className="font-semibold">When it applies: </span>{node.qualifiers.join('; ')}
        </div>
      )}
      {incoming.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">What leads here</div>
          <ul className="space-y-1.5 text-[13px]">{incoming.map((e, i) => edgeRow(e, e.from, `in${i}`))}</ul>
        </div>
      )}
      {outgoing.length > 0 && (
        <div className="mt-3">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-400">What it leads to</div>
          <ul className="space-y-1.5 text-[13px]">{outgoing.map((e, i) => edgeRow(e, e.to, `out${i}`))}</ul>
        </div>
      )}
      {node.refs && node.refs.length > 0 && <NodeChips ids={node.refs} graph={knowledge} label="Read more" />}
      {node.sources && node.sources.length > 0 && (
        <p className="mt-3 text-[11px] leading-relaxed text-slate-400">Sources for this step: {node.sources.map((s) => cite(s).text).join(' · ')}</p>
      )}
    </div>
  );
}

function TextVersion({ graph, tier }: { graph: ConditionImpactGraph; tier: ImpactTier }) {
  const lines = useMemo(() => describeGraph(graph, tier, (n) => `${n.title} [${systemShort(n.system)}]`), [graph, tier]);
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-950/60 p-3 text-sm leading-relaxed text-slate-200">
      <p>{graph.accessibleSummary}</p>
      <h4 className="mt-3 text-[10px] font-normal uppercase tracking-wider text-slate-400">Step by step ({tier === 'overview' ? 'overview' : 'with advanced mechanisms'})</h4>
      <ol className="mt-1 list-decimal space-y-1 pl-6 text-[13px] text-slate-300">
        {lines.map((l, i) => <li key={i}>{l}</li>)}
      </ol>
    </div>
  );
}

/** Full screen: a modal dialog; focus moves in, stays in, and goes back to where it was on close */
function FullScreen({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => { if (before && document.contains(before)) before.focus(); };
  }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; }
    if (e.key !== 'Tab' || !ref.current) return;
    const list = Array.from(ref.current.querySelectorAll<HTMLElement | SVGElement>('button:not([disabled]), a[href], [tabindex="0"]'));
    if (!list.length) return;
    const first = list[0]; const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-label={label} onKeyDown={onKeyDown} className="fixed inset-0 z-[95] flex flex-col bg-slate-950 text-slate-200">
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-700 px-3 py-2">
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{label}</h2>
        <Button ref={closeRef} variant="outline" onClick={onClose}><IconClose size={14} />Close</Button>
      </div>
      {children}
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------------ the section */

/**
 * "Multisystem effects": the authored flowchart of how one condition can affect the rest of the body. Collapsed by
 * default; it opens in place (no navigation), and a link to `…#multisystem-effects` opens it through the store.
 */
export default function MultisystemEffects({ conditionId, title }: { conditionId: string; title: string }) {
  const lib = usePlatformLibrary();
  const knowledge = useGraph();
  const effectsOpen = usePlatformStore((s) => s.effectsOpen);
  const setEffectsOpen = usePlatformStore((s) => s.setEffectsOpen);
  const [open, setOpen] = useState(false);
  const [tier, setTier] = useState<ImpactTier>('overview');
  const [asText, setAsText] = useState(false);
  const [full, setFull] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [systems, setSystems] = useState<string[]>([]);
  const rootRef = useRef<HTMLElement>(null);
  const uid = useId();
  const panelId = `${uid}-panel`;
  const summaryId = `${uid}-summary`;

  const graph = lib?.graphs[conditionId] ?? null;

  // a link elsewhere asked for this chart: open it, bring it into view, and forget the request
  useEffect(() => {
    if (effectsOpen !== conditionId) return;
    setOpen(true);
    setEffectsOpen(null);
    const t = window.setTimeout(() => rootRef.current?.scrollIntoView({ block: 'start' }), 0);
    return () => window.clearTimeout(t);
  }, [effectsOpen, conditionId, setEffectsOpen]);

  // another condition: start clean
  useEffect(() => { setSelected(null); setSystems([]); setFull(false); }, [conditionId]);

  // a step hidden by the Overview tier cannot stay selected
  const selectedNode = useMemo(() => {
    if (!graph || !selected) return null;
    return visibleGraph(graph, tier).nodes.find((n) => n.id === selected) ?? null;
  }, [graph, tier, selected]);

  if (lib && !graph) return null;

  const present = graph ? systemsOf(graph) : [];
  const shown = graph ? visibleGraph(graph, tier) : null;
  const hasAdvanced = !!graph && graph.nodes.some((n) => n.tier === 'advanced');
  const toggleSystem = (s: string) => setSystems((cur) => (cur.indexOf(s) >= 0 ? cur.filter((x) => x !== s) : cur.concat(s)));

  const controls = graph && (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Level of detail" className="inline-flex gap-1">
        <Button variant="outline" active={tier === 'overview'} aria-pressed={tier === 'overview'} onClick={() => setTier('overview')}>Overview</Button>
        <Button variant="outline" active={tier === 'advanced'} aria-pressed={tier === 'advanced'} disabled={!hasAdvanced} onClick={() => setTier('advanced')} title={hasAdvanced ? undefined : 'This chart has no advanced steps'}>Advanced</Button>
      </div>
      <Button variant="outline" active={asText} aria-pressed={asText} onClick={() => setAsText((v) => !v)}><IconList size={14} />Text version</Button>
    </div>
  );

  const filter = graph && present.length > 1 && !asText && (
    <div role="group" aria-label="Highlight body systems" className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] text-slate-400">Highlight:</span>
      {present.map((s) => {
        const on = systems.indexOf(s) >= 0;
        return (
          <button
            key={s}
            type="button"
            aria-pressed={on}
            onClick={() => toggleSystem(s)}
            className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-2.5 text-xs touch:min-h-[40px] touch:px-3 ${on ? 'border-sky-400 bg-sky-500/15 text-white' : 'border-slate-600 bg-slate-800/60 text-slate-300 hover:border-slate-400'}`}
          >
            <SystemDot system={s} />{systemShort(s)}{on && <span aria-hidden> ✓</span>}
          </button>
        );
      })}
      {systems.length > 0 && <button type="button" onClick={() => setSystems([])} className="min-h-[32px] px-1.5 text-xs text-sky-300 underline underline-offset-2 touch:min-h-[40px]">Show all</button>}
    </div>
  );

  const footer = graph && (
    <p className="text-[11px] leading-relaxed text-slate-400">
      Sources:{' '}
      {graph.sourceRefs.map((id, i) => {
        const c = cite(id);
        return (
          <React.Fragment key={id}>
            {i > 0 && ' · '}
            {c.url
              ? <a href={c.url} target="_blank" rel="noopener noreferrer" title={c.full} className="text-slate-300 underline decoration-slate-500 underline-offset-2 hover:text-white">{c.text}</a>
              : <span title={c.full} className="text-slate-300">{c.text}</span>}
          </React.Fragment>
        );
      })}
      . Education only — possible effects, not what happens in every patient.
    </p>
  );

  return (
    <section ref={rootRef} id="multisystem-effects" className="mt-4 scroll-mt-4 rounded-xl border border-slate-700 bg-slate-900/50" aria-label={`Multisystem effects of ${title}`}>
      <h3 className="m-0 text-base font-normal">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          onKeyDown={(e) => { if (e.key === ' ') e.stopPropagation(); }}
          className="flex w-full min-h-[52px] items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-800/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-slate-400" aria-hidden>
            <path d={open ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'} />
          </svg>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-white">Multisystem effects</span>
            <span className="block text-xs text-slate-400">{graph ? `How ${title} can affect the rest of the body` : 'Loading…'}</span>
          </span>
          {graph && (
            <span className="flex max-w-[55%] flex-wrap justify-end gap-1">
              {present.map((s) => (
                <span key={s} className="inline-flex items-center gap-1 rounded-full border border-slate-600 bg-slate-800/70 px-2 py-0.5 text-[10px] text-slate-200">
                  <SystemDot system={s} />{systemShort(s)}
                </span>
              ))}
            </span>
          )}
        </button>
      </h3>

      {open && graph && shown && (
        <div id={panelId} className="space-y-3 border-t border-slate-700 p-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className={`inline-flex items-center rounded border px-2 py-1 text-[11px] font-medium ${graph.reviewStatus === 'approved' ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200' : 'border-amber-500/50 bg-amber-500/10 text-amber-200'}`}>
              {REVIEW_LABEL[graph.reviewStatus] ?? graph.reviewStatus}
            </span>
            <span className="text-[11px] text-slate-400">Applies to: <span className="text-slate-200">{graph.population}</span></span>
            <span className="grow" />
            {controls}
            <Button variant="outline" onClick={() => setFull(true)}><IconExpand size={14} />Full screen</Button>
          </div>
          {graph.localizedReason && (
            <p className="rounded border border-slate-700 bg-slate-800/40 px-2.5 py-2 text-xs leading-relaxed text-slate-300">
              <span className="font-semibold text-slate-200">Why this chart is small: </span>{graph.localizedReason}
            </p>
          )}
          <p id={summaryId} className="sr-only">{graph.accessibleSummary}</p>
          {filter}
          {asText ? <TextVersion graph={graph} tier={tier} /> : (
            <>
              {!full && <ChartArea graph={graph} tier={tier} title={title} selected={selectedNode?.id ?? null} onSelect={setSelected} systems={systems} describedBy={summaryId} />}
              <p className="text-[11px] text-slate-400">
                {shown.nodes.length} steps{tier === 'overview' && hasAdvanced ? ` (Advanced shows ${graph.nodes.length})` : ''}. Select a box for details; swipe the chart sideways if it is wider than the screen.
              </p>
              <NodeDetails graph={graph} tier={tier} node={selectedNode} knowledge={knowledge} onSelect={setSelected} onClose={() => setSelected(null)} />
              <ImpactLegend />
            </>
          )}
          {footer}
        </div>
      )}

      {full && graph && (
        <FullScreen label={`Multisystem effects: ${title}`} onClose={() => setFull(false)}>
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-800 px-3 py-2">
            {controls}
            {filter}
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:flex-row">
            <div className="min-h-0 min-w-0 flex-[3] lg:flex-1">
              {asText
                ? <div className="h-full overflow-auto"><TextVersion graph={graph} tier={tier} /></div>
                : <ChartArea graph={graph} tier={tier} title={title} selected={selectedNode?.id ?? null} onSelect={setSelected} systems={systems} big describedBy={summaryId} />}
            </div>
            <div className="min-h-0 flex-[2] space-y-3 overflow-auto lg:w-[22rem] lg:flex-none">
              {!asText && <NodeDetails graph={graph} tier={tier} node={selectedNode} knowledge={knowledge} onSelect={setSelected} onClose={() => setSelected(null)} />}
              {!asText && <ImpactLegend />}
              {footer}
            </div>
          </div>
        </FullScreen>
      )}
    </section>
  );
}

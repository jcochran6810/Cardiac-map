'use client';

import React, { useCallback, useRef, useState } from 'react';
import { parseMarkup } from '@/platform/knowledge/markup';
import { KIND_LABEL, type KnowledgeGraph } from '@/platform/knowledge/registry';
import { hrefOfNode, openNode } from '@/platform/nav';

/**
 * A link to a canonical page, wherever it lives. A real <a href> (so it can be opened in a new tab, copied or read by
 * a screen reader as a link); a plain click opens the page inside the app and keeps Back working. Hover or keyboard
 * focus shows a short preview; touch never needs the preview: one tap opens the page.
 */
export function NodeLink({ id, anchor, graph, children, className = '' }: {
  id: string; anchor?: string; graph: KnowledgeGraph; children?: React.ReactNode; className?: string;
}) {
  const node = graph.nodes[id];
  const [open, setOpen] = useState(false);
  const [below, setBelow] = useState(true);
  const timer = useRef(0);
  const ref = useRef<HTMLAnchorElement>(null);
  const show = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const r = ref.current?.getBoundingClientRect();
      if (r) setBelow(r.bottom + 150 < window.innerHeight);
      setOpen(true);
    }, 250);
  }, []);
  const hide = useCallback(() => { window.clearTimeout(timer.current); setOpen(false); }, []);
  // a page that is not loaded yet (or does not exist): plain words, never a dead link
  if (!node) return <>{children ?? id}</>;
  const previewId = `preview-${id.replace(/[^a-z0-9]/g, '-')}`;
  return (
    <span className="relative inline">
      <a
        ref={ref}
        href={hrefOfNode(id, anchor)}
        className={`text-sky-300 underline decoration-sky-300/40 decoration-1 underline-offset-2 hover:decoration-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400 rounded-sm ${className}`}
        aria-describedby={open ? previewId : undefined}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab / window: the browser's own
          e.preventDefault();
          hide();
          openNode(id, anchor);
        }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(); }}
        onPointerLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => { if (e.key === 'Escape') hide(); }}
      >
        {children ?? node.title}
      </a>
      {open && (
        <span
          id={previewId}
          role="tooltip"
          className={`absolute left-0 z-[80] w-[min(20rem,80vw)] rounded-lg border border-slate-600 bg-slate-900 p-3 text-left shadow-2xl pointer-events-none ${below ? 'top-full mt-1' : 'bottom-full mb-1'}`}
        >
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">{KIND_LABEL[node.kind]}{node.review !== 'approved' ? ' · draft, not yet clinically reviewed' : ''}</span>
          <span className="block text-sm font-semibold text-white mt-0.5">{node.title}</span>
          <span className="block text-xs text-slate-300 mt-1 leading-relaxed">{node.summary}</span>
        </span>
      )}
    </span>
  );
}

/** Text written with [[id]], [[id|label]] and [[id#anchor|label]] links */
export function LinkedText({ text, graph, self }: { text: string; graph: KnowledgeGraph; self?: string }) {
  const segments = parseMarkup(text, (id) => graph.nodes[id]?.title);
  return (
    <>
      {segments.map((s, i) => (s.ref && s.ref.targetId !== self
        ? <NodeLink key={i} id={s.ref.targetId} anchor={s.ref.anchor} graph={graph}>{s.text}</NodeLink>
        : <React.Fragment key={i}>{s.text}</React.Fragment>))}
    </>
  );
}

/** A bullet list of linked text, in the style of CardioSim's reading pages */
export function LinkedBullets({ items, graph, self }: { items: string[]; graph: KnowledgeGraph; self?: string }) {
  return (
    <ul className="space-y-1.5">
      {items.map((d, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-cardiac-accent mt-[1px] shrink-0" aria-hidden>•</span>
          <span className="text-slate-300 leading-relaxed"><LinkedText text={d} graph={graph} self={self} /></span>
        </li>
      ))}
    </ul>
  );
}

/** A row of chips linking to canonical pages (related items, panel members …) */
export function NodeChips({ ids, graph, label }: { ids: string[]; graph: KnowledgeGraph; label?: string }) {
  const valid = ids.filter((id) => graph.nodes[id]);
  if (!valid.length) return null;
  return (
    <div className="mt-3">
      {label && <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1">{label}</div>}
      <div className="flex flex-wrap gap-1.5">
        {valid.map((id) => (
          <a
            key={id}
            href={hrefOfNode(id)}
            onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openNode(id); }}
            className="inline-flex items-center px-2 py-1 touch:px-3 touch:min-h-[40px] rounded border border-slate-600 bg-slate-800/60 text-xs text-slate-200 hover:border-sky-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
            title={graph.nodes[id].summary}
          >
            {graph.nodes[id].title}
          </a>
        ))}
      </div>
    </div>
  );
}

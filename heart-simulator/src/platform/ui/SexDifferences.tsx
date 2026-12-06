'use client';

import React from 'react';
import type { SystemId } from '@/platform/registry/types';
import { SEX_DIFFERENCES, type SexLink } from '@/platform/sexDifferences';
import { hrefOfNode, openNode } from '@/platform/nav';

const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0);

function Links({ title, links }: { title: string; links?: SexLink[] }) {
  if (!links || !links.length) return null;
  return (
    <div className="mt-2">
      <h5 className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{title}</h5>
      <ul className="mt-1 flex flex-wrap gap-1.5">
        {links.map((l) => (
          <li key={l.id}>
            <a
              href={hrefOfNode(l.id)}
              onClick={(e) => { if (!plain(e)) return; e.preventDefault(); openNode(l.id); }}
              className="inline-flex min-h-[32px] items-center rounded-md border border-slate-600 px-2 text-xs text-sky-200 hover:border-sky-400"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Where a system differs between the sexes: one short note and links to the female, male and shared pages.
 * Renders nothing for a system that does not differ. There is no male / female switch anywhere on the platform.
 */
export default function SexDifferences({ id, className = '' }: { id: SystemId; className?: string }) {
  const d = SEX_DIFFERENCES[id];
  if (!d) return null;
  return (
    <section className={className} aria-label="Female and male differences">
      <h4 className="text-xs font-semibold text-slate-200">Female and male differences</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-300">{d.note}</p>
      <Links title="Female" links={d.female} />
      <Links title="Male" links={d.male} />
      <Links title="Both" links={d.both} />
    </section>
  );
}

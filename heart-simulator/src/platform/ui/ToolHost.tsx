'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { TOOL_BY_ID } from '@/platform/knowledge/tools';
import { SYSTEM_BY_ID } from '@/platform/registry/systems';
import { goBody, hrefOf, openSystem } from '@/platform/nav';
import { TOOL_LOADERS } from '@/systems/modules';
import { Crumbs, DraftBanner } from './PlatformScreen';

const loading = () => <p className="py-10 text-center text-sm text-slate-400" role="status">Loading the tool…</p>;
const TOOL_VIEW: Record<string, React.ComponentType> = {
  'tool.abg-trainer': dynamic(() => import('@/systems/respiratory/tools/AbgTrainer'), { ssr: false, loading }),
  'tool.ventilator-lab': dynamic(() => import('@/systems/respiratory/tools/VentilatorLab'), { ssr: false, loading }),
  'tool.spirometry-lab': dynamic(() => import('@/systems/respiratory/tools/SpirometryLab'), { ssr: false, loading }),
  'tool.oxygen-delivery': dynamic(() => import('@/systems/respiratory/tools/OxygenDelivery'), { ssr: false, loading }),
  'tool.lung-sounds': dynamic(() => import('@/systems/respiratory/tools/LungSounds'), { ssr: false, loading }),
};
Object.keys(TOOL_LOADERS).forEach((id) => { TOOL_VIEW[id] = dynamic(TOOL_LOADERS[id], { ssr: false, loading }); });

/** A platform tool on its own screen (CardioSim's tools open inside CardioSim) */
export default function ToolHost({ id }: { id: string }) {
  const tool = TOOL_BY_ID[id];
  const View = TOOL_VIEW[id];
  const sys = tool.systems.length ? SYSTEM_BY_ID[tool.systems[0]] : null;
  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-cardiac-dark">
      <div className="mx-auto max-w-6xl px-3 pb-12 pt-4 sm:px-5">
        <Crumbs items={[
          { label: 'Body', go: () => goBody(), href: '/' },
          ...(sys ? [{ label: sys.short, go: () => openSystem(sys.id), href: hrefOf(`sys/${sys.id}`) }] : []),
          { label: tool.title },
        ]} />
        <h2 className="text-2xl font-semibold tracking-tight text-white">{tool.title}</h2>
        <p className="mt-1 mb-3 text-sm text-slate-300">{tool.summary}</p>
        <DraftBanner what="tool is a simplified teaching model. It" />
        {View ? <View /> : <p className="text-sm text-slate-400">This tool is still being built.</p>}
      </div>
    </main>
  );
}

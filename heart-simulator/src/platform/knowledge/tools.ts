import type { SystemId } from '@/platform/registry/types';
import { PLANS } from '@/systems/plans';

/** Interactive tools are concepts too: text links straight into them, already set up */
export interface ToolDef {
  id: string;
  title: string;
  summary: string;
  aliases: string[];
  systems: SystemId[];
  /** the module whose tool it is */
  home: 'platform' | 'cardio' | 'labs' | SystemId;
}

const CORE_TOOLS: ToolDef[] = [
  { id: 'tool.body-atlas', title: 'Body atlas', summary: 'The whole body in 3D: turn it, peel its layers and open any system from its organ.', aliases: ['3d body', 'human body', 'anatomy atlas'], systems: [], home: 'platform' },
  { id: 'tool.lab-explorer', title: 'Lab Explorer', summary: 'Every lab test in one place: what it measures, how samples go wrong, units and how to read a result in context.', aliases: ['lab tests', 'labs', 'reference ranges', 'unit converter'], systems: ['hematology-labs'], home: 'labs' },
  { id: 'tool.heart-3d', title: '3D heart', summary: 'A beating heart you can turn, open and watch conduct, with coronary territories and activation maps.', aliases: ['heart model'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.ecg-12-lead', title: '12-lead ECG', summary: 'A live 12-lead ECG driven by the same beat as the 3D heart.', aliases: ['ecg', 'ekg', '12 lead'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.electrode-lab', title: 'Electrode lab', summary: 'Place the ECG electrodes on a torso and see what misplacing or swapping them does to the tracing.', aliases: ['lead placement', 'electrodes'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.defibrillator', title: 'Defibrillator and monitor', summary: 'A monitor-defibrillator: read the rhythm, then shock, cardiovert or pace it.', aliases: ['defib', 'cardioversion', 'pacing'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.wiggers', title: 'Pressure and volume (Wiggers)', summary: 'Chamber pressures, volumes, the pressure–volume loop and heart sounds, beat by beat.', aliases: ['wiggers diagram', 'pv loop', 'pressure volume loop'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.rhythm-trainer', title: 'Rhythm trainer', summary: 'Timed practice at naming rhythms from the monitor.', aliases: ['rhythm practice', 'rhythm quiz'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.give-meds', title: 'Give meds', summary: 'Give a drug to a simulated patient and watch the rhythm, rate and pressure respond.', aliases: ['medication simulator'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.case-simulator', title: 'Case simulator', summary: 'Run a simulated patient as your role: assess, treat within scope, and get scored on the decisions.', aliases: ['cases', 'scenarios', 'simulator'], systems: ['cardiovascular'], home: 'cardio' },
  { id: 'tool.abg-trainer', title: 'Blood-gas trainer', summary: 'Read arterial blood gases step by step: pH, the primary disorder, compensation, the anion gap and oxygenation.', aliases: ['abg', 'acid base', 'arterial blood gas'], systems: ['respiratory', 'renal', 'hematology-labs'], home: 'respiratory' },
  { id: 'tool.ventilator-lab', title: 'Ventilator lab', summary: 'Set a ventilator on a simulated lung and watch pressure, flow and volume: modes, PEEP, alarms and auto-PEEP.', aliases: ['ventilator', 'mechanical ventilation', 'peep', 'vent'], systems: ['respiratory'], home: 'respiratory' },
  { id: 'tool.spirometry-lab', title: 'Spirometry lab', summary: 'Flow–volume loops and FEV1 / FVC for normal, obstructed and restricted lungs.', aliases: ['spirometry', 'flow volume loop', 'pft', 'fev1'], systems: ['respiratory'], home: 'respiratory' },
  { id: 'tool.lung-sounds', title: 'Lung sounds', summary: 'Listen across the chest: normal breath sounds, wheeze, crackles, rhonchi, stridor and a pleural rub (synthesized for teaching).', aliases: ['auscultation', 'breath sounds', 'wheeze', 'crackles'], systems: ['respiratory'], home: 'respiratory' },
  { id: 'tool.oxygen-delivery', title: 'Oxygen delivery trainer', summary: 'Compare oxygen devices: what flow each needs, roughly what oxygen fraction it gives and when it stops being enough.', aliases: ['oxygen', 'nasal cannula', 'non-rebreather', 'high flow'], systems: ['respiratory'], home: 'respiratory' },
];

/** Core tools plus the three of every planned module */
export const TOOLS: ToolDef[] = CORE_TOOLS.concat(
  PLANS.reduce((acc, plan) => acc.concat(plan.tools.map((t) => ({ id: t.id, title: t.title, summary: t.summary, aliases: t.aliases, systems: [plan.system], home: plan.system }))), [] as ToolDef[]),
);

export const TOOL_BY_ID: Record<string, ToolDef> = TOOLS.reduce((acc, t) => {
  acc[t.id] = t;
  return acc;
}, {} as Record<string, ToolDef>);

/**
 * Oxygen delivery trainer: device facts and a small explanatory mixing model.
 *
 * Education only. The delivered oxygen fractions are APPROXIMATE ranges as commonly taught; what a patient really
 * receives depends on their breathing, the fit of the device and the equipment. Follow local oxygen protocols.
 *
 * THE MIXING MODEL (a simplification that shows WHY the delivered fraction falls when the patient breathes harder —
 * not a prediction of any patient's inspired oxygen):
 *   blendFio2(oxygen flow, inspiratory flow) =
 *     (oxygen flow × 1.0 + (inspiratory flow − oxygen flow) × 0.21) / inspiratory flow, clamped to 0.21–1.0
 *   A device with a reservoir (the mask itself, or a reservoir bag) stores oxygen while the patient breathes out, so
 *   the oxygen available during the breath in is taken as oxygen flow × reservoirGain; leaks cap the result at the
 *   device's ceiling. A Venturi valve fixes the mixture, so its line is flat. High-flow nasal oxygen delivers its set
 *   mixture until the patient's inspiratory flow exceeds the set flow; only the excess is room air.
 */

export const ROOM_AIR = 0.21;

export type OxygenDeviceId =
  | 'nasal-cannula' | 'simple-mask' | 'venturi-mask' | 'non-rebreather' | 'high-flow-nasal'
  | 'bag-valve-mask' | 'cpap-niv' | 'invasive-ventilation';

export type MixingKind = 'low-flow' | 'fixed-performance' | 'high-flow' | 'closed';

export interface OxygenDevice {
  id: OxygenDeviceId;
  title: string;
  short: string;
  /** canonical page to link */
  linkId: string;
  /** further pages worth linking from the facts */
  seeAlso: string[];
  mixing: MixingKind;
  /** linked text */
  howItWorks: string[];
  /** oxygen (or gas) flow the device is normally run at, L/min */
  flow: { min: number; max: number; typicalStart: number; unit: 'L/min'; note: string };
  /** APPROXIMATE delivered oxygen fraction, as a range */
  fio2: { min: number; max: number; note: string };
  /** why the delivered fraction varies */
  whyItVaries: string[];
  /** what it needs to work */
  needs: string[];
  /** the flow below which the device must not be run (CO2 washout, bag inflation), L/min, or null */
  minimumSafeFlow: number | null;
  limitsAndHazards: string[];
  /** when it stops being enough, and the usual next step (in words) */
  escalation: string[];
  /** model constants */
  model: { reservoirGain: number; ceiling: number };
  /** selectable fixed fractions (Venturi valves) */
  settings?: number[];
  sources: string[];
}

export type TargetBand = 'standard' | 'lower' | 'not-applicable';
export const TARGET_BANDS: Record<TargetBand, { label: string; low: number | null; high: number | null; text: string; source: string | null }> = {
  standard: {
    label: '94–98%', low: 94, high: 98, source: 'src.bts-oxygen-2017',
    text: 'The target saturation range the UK guideline (BTS 2017) recommends for most acutely ill adults.',
  },
  lower: {
    label: '88–92%', low: 88, high: 92, source: 'src.bts-oxygen-2017',
    text: 'The target range the UK guideline (BTS 2017) recommends for adults at risk of carbon dioxide retention (hypercapnic respiratory failure), such as some people with COPD, pending a blood gas.',
  },
  'not-applicable': {
    label: 'no saturation target', low: null, high: null, source: null,
    text: 'A saturation target does not guide this step (the patient is not breathing adequately, or the oximeter cannot be trusted).',
  },
};

export const TARGET_NOTE =
  'Targets are set by local protocol and the prescriber. The two bands shown are the commonly taught ones from the UK guideline (BTS 2017); other countries and services use similar but not identical ranges.';

export const GENERAL_HAZARDS: string[] = [
  '[[drug.oxygen|Oxygen]] is a drug: it is given to a target saturation, prescribed where the setting requires it, and reduced when the patient is above target.',
  'Oxygen is a fire hazard: it makes things burn faster and hotter. No smoking or open flames, and take care with defibrillation and oil-based products near high concentrations.',
  'Oxygen treats [[find.hypoxemia|low blood oxygen]], not breathlessness itself, and it does not move air: a patient who is not breathing adequately needs ventilation, not just a mask.',
  'A saturation that needs more and more oxygen to hold is a warning sign even while the number still looks acceptable: call for help early.',
];

export const ROLE_NOTE =
  'What an EMT, paramedic, nurse or respiratory therapist may start, change or prescribe varies by local protocol, employer and license. This page does not replace supervised training.';

const BTS = 'src.bts-oxygen-2017';
const CO2_RISK = 'In some patients with chronic carbon dioxide retention (for example some people with [[cond.copd|COPD]]), too much oxygen can worsen [[find.hypercapnia|carbon dioxide retention]]: titrate to the lower target band per local protocol rather than withholding oxygen.';

export const OXYGEN_DEVICES: OxygenDevice[] = [
  {
    id: 'nasal-cannula', title: 'Nasal cannula', short: 'Two soft prongs in the nostrils', linkId: 'dev.nasal-cannula', seeAlso: ['drug.oxygen', 'proc.pulse-oximetry'],
    mixing: 'low-flow',
    howItWorks: [
      'A low flow of oxygen runs into the nose through two short prongs. The patient breathes it in together with a much larger amount of room air.',
      'The nose and throat act as a small reservoir that fills with oxygen between breaths.',
      'The patient can talk, eat and drink with it on, so it is well tolerated for mild [[find.hypoxemia|hypoxemia]].',
    ],
    flow: { min: 1, max: 6, typicalStart: 2, unit: 'L/min', note: 'Usually about 1 to 6 L/min.' },
    fio2: { min: 0.24, max: 0.44, note: 'Roughly 24% to 44%, rising with flow. A widely taught rule of thumb is about 4% per L/min above room air; it is rough and assumes quiet breathing.' },
    whyItVaries: [
      'The oxygen flow is small compared with the patient’s inspiratory flow, so most of each breath is room air.',
      'A patient who breathes faster or harder draws in more room air and dilutes the same oxygen flow further.',
      'It still works in most mouth-breathers, but the fraction is less predictable.',
    ],
    needs: ['Prongs in the nostrils, tubing not kinked, and patent nasal passages.', 'A flow meter that can be read at low flows.'],
    minimumSafeFlow: null,
    limitsAndHazards: [
      CO2_RISK,
      'Dry, sore nose and nosebleeds at higher flows; pressure sores over the ears and under the nose.',
      'Cannot deliver a high or a precisely known oxygen fraction.',
    ],
    escalation: [
      'If the target saturation is not reached at the top of its range, step up to a mask (simple or reservoir) and ask for senior review.',
      'For a patient at risk of carbon dioxide retention, a [[dev.oxygen-masks|Venturi mask]] gives a known, controlled fraction instead.',
    ],
    model: { reservoirGain: 1, ceiling: 0.5 },
    sources: [BTS],
  },
  {
    id: 'simple-mask', title: 'Simple face mask', short: 'A plain mask with side holes', linkId: 'dev.oxygen-masks', seeAlso: ['drug.oxygen'],
    mixing: 'low-flow',
    howItWorks: [
      'Oxygen fills a mask over the nose and mouth; the mask itself is a small reservoir.',
      'Room air is drawn in through the side holes and around the edges, and exhaled gas leaves the same way.',
    ],
    flow: { min: 5, max: 10, typicalStart: 6, unit: 'L/min', note: 'About 5 to 10 L/min. Not below about 5 L/min.' },
    fio2: { min: 0.4, max: 0.6, note: 'Roughly 40% to 60%, variable.' },
    whyItVaries: [
      'The patient’s inspiratory flow is usually well above the oxygen flow, so room air is drawn in through the holes.',
      'Breathing harder or faster entrains more air; a loose fit entrains more still.',
    ],
    needs: [
      'A flow of at least about 5 L/min to flush exhaled carbon dioxide out of the mask; below that the patient can rebreathe it.',
      'A reasonable fit over the nose and mouth.',
    ],
    minimumSafeFlow: 5,
    limitsAndHazards: [
      'Not suitable for patients who need a low, controlled fraction: it cannot be run at low flow. ' + CO2_RISK,
      'A mask hides the mouth: in a drowsy or vomiting patient it can hold vomit against the airway. Position the patient, keep suction at hand and prefer a cannula if oxygen need allows.',
      'Muffles speech, must come off to eat and drink, and feels claustrophobic to some patients.',
    ],
    escalation: [
      'If the target is not reached, step up to a non-rebreather (reservoir) mask and call for help.',
    ],
    model: { reservoirGain: 1.3, ceiling: 0.6 },
    sources: [BTS],
  },
  {
    id: 'venturi-mask', title: 'Venturi (air-entrainment) mask', short: 'A mask with a color-coded valve', linkId: 'dev.oxygen-masks', seeAlso: ['cond.copd', 'find.hypercapnia', 'cond.hypercapnic-respiratory-failure'],
    mixing: 'fixed-performance',
    howItWorks: [
      'Oxygen is forced through a narrow jet in the valve. The fast jet drags in room air through openings of a fixed size, so oxygen and air mix in a fixed proportion.',
      'The total flow of mixed gas leaving the valve is many times the oxygen flow, usually more than the patient breathes in, so the patient does not dilute it further.',
      'Each color-coded valve gives one fraction: commonly 24%, 28%, 31%, 35%, 40% and 60%.',
    ],
    flow: { min: 2, max: 15, typicalStart: 4, unit: 'L/min', note: 'The oxygen flow printed on the valve: commonly from about 2 L/min for the 24% valve to about 15 L/min for the 60% valve. Manufacturers differ, so read the valve.' },
    fio2: { min: 0.24, max: 0.6, note: 'Close to the figure on the valve (24% to 60%): the fixed-performance exception among masks.' },
    whyItVaries: [
      'It mostly does not: the valve, not the patient, sets the mixture.',
      'The high-percentage valves entrain less air, so their total flow is lower; a patient breathing very hard can out-breathe them and pull in extra room air. Raising the oxygen flow above the printed minimum raises the total flow, not the percentage.',
      'Blocked entrainment ports (bedding, a hand) change the mixture.',
    ],
    needs: ['The right valve and at least the oxygen flow printed on it.', 'Entrainment openings kept clear.'],
    minimumSafeFlow: 2,
    limitsAndHazards: [
      'Controlled oxygen still needs monitoring: ' + CO2_RISK,
      'Dry gas at higher fractions; the same mask problems as any mask in a drowsy or vomiting patient.',
      'The highest valve is commonly 60%: it cannot give very high fractions.',
    ],
    escalation: [
      'Step the valve up or down to keep the saturation in the target band.',
      'A patient at risk of carbon dioxide retention who becomes drowsy, or whose blood gas shows rising carbon dioxide with acidosis, needs urgent senior review and often [[cpap-niv|non-invasive ventilation]] rather than more oxygen.',
    ],
    model: { reservoirGain: 1, ceiling: 0.6 },
    settings: [0.24, 0.28, 0.31, 0.35, 0.4, 0.6],
    sources: [BTS],
  },
  {
    id: 'non-rebreather', title: 'Non-rebreather (reservoir) mask', short: 'A mask with a reservoir bag and one-way valves', linkId: 'dev.oxygen-masks', seeAlso: ['cond.hypoxemic-respiratory-failure', 'cond.carbon-monoxide-poisoning'],
    mixing: 'low-flow',
    howItWorks: [
      'Oxygen fills a reservoir bag while the patient breathes out. On the breath in, the patient draws from the bag as well as from the fresh flow.',
      'One-way valves stop exhaled gas entering the bag and limit room air entering through the side ports.',
      'It gives the highest oxygen fraction available from a simple mask, for short-term use in serious illness.',
    ],
    flow: { min: 10, max: 15, typicalStart: 15, unit: 'L/min', note: 'About 10 to 15 L/min: enough to keep the bag from collapsing on each breath in.' },
    fio2: { min: 0.6, max: 0.9, note: 'Roughly 60% to 90%. Not 100%: the mask leaks.' },
    whyItVaries: [
      'The seal is never perfect, so some room air is drawn in around the mask.',
      'A patient breathing very hard can empty the bag and then draws in room air for the rest of the breath.',
    ],
    needs: [
      'The reservoir bag filled before the mask goes on, and still at least partly inflated at the end of each breath in.',
      'A high oxygen flow and the best fit that can be achieved.',
    ],
    minimumSafeFlow: 10,
    limitsAndHazards: [
      'If the oxygen runs out or the tubing disconnects, a tight mask with valves leaves little to breathe: never leave it on without flow.',
      'High-concentration oxygen is for the start of serious illness, then titrated down to target. ' + CO2_RISK,
      'Vomiting under a mask risks [[cond.aspiration|aspiration]] in a drowsy patient.',
    ],
    escalation: [
      'A patient who stays below target on a non-rebreather mask needs help now: senior review and a step up to [[dev.high-flow-nasal-cannula|high-flow nasal oxygen]], [[cpap-niv|CPAP or non-invasive ventilation]], or [[proc.mechanical-ventilation|invasive ventilation]], depending on the cause.',
      'Once the patient is stable and above target, step down to a cannula, simple mask or Venturi mask.',
    ],
    model: { reservoirGain: 3, ceiling: 0.9 },
    sources: [BTS],
  },
  {
    id: 'high-flow-nasal', title: 'High-flow nasal oxygen', short: 'Wide nasal prongs with warmed, humidified gas', linkId: 'dev.high-flow-nasal-cannula', seeAlso: ['cond.hypoxemic-respiratory-failure', 'phys.dead-space'],
    mixing: 'high-flow',
    howItWorks: [
      'A machine blends air and oxygen to a set fraction, warms and humidifies it, and delivers it through wide nasal prongs at a flow that can match or exceed the patient’s own inspiratory flow.',
      'Because the patient’s demand is met, little room air is entrained and the delivered fraction stays close to the set one.',
      'The high flow also flushes exhaled gas from the nose and throat (less [[phys.dead-space|dead space]]) and gives a small, variable amount of positive pressure.',
    ],
    flow: { min: 20, max: 60, typicalStart: 40, unit: 'L/min', note: 'Adult systems commonly run from about 20 or 30 up to about 60 L/min of blended gas.' },
    fio2: { min: 0.21, max: 1, note: 'Set on the blender from 21% to 100%; the delivered fraction is close to the set one while the flow meets the patient’s demand.' },
    whyItVaries: [
      'If the patient’s inspiratory flow exceeds the set flow, the difference is room air and the delivered fraction falls.',
      'An open mouth lowers the pressure effect more than the oxygen fraction.',
    ],
    needs: ['A high-flow device with a blender, heated humidifier and the correct size of prongs.', 'A reliable, high-capacity oxygen supply: it empties cylinders quickly.', 'Staff trained to run it and close monitoring.'],
    minimumSafeFlow: null,
    limitsAndHazards: [
      'It can make a failing patient look comfortable and delay intubation: a rising oxygen requirement, a high breathing rate or tiring are reasons to escalate, not to wait.',
      'It supports oxygenation more than ventilation, so it is not a treatment for a rising carbon dioxide on its own.',
      'Uses large amounts of oxygen; an enriched atmosphere adds to the fire risk.',
    ],
    escalation: [
      'Failure to improve calls for senior and critical-care review and a decision about [[cpap-niv|non-invasive ventilation]] or [[proc.endotracheal-intubation|intubation]] and [[proc.mechanical-ventilation|invasive ventilation]].',
    ],
    model: { reservoirGain: 1, ceiling: 1 },
    sources: [BTS],
  },
  {
    id: 'bag-valve-mask', title: 'Bag-valve-mask', short: 'A self-inflating bag squeezed by a rescuer', linkId: 'dev.bag-valve-mask', seeAlso: ['proc.bag-mask-ventilation', 'dev.airway-adjuncts', 'cond.opioid-respiratory-depression'],
    mixing: 'closed',
    howItWorks: [
      'A rescuer seals the mask on the face and squeezes the bag to push each breath in: it ventilates a patient who is not breathing, or not breathing enough.',
      'With oxygen attached and a reservoir, the bag refills with nearly pure oxygen between breaths. See [[proc.bag-mask-ventilation]].',
    ],
    flow: { min: 10, max: 15, typicalStart: 15, unit: 'L/min', note: 'Oxygen commonly at about 15 L/min into the reservoir.' },
    fio2: { min: 0.21, max: 1, note: 'Room air (21%) with no oxygen attached; a high fraction, approaching 100%, with oxygen, a filled reservoir and a good seal. Much lower without the reservoir.' },
    whyItVaries: ['The fraction depends on whether oxygen and a reservoir are attached and on the seal, not on the patient’s effort.'],
    needs: [
      'An open airway (positioning, an [[dev.airway-adjuncts|airway adjunct]] if tolerated) and a good mask seal, which is easier with two people.',
      'A reservoir bag that stays inflated, and gentle breaths that just make the chest rise.',
    ],
    minimumSafeFlow: null,
    limitsAndHazards: [
      'Breaths that are too big or too fast push air into the stomach, risking vomiting and [[cond.aspiration|aspiration]], and can lower blood pressure.',
      'A poor seal or a blocked airway means no ventilation however hard the bag is squeezed: watch the chest.',
      'It is tiring and needs skill: it is a bridge, not a destination.',
    ],
    escalation: [
      'Call for help at once: a patient who needs a bag-valve-mask needs an advanced airway plan ([[dev.supraglottic-airway|supraglottic airway]] or [[proc.endotracheal-intubation|intubation]]) or a reversible cause treated.',
    ],
    model: { reservoirGain: 1, ceiling: 1 },
    sources: [BTS],
  },
  {
    id: 'cpap-niv', title: 'CPAP / non-invasive ventilation', short: 'A sealed mask and a machine giving positive pressure', linkId: 'cpap-niv', seeAlso: ['cond.pulmonary-edema', 'cond.copd', 'cond.hypercapnic-respiratory-failure'],
    mixing: 'closed',
    howItWorks: [
      'A tight-fitting mask and a machine keep the airway pressure above the room’s throughout the breath (CPAP), or add extra pressure with each breath in (bilevel, non-invasive ventilation). See [[cpap-niv]].',
      'The pressure holds small airways and air sacs open, improving oxygenation; bilevel support also helps move air and so helps clear carbon dioxide.',
      'Oxygen is blended by the machine or added to the circuit.',
    ],
    flow: { min: 0, max: 0, typicalStart: 0, unit: 'L/min', note: 'Set as pressures, not as an oxygen flow; machines without a blender take added oxygen in L/min.' },
    fio2: { min: 0.21, max: 1, note: 'Up to 100% on machines with a blender. With oxygen bled into the circuit the fraction is variable and depends on leak and pressure settings.' },
    whyItVaries: ['Mask leak, the pressure settings and where oxygen is added all change the fraction on machines without a blender.'],
    needs: ['An awake patient who can protect the airway and cooperate.', 'A good mask seal, trained staff and close monitoring, usually with blood gases.'],
    minimumSafeFlow: null,
    limitsAndHazards: [
      'Not for a patient who cannot protect the airway, is vomiting or is not breathing: the mask is strapped on.',
      'Air in the stomach, pressure damage to the face, and a fall in blood pressure can occur.',
      'A patient who is not improving on it within a short time needs a decision about intubation, not a longer trial.',
    ],
    escalation: ['Failure or intolerance leads to senior and critical-care review for [[proc.endotracheal-intubation|intubation]] and [[proc.mechanical-ventilation|invasive ventilation]], where that is appropriate for the patient.'],
    model: { reservoirGain: 1, ceiling: 1 },
    sources: [BTS],
  },
  {
    id: 'invasive-ventilation', title: 'Invasive ventilation', short: 'A tube in the trachea and a ventilator', linkId: 'proc.mechanical-ventilation', seeAlso: ['dev.mechanical-ventilator', 'proc.endotracheal-intubation', 'rapid-sequence-intubation', 'cond.ards'],
    mixing: 'closed',
    howItWorks: [
      'A cuffed tube in the trachea seals the airway and a [[dev.mechanical-ventilator|ventilator]] delivers each breath with a set oxygen fraction. See [[proc.mechanical-ventilation]].',
      'It takes over or supports the work of breathing, controls oxygen and carbon dioxide, and protects the airway.',
    ],
    flow: { min: 0, max: 0, typicalStart: 0, unit: 'L/min', note: 'Set as volumes, pressures and an oxygen fraction, not as an oxygen flow.' },
    fio2: { min: 0.21, max: 1, note: 'Set precisely from 21% to 100% and delivered as set, because the system is sealed.' },
    whyItVaries: ['It does not vary with the patient’s breathing: the circuit is sealed by the tube’s cuff.'],
    needs: ['A team trained in [[proc.endotracheal-intubation|intubation]] and ventilation, sedation, monitoring and usually an intensive care bed.'],
    minimumSafeFlow: null,
    limitsAndHazards: [
      'Intubation itself is a high-risk moment for the sickest patients.',
      'Ventilator-associated lung injury, infection, sedation and immobility are the costs: it is used when simpler support is not enough or the airway is not safe.',
      'High oxygen fractions are reduced as soon as the saturation allows.',
    ],
    escalation: ['Severe failure despite ventilation is managed by specialists, with options such as [[proc.prone-positioning|prone positioning]] and, in selected patients at expert centers, [[ecmo-cannulation|ECMO]].'],
    model: { reservoirGain: 1, ceiling: 1 },
    sources: [BTS],
  },
];

export const DEVICE_BY_ID: Record<OxygenDeviceId, OxygenDevice> = OXYGEN_DEVICES.reduce((acc, d) => {
  acc[d.id] = d;
  return acc;
}, {} as Record<OxygenDeviceId, OxygenDevice>);

/** The escalation ladder, in words */
export const ESCALATION_LADDER: { step: string; text: string; devices: OxygenDeviceId[] }[] = [
  { step: 'Saturation in the target band on room air', text: 'No oxygen needed: monitor. Oxygen above target has no benefit and can do harm.', devices: [] },
  { step: 'A little below target', text: 'Nasal cannula or simple face mask, titrated to the target band. For a patient at risk of carbon dioxide retention: a Venturi mask (24% or 28%) or a cannula at low flow, to the lower band.', devices: ['nasal-cannula', 'simple-mask', 'venturi-mask'] },
  { step: 'Well below target, or critically ill', text: 'Non-rebreather mask at high flow at first, then titrate down once a reliable saturation is in the target band. Call for help now.', devices: ['non-rebreather'] },
  { step: 'Still below target, or tiring', text: 'Senior and critical-care review. High-flow nasal oxygen, CPAP or non-invasive ventilation, chosen by the cause.', devices: ['high-flow-nasal', 'cpap-niv'] },
  { step: 'Not breathing adequately, or cannot protect the airway', text: 'Open the airway and ventilate with a bag-valve-mask while help arrives; an advanced airway and invasive ventilation follow.', devices: ['bag-valve-mask', 'invasive-ventilation'] },
];

// ── the mixing model ───────────────────────────────────────────────────────────────────────────────────────────────

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/**
 * Oxygen fraction when a flow of pure oxygen is topped up to the patient's inspiratory flow with room air.
 * Both flows in L/min. Clamped to 0.21–1.0. A simplification for teaching, not a prediction.
 */
export function blendFio2(oxygenFlow: number, inspiratoryFlow: number): number {
  const o2 = Math.max(0, oxygenFlow);
  const insp = Math.max(1, inspiratoryFlow);
  if (o2 >= insp) return 1;
  return clamp((o2 * 1.0 + (insp - o2) * ROOM_AIR) / insp, ROOM_AIR, 1);
}

export interface MixResult {
  /** approximate oxygen fraction in the inspired gas (0.21–1.0) */
  fio2: number;
  /** share of the inspired gas that came from the device (0–1) and from the room (0–1) */
  deviceShare: number;
  roomAirShare: number;
  /** does the delivered fraction depend on how hard the patient breathes? */
  dependsOnPatient: boolean;
  /** one sentence saying what the model did */
  explanation: string;
}

/**
 * The teaching mix for one device.
 * @param flow oxygen flow (L/min); for high-flow nasal oxygen, the total blended gas flow
 * @param inspiratoryFlow the patient's peak inspiratory flow (L/min)
 * @param setFraction the valve or blender setting (0.21–1.0) for Venturi, high-flow and closed systems
 */
export function deviceMix(id: OxygenDeviceId, flow: number, inspiratoryFlow: number, setFraction?: number): MixResult {
  const d = DEVICE_BY_ID[id];
  const insp = Math.max(1, inspiratoryFlow);
  if (d.mixing === 'fixed-performance') {
    const settings = d.settings ?? [0.28];
    const f = clamp(setFraction ?? settings[1] ?? settings[0], settings[0], settings[settings.length - 1]);
    return { fio2: f, deviceShare: 1, roomAirShare: 0, dependsOnPatient: false, explanation: 'The valve mixes oxygen and air in a fixed proportion and delivers more mixed gas than the patient breathes in, so the fraction stays at the valve’s figure.' };
  }
  if (d.mixing === 'closed') {
    const f = clamp(setFraction ?? 1, ROOM_AIR, 1);
    return { fio2: f, deviceShare: 1, roomAirShare: 0, dependsOnPatient: false, explanation: 'A sealed system: the patient receives what the device delivers, as long as the seal holds.' };
  }
  if (d.mixing === 'high-flow') {
    const set = clamp(setFraction ?? 0.4, ROOM_AIR, 1);
    const share = clamp(Math.max(0, flow) / insp, 0, 1);
    const f = clamp(set * share + ROOM_AIR * (1 - share), ROOM_AIR, 1);
    return {
      fio2: f, deviceShare: share, roomAirShare: 1 - share, dependsOnPatient: share < 1,
      explanation: share >= 1 ? 'The set flow meets the patient’s inspiratory flow, so almost no room air is drawn in.' : 'The patient is breathing in faster than the set flow: the difference is room air, which dilutes the set mixture.',
    };
  }
  const effective = Math.max(0, flow) * d.model.reservoirGain;
  const raw = blendFio2(effective, insp);
  const f = clamp(Math.min(raw, d.model.ceiling), ROOM_AIR, 1);
  const share = clamp((f - ROOM_AIR) / (1 - ROOM_AIR), 0, 1);
  return {
    fio2: f, deviceShare: share, roomAirShare: 1 - share, dependsOnPatient: true,
    explanation: raw > d.model.ceiling
      ? 'Oxygen supply exceeds the patient’s demand in this model; leaks around the device keep the fraction below 100%.'
      : 'The oxygen supplied is less than the patient breathes in, so the rest of each breath is room air.',
  };
}

/** The approximate range to show beside the model's single figure: the model value ± a margin, kept inside the device's taught range */
export function approximateRange(id: OxygenDeviceId, mix: MixResult): { low: number; high: number } {
  const d = DEVICE_BY_ID[id];
  if (!mix.dependsOnPatient) return { low: mix.fio2, high: mix.fio2 };
  const margin = 0.03;
  return { low: clamp(mix.fio2 - margin, ROOM_AIR, 1), high: clamp(mix.fio2 + margin, ROOM_AIR, Math.max(d.fio2.max, mix.fio2)) };
}

/** The rough "about 4% per L/min" rule of thumb for a nasal cannula (quiet breathing only) */
export function cannulaRuleOfThumb(flow: number): number {
  return clamp(ROOM_AIR + 0.04 * Math.max(0, flow), ROOM_AIR, 0.45);
}

// ── choosing a device ──────────────────────────────────────────────────────────────────────────────────────────────

export interface OxygenNeed {
  /** is the patient moving enough air on their own? */
  breathing: 'adequate' | 'inadequate';
  /** how far below target: none (in target on room air), mild, severe (well below), critical (critical illness, or the oximeter cannot be trusted) */
  severity: 'none' | 'mild' | 'severe' | 'critical';
  /** at risk of carbon dioxide retention (hypercapnic respiratory failure) */
  hypercapniaRisk: boolean;
  /** already on a non-rebreather mask and still below target or tiring */
  failingOnReservoirMask?: boolean;
  /** drowsy and vomiting, or otherwise unable to keep a mask clear */
  vomitingRisk?: boolean;
  /** already receiving more oxygen than the target needs */
  aboveTarget?: boolean;
}

export interface DeviceAdvice {
  /** reasonable first devices, most usual first; empty = no oxygen */
  first: OxygenDeviceId[];
  target: TargetBand;
  /** why, in linked text */
  reasons: string[];
  /** when to move on and to what */
  next: string;
  callForHelp: boolean;
}

/**
 * Reasonable first oxygen devices for a described need, with the commonly taught reasoning (after the UK guideline,
 * BTS 2017). A teaching aid: it does not replace local protocol or a prescriber.
 */
export function deviceOptions(need: OxygenNeed): DeviceAdvice {
  const lower: TargetBand = need.hypercapniaRisk ? 'lower' : 'standard';
  if (need.breathing === 'inadequate') {
    return {
      first: ['bag-valve-mask'], target: 'not-applicable', callForHelp: true,
      reasons: [
        'The problem is ventilation: an oxygen mask adds oxygen to breaths that are not happening. Open the airway and assist breathing with a [[dev.bag-valve-mask|bag-valve-mask]] and oxygen.',
        'Look for a reversible cause while ventilating.',
      ],
      next: 'An advanced airway and invasive ventilation unless the cause is reversed quickly.',
    };
  }
  if (need.failingOnReservoirMask) {
    return {
      first: ['high-flow-nasal', 'cpap-niv'], target: lower, callForHelp: true,
      reasons: [
        'A non-rebreather mask is the most a simple mask can do. Staying below target on it, or tiring, means the patient needs more support, not the same mask for longer.',
        'Which support depends on the cause: [[dev.high-flow-nasal-cannula|high-flow nasal oxygen]] for many causes of hypoxemia, [[cpap-niv|CPAP]] where positive pressure treats the cause (such as [[cond.pulmonary-edema|pulmonary edema]]), bilevel ventilation where carbon dioxide is rising.',
      ],
      next: 'Intubation and invasive ventilation if these fail or are unsuitable; that decision is made early, by senior clinicians.',
    };
  }
  if (need.aboveTarget) {
    return {
      first: need.hypercapniaRisk ? ['venturi-mask', 'nasal-cannula'] : ['nasal-cannula', 'simple-mask'], target: lower, callForHelp: need.hypercapniaRisk,
      reasons: [
        need.hypercapniaRisk
          ? 'More oxygen than the lower target band needs can worsen carbon dioxide retention in a patient at risk. Step down to controlled oxygen (a [[dev.oxygen-masks|Venturi mask]] or a low-flow cannula) rather than taking oxygen away suddenly, which can drop the saturation sharply.'
          : 'Oxygen above the target range has no benefit: step down and keep monitoring.',
      ],
      next: 'Reassess soon after each change; a drowsy patient at risk of carbon dioxide retention needs a blood gas and senior review.',
    };
  }
  if (need.severity === 'none') {
    return {
      first: [], target: lower, callForHelp: false,
      reasons: ['The saturation is already in the target band on room air: oxygen is not needed. Monitor, and treat the cause of the symptoms.'],
      next: 'Start oxygen if the saturation falls below the target band.',
    };
  }
  if (need.severity === 'critical') {
    return {
      first: ['non-rebreather'], target: lower, callForHelp: true,
      reasons: [
        'In critical illness, start with high-concentration oxygen by [[dev.oxygen-masks|non-rebreather mask]] and titrate down once a reliable saturation is in the target band.',
        need.hypercapniaRisk ? 'This applies at first even to a patient at risk of carbon dioxide retention: severe hypoxemia is the more immediate danger. Move to controlled oxygen and get a blood gas as soon as the patient is stable.' : 'Where the oximeter cannot be trusted (for example [[cond.carbon-monoxide-poisoning|carbon monoxide poisoning]]), high-concentration oxygen continues whatever the reading.',
      ],
      next: 'If still below target: high-flow nasal oxygen, CPAP or non-invasive ventilation, or intubation, by cause.',
    };
  }
  if (need.hypercapniaRisk) {
    return {
      first: ['venturi-mask', 'nasal-cannula'], target: 'lower', callForHelp: need.severity === 'severe',
      reasons: [
        'A patient at risk of carbon dioxide retention is given controlled oxygen to the lower target band: a [[dev.oxygen-masks|Venturi mask]] (24% or 28%) gives a known fraction whatever the breathing pattern; a cannula at low flow is the alternative.',
        'Oxygen is not withheld: hypoxemia is treated, to the lower target. A blood gas guides what follows.',
      ],
      next: 'Step the valve up if below the band, down if above. Drowsiness or a rising carbon dioxide with acidosis means urgent review for non-invasive ventilation.',
    };
  }
  if (need.severity === 'severe') {
    return {
      first: ['non-rebreather'], target: 'standard', callForHelp: true,
      reasons: ['A saturation well below target in a patient without risk of carbon dioxide retention is treated first with a [[dev.oxygen-masks|non-rebreather mask]] at high flow (the UK guideline uses a saturation below 85% as the trigger), then titrated down.'],
      next: 'If still below target: senior review and high-flow nasal oxygen, CPAP or ventilation by cause.',
    };
  }
  return {
    first: need.vomitingRisk ? ['nasal-cannula'] : ['nasal-cannula', 'simple-mask'], target: 'standard', callForHelp: false,
    reasons: [
      'Mild hypoxemia without risk of carbon dioxide retention: a [[dev.nasal-cannula|nasal cannula]] (or a simple face mask at 5 L/min or more) titrated to the target band.',
      need.vomitingRisk ? 'A cannula leaves the mouth clear in a patient who may vomit; position the patient and keep suction ready.' : 'A cannula is usually better tolerated: the patient can talk, eat and drink.',
    ],
    next: 'If the target is not reached: a non-rebreather mask and a call for help.',
  };
}

// ── scenarios ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface ScenarioOption {
  /** null = no supplemental oxygen (room air and monitoring) */
  device: OxygenDeviceId | null;
  /** oxygen flow in L/min, where the choice names one */
  flow?: number;
  /** Venturi valve or set fraction, where the choice names one */
  setting?: number;
  target: TargetBand;
  label: string;
  correct: boolean;
  /** why this choice is right or wrong (linked text) */
  feedback: string;
}

export interface OxygenScenario {
  id: string;
  title: string;
  stem: string;
  need: OxygenNeed;
  options: ScenarioOption[];
  /** the teaching point, shown after any answer (linked text) */
  takeaway: string;
  sources: string[];
}

export const OXYGEN_SCENARIOS: OxygenScenario[] = [
  {
    id: 'copd-talking', title: 'Breathless with COPD',
    stem: 'A 68-year-old with known COPD is breathless but talking in short sentences and fully alert. Saturation is 84% on room air.',
    need: { breathing: 'adequate', severity: 'mild', hypercapniaRisk: true },
    options: [
      { device: 'venturi-mask', setting: 0.28, flow: 4, target: 'lower', label: 'Venturi mask, 28% valve, aiming for 88–92%', correct: true, feedback: 'Controlled oxygen to the lower target band. The valve gives a known fraction even though the patient is breathing fast; step it up or down to stay in the band, and arrange a blood gas.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Non-rebreather mask at 15 L/min, aiming for 94–98%', correct: false, feedback: 'This alert, talking patient is not critically ill. High-concentration oxygen aimed at the standard band risks worsening carbon dioxide retention in a patient at risk.' },
      { device: 'simple-mask', flow: 2, target: 'lower', label: 'Simple face mask at 2 L/min, aiming for 88–92%', correct: false, feedback: 'A simple mask must not be run below about 5 L/min: exhaled carbon dioxide collects in the mask and is rebreathed. For low, controlled oxygen use a Venturi mask or a cannula.' },
      { device: null, target: 'lower', label: 'No oxygen, because of the COPD', correct: false, feedback: 'A saturation of 84% is hypoxemia and is treated. The risk of carbon dioxide retention changes the target and the device, not whether oxygen is given.' },
    ],
    takeaway: 'At risk of carbon dioxide retention: controlled oxygen to the lower band (commonly 88–92%), never no oxygen. See [[cond.copd]] and [[find.hypercapnia]].',
    sources: [BTS, 'src.gold'],
  },
  {
    id: 'pneumonia-mild', title: 'Pneumonia, speaking in sentences',
    stem: 'A 34-year-old with fever and a productive cough has no lung disease history. She speaks in full sentences. Saturation is 91% on room air.',
    need: { breathing: 'adequate', severity: 'mild', hypercapniaRisk: false },
    options: [
      { device: 'nasal-cannula', flow: 2, target: 'standard', label: 'Nasal cannula at 2 L/min, titrated to 94–98%', correct: true, feedback: 'Mild hypoxemia with no risk of carbon dioxide retention: a cannula, titrated to the standard band, is comfortable and enough.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Non-rebreather mask at 15 L/min, left on', correct: false, feedback: 'More than she needs. High-concentration oxygen is for critical illness or a saturation well below target, and is titrated down, not left on.' },
      { device: 'venturi-mask', setting: 0.24, flow: 2, target: 'lower', label: 'Venturi mask, 24% valve, aiming for 88–92%', correct: false, feedback: 'The lower band is for patients at risk of carbon dioxide retention. She is not, so 88–92% would leave her needlessly hypoxemic.' },
      { device: 'bag-valve-mask', flow: 15, target: 'not-applicable', label: 'Bag-valve-mask ventilation', correct: false, feedback: 'She is breathing adequately. A bag-valve-mask is for a patient who is not.' },
    ],
    takeaway: 'Most acutely ill adults: the least oxygen that holds the standard band (commonly 94–98%). See [[cond.pneumonia]].',
    sources: [BTS],
  },
  {
    id: 'trauma-shock', title: 'Major trauma',
    stem: 'A 25-year-old motorcyclist has chest and pelvic injuries, is pale and confused with a fast, weak pulse. Saturation reads 86% when the probe picks up at all.',
    need: { breathing: 'adequate', severity: 'critical', hypercapniaRisk: false },
    options: [
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Non-rebreather mask at 15 L/min now; titrate to 94–98% once stable', correct: true, feedback: 'Critical illness: high-concentration oxygen first, then titrate down when a reliable saturation is in the band. Oxygen runs alongside, not instead of, treating the bleeding and the chest.' },
      { device: 'nasal-cannula', flow: 2, target: 'standard', label: 'Nasal cannula at 2 L/min and reassess in a while', correct: false, feedback: 'Too little for a shocked patient with a low, unreliable saturation reading. Start high and titrate down.' },
      { device: 'simple-mask', flow: 3, target: 'standard', label: 'Simple face mask at 3 L/min', correct: false, feedback: 'Below the minimum flow for a simple mask (about 5 L/min), so carbon dioxide is rebreathed, and too little oxygen for critical illness.' },
      { device: null, target: 'standard', label: 'Wait for a reliable reading before giving oxygen', correct: false, feedback: 'A poor trace in a shocked patient is itself a warning. Do not wait for the number.' },
    ],
    takeaway: 'Critical illness: start with a reservoir mask at high flow, call for help, titrate down later. Check for [[cond.tension-pneumothorax]] and [[cond.hemothorax]] in chest trauma.',
    sources: [BTS],
  },
  {
    id: 'opioid-slow-breathing', title: 'Slow, shallow breathing',
    stem: 'A 40-year-old is found unresponsive with pinpoint pupils, breathing 4 shallow breaths a minute. Saturation is 80%.',
    need: { breathing: 'inadequate', severity: 'critical', hypercapniaRisk: false },
    options: [
      { device: 'bag-valve-mask', flow: 15, target: 'not-applicable', label: 'Open the airway and ventilate with a bag-valve-mask and oxygen', correct: true, feedback: 'The failure is of breathing, so breathing is what is supplied. The reversal agent ([[naloxone]]) is given per local protocol alongside, not instead of, ventilation.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Non-rebreather mask at 15 L/min', correct: false, feedback: 'A mask enriches breaths the patient is barely taking, and does nothing about the carbon dioxide building up. Ventilate.' },
      { device: 'nasal-cannula', flow: 4, target: 'standard', label: 'Nasal cannula at 4 L/min', correct: false, feedback: 'Far too little, and it does not move air.' },
      { device: 'venturi-mask', setting: 0.28, flow: 4, target: 'lower', label: 'Venturi mask, 28% valve, in case of carbon dioxide retention', correct: false, feedback: 'The carbon dioxide is high because the patient is not breathing, not because of too much oxygen. The treatment is ventilation.' },
    ],
    takeaway: 'Oxygen devices do not breathe for the patient. Inadequate breathing needs assisted ventilation and help. See [[cond.opioid-respiratory-depression]] and [[proc.bag-mask-ventilation]].',
    sources: [BTS],
  },
  {
    id: 'copd-over-oxygenated', title: 'COPD, drowsy on high-flow oxygen',
    stem: 'A 72-year-old with severe COPD has been on a non-rebreather mask at 15 L/min for 40 minutes. Saturation is 99%. He was alert at first and is now drowsy but rousable.',
    need: { breathing: 'adequate', severity: 'mild', hypercapniaRisk: true, aboveTarget: true },
    options: [
      { device: 'venturi-mask', setting: 0.28, flow: 4, target: 'lower', label: 'Step down to a Venturi mask (28%), aim for 88–92%, and get urgent review and a blood gas', correct: true, feedback: 'He is well above his target and getting drowsy: likely rising carbon dioxide. Step down to controlled oxygen, do not stop it, and get help; he may need non-invasive ventilation.' },
      { device: null, target: 'lower', label: 'Take the oxygen off completely', correct: false, feedback: 'Stopping oxygen suddenly can make the saturation fall sharply and dangerously. Step down to controlled oxygen instead.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Leave it: a saturation of 99% is reassuring', correct: false, feedback: 'In a patient at risk of carbon dioxide retention, 99% on high-concentration oxygen with new drowsiness is a warning, not reassurance.' },
      { device: 'simple-mask', flow: 2, target: 'lower', label: 'Simple face mask at 2 L/min', correct: false, feedback: 'Below the minimum flow for a simple mask: he would rebreathe carbon dioxide, the opposite of what he needs.' },
    ],
    takeaway: 'Too much oxygen is stepped down, not snatched away. Drowsiness in a patient at risk means a blood gas and senior review. See [[cond.hypercapnic-respiratory-failure]] and [[cpap-niv]].',
    sources: [BTS, 'src.gold'],
  },
  {
    id: 'pneumonia-failing', title: 'Still hypoxemic on a reservoir mask',
    stem: 'A 58-year-old with severe pneumonia is on a non-rebreather mask at 15 L/min. Saturation is 86%, breathing rate 36 a minute, and she is tiring.',
    need: { breathing: 'adequate', severity: 'severe', hypercapniaRisk: false, failingOnReservoirMask: true },
    options: [
      { device: 'high-flow-nasal', flow: 50, setting: 0.8, target: 'standard', label: 'Call for senior and critical-care help; step up to high-flow nasal oxygen while intubation is considered', correct: true, feedback: 'The mask has reached its limit. High-flow nasal oxygen can meet her inspiratory flow and deliver a reliable high fraction, but the key step is early expert help: she may need intubation.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Continue the same mask and recheck in an hour', correct: false, feedback: 'Failing on a non-rebreather mask and tiring is an emergency. Waiting is the dangerous choice.' },
      { device: 'simple-mask', flow: 10, target: 'standard', label: 'Change to a simple face mask at 10 L/min', correct: false, feedback: 'A step down in delivered oxygen for a patient who needs a step up.' },
      { device: 'nasal-cannula', flow: 6, target: 'standard', label: 'Add comfort with a nasal cannula at 6 L/min instead', correct: false, feedback: 'A low-flow cannula delivers much less than she is already failing on.' },
    ],
    takeaway: 'When a reservoir mask is not enough, the next step is more support and senior help, early. See [[cond.hypoxemic-respiratory-failure]] and [[cond.ards]].',
    sources: [BTS],
  },
  {
    id: 'pulmonary-edema', title: 'Acute pulmonary edema',
    stem: 'A 76-year-old sits bolt upright, soaked in sweat, with crackles to the mid-zones. He is alert and cooperative. Saturation is 85% on a non-rebreather mask.',
    need: { breathing: 'adequate', severity: 'severe', hypercapniaRisk: false, failingOnReservoirMask: true },
    options: [
      { device: 'cpap-niv', target: 'standard', label: 'CPAP, if within the team’s protocol, with help called', correct: true, feedback: 'Positive pressure treats the cause here: it pushes against the fluid, re-opens air sacs and eases the work of breathing. He is alert and can cooperate with the mask.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Keep the non-rebreather mask and lay him flat', correct: false, feedback: 'He is failing on the mask, and lying flat worsens pulmonary edema.' },
      { device: 'nasal-cannula', flow: 4, target: 'standard', label: 'Nasal cannula at 4 L/min so he can talk', correct: false, feedback: 'Far less oxygen than the mask he is already failing on.' },
      { device: 'venturi-mask', setting: 0.4, flow: 10, target: 'lower', label: 'Venturi mask, 40% valve, aiming for 88–92%', correct: false, feedback: 'A step down in oxygen, with a target meant for patients at risk of carbon dioxide retention.' },
    ],
    takeaway: 'Some causes of hypoxemia respond to pressure more than to a higher oxygen fraction. See [[cond.pulmonary-edema]] and [[cpap-niv]].',
    sources: [BTS],
  },
  {
    id: 'chest-pain-normal-sats', title: 'Chest pain, normal saturation',
    stem: 'A 55-year-old has central chest pain. He is not breathless. Saturation is 97% on room air.',
    need: { breathing: 'adequate', severity: 'none', hypercapniaRisk: false },
    options: [
      { device: null, target: 'standard', label: 'No oxygen; monitor the saturation', correct: true, feedback: 'He is in the target band on room air. Oxygen is for hypoxemia; routine oxygen with a normal saturation has no benefit.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Non-rebreather mask at 15 L/min for the heart', correct: false, feedback: 'Routine high-concentration oxygen without hypoxemia does not help and may harm.' },
      { device: 'nasal-cannula', flow: 4, target: 'standard', label: 'Nasal cannula at 4 L/min as a comfort measure', correct: false, feedback: 'Oxygen is a drug with an indication (hypoxemia), not a comfort measure. Monitor, and start it if the saturation falls below target.' },
      { device: 'simple-mask', flow: 6, target: 'standard', label: 'Simple face mask at 6 L/min', correct: false, feedback: 'The flow is valid for the mask, but there is no hypoxemia to treat.' },
    ],
    takeaway: 'In the target band on room air: monitor, do not give oxygen routinely.',
    sources: [BTS],
  },
  {
    id: 'drowsy-vomiting', title: 'Drowsy and vomiting',
    stem: 'A 30-year-old is drowsy after a seizure, breathing regularly at 16 a minute, and has vomited twice. Saturation is 91% on room air.',
    need: { breathing: 'adequate', severity: 'mild', hypercapniaRisk: false, vomitingRisk: true },
    options: [
      { device: 'nasal-cannula', flow: 3, target: 'standard', label: 'Recovery position, suction ready, nasal cannula titrated to 94–98%', correct: true, feedback: 'The cannula treats the mild hypoxemia and leaves the mouth clear. Airway position and suction matter as much as the oxygen.' },
      { device: 'non-rebreather', flow: 15, target: 'standard', label: 'Tight non-rebreather mask at 15 L/min, lying on his back', correct: false, feedback: 'More oxygen than needed, and a mask over the mouth of a drowsy, vomiting patient on his back risks aspiration.' },
      { device: 'simple-mask', flow: 4, target: 'standard', label: 'Simple face mask at 4 L/min', correct: false, feedback: 'Below the minimum flow for a simple mask, and a mask can hold vomit against the airway.' },
      { device: null, target: 'standard', label: 'No oxygen until he wakes up', correct: false, feedback: 'A saturation of 91% is below the standard band and is treated.' },
    ],
    takeaway: 'Choose the device for the whole patient: a mask is a hazard when the airway may fill with vomit. See [[cond.aspiration]] and [[proc.airway-suctioning]].',
    sources: [BTS],
  },
  {
    id: 'house-fire', title: 'Out of a house fire',
    stem: 'A 45-year-old rescued from a smoke-filled room has a headache and nausea and is alert. The pulse oximeter reads 99% on room air.',
    need: { breathing: 'adequate', severity: 'critical', hypercapniaRisk: false },
    options: [
      { device: 'non-rebreather', flow: 15, target: 'not-applicable', label: 'Non-rebreather mask at 15 L/min, whatever the oximeter shows', correct: true, feedback: 'An ordinary pulse oximeter cannot tell carbon monoxide bound to hemoglobin from oxygen, so 99% is not reassuring. High-concentration oxygen speeds removal of carbon monoxide and continues until the patient is assessed.' },
      { device: null, target: 'standard', label: 'No oxygen: 99% is in the target band', correct: false, feedback: 'The reading cannot be trusted after smoke exposure.' },
      { device: 'nasal-cannula', flow: 2, target: 'standard', label: 'Nasal cannula at 2 L/min, titrated to 94–98%', correct: false, feedback: 'Titrating to the oximeter is meaningless when the oximeter is fooled. Give high-concentration oxygen.' },
      { device: 'venturi-mask', setting: 0.28, flow: 4, target: 'lower', label: 'Venturi mask, 28% valve', correct: false, feedback: 'Too little oxygen, chosen for a risk this patient does not have.' },
    ],
    takeaway: 'Know when the saturation number cannot guide you. See [[cond.carbon-monoxide-poisoning]], [[cond.smoke-inhalation]] and [[proc.pulse-oximetry]].',
    sources: [BTS],
  },
];

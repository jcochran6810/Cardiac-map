import type {
  ConditionImpactGraph, ImpactEdge, ImpactNode, ImpactNodeKind, ImpactRelation,
} from '@/platform/impact/types';
import type { SystemId } from '@/platform/registry/types';

/**
 * Multisystem flowcharts (authored, versioned; see docs/full-body/CONDITION_IMPACT_GRAPH_REGISTER.md).
 * Ventricular arrhythmias, acute coronary syndromes, cardiomyopathies and HFrEF. Every graph is a draft until a
 * qualified clinical reviewer signs it off; none carries probabilities or treatment-effect numbers.
 */

type Extra<T> = Partial<Omit<T, 'id' | 'system' | 'kind' | 'tier' | 'title' | 'plain' | 'from' | 'to' | 'relation' | 'label'>>;

const CV: SystemId = 'cardiovascular';
const NERV: SystemId = 'nervous';
const RESP: SystemId = 'respiratory';
const RENAL: SystemId = 'renal';
const GI: SystemId = 'digestive';
const ENDO: SystemId = 'endocrine';
const LABS: SystemId = 'hematology-labs';

/** an overview node (part of the default concise pathway) */
const o = (id: string, system: SystemId, kind: ImpactNodeKind, title: string, plain: string, x: Extra<ImpactNode> = {}): ImpactNode =>
  ({ id, system, kind, title, plain, tier: 'overview', ...x });
/** an advanced node (shown with "Show advanced mechanisms") */
const a = (id: string, system: SystemId, kind: ImpactNodeKind, title: string, plain: string, x: Extra<ImpactNode> = {}): ImpactNode =>
  ({ id, system, kind, title, plain, tier: 'advanced', ...x });
const e = (from: string, to: string, relation: ImpactRelation, label: string, x: Extra<ImpactEdge> = {}): ImpactEdge =>
  ({ from, to, relation, label, ...x });
/** a conditional edge: `when` says in which circumstances it happens */
const when = (from: string, to: string, label: string, qualifiers: string[], x: Extra<ImpactEdge> = {}): ImpactEdge =>
  ({ from, to, relation: 'conditional', label, qualifiers, ...x });

const graph = (
  conditionId: string, sourceRefs: string[], entryNodeIds: string[], accessibleSummary: string,
  nodes: ImpactNode[], edges: ImpactEdge[], localizedReason?: string,
): ConditionImpactGraph => ({
  graphId: `impact.${conditionId}`, conditionId, version: 1, reviewStatus: 'draft', population: 'Adults',
  sourceRefs, nodes, edges, entryNodeIds, accessibleSummary, ...(localizedReason ? { localizedReason } : {}),
});

// ─── Ventricular arrhythmias ─────────────────────────────────────────────────

const PVCS = graph(
  'pvcs', ['src.va-scd-2017', 'src.openstax-ap2e'], ['pvc-irritable-focus', 'pvc-triggers'],
  'A premature ventricular contraction is an early beat that starts in the ventricle instead of the sinus node. Because it comes early, the ventricle has not filled, so that beat pumps little and may not be felt at the wrist; the pause that follows lets the next beat fill more and land with a thump. Triggers such as low potassium or magnesium, stimulants, low oxygen or ischemia make the ventricle more irritable. Isolated PVCs in a healthy heart do not harm other organs. Two things change that: a very high number of PVCs over months can weaken the ventricle, and a PVC landing on the T wave during acute ischemia or a long QT can start a dangerous rhythm.',
  [
    o('pvc-triggers', LABS, 'trigger', 'Triggers: low potassium or magnesium, stimulants', 'Low potassium or magnesium, caffeine and other stimulants, stress hormones, low oxygen and ischemia all make ventricular cells more likely to fire early.', {
      advanced: 'Hypokalemia and hypomagnesemia, hypoxia, ischemia, catecholamines, stimulants, digoxin toxicity and hyperthyroidism are the recognized triggers; the work-up looks for the cause rather than treating the beats.',
      refs: ['lab.potassium', 'lab.magnesium', 'lab.tsh', 'digoxin', 'find.hypoxemia'],
    }),
    o('pvc-irritable-focus', CV, 'mechanism', 'A ventricular cell fires before the sinus beat', 'A spot in the ventricle or the Purkinje network sets off a beat early, ahead of the next normal beat from the sinus node.', {
      advanced: 'Mechanisms are enhanced automaticity, triggered activity (early or delayed afterdepolarizations) and reentry. Outflow tract PVCs are typically cAMP-mediated triggered activity and are often catecholamine-sensitive.',
      refs: ['purkinje-fibers', 'right-ventricle', 'left-ventricle', 'sa-node'],
    }),
    o('pvc-wide-qrs', CV, 'finding', 'Wide, early QRS with no P wave before it', 'The impulse spreads slowly from muscle cell to muscle cell instead of down the fast conduction system, so the QRS is wide and looks odd.', {
      refs: ['tool.ecg-12-lead', 'tool.rhythm-trainer', 'bundle-of-his'],
    }),
    o('pvc-weak-beat', CV, 'mechanism', 'The early beat pumps little blood', 'The ventricle contracts before it has had time to fill, so the early beat ejects little and may not make a pulse you can feel.', {
      advanced: 'Short diastolic filling time lowers end-diastolic volume and so stroke volume (Frank–Starling); the contraction is also dyssynchronous. An early beat heard at the chest but not felt at the wrist is a pulse deficit.',
      refs: ['tool.wiggers', 'left-ventricle'],
    }),
    o('pvc-pause-thump', CV, 'finding', 'A pause, then a stronger beat: the "thump"', 'After the early beat there is usually a pause. The next normal beat has had longer to fill and is stronger, which is the skipped beat and thump that patients feel.', {
      advanced: 'The compensatory pause lengthens filling, and post-extrasystolic potentiation adds contractility. Many people feel nothing at all.',
      qualifiers: ['often no symptoms'],
      refs: ['tool.wiggers'],
    }),
    a('pvc-high-burden', CV, 'mechanism', 'Very frequent PVCs: out-of-step contraction', 'When a large share of all heartbeats are PVCs, the ventricle spends much of the day contracting out of step.', {
      advanced: 'A high PVC burden causes dyssynchronous contraction. The burden is measured on ambulatory monitoring, and the ventricle is followed with echocardiography.',
      qualifiers: ['only with a high PVC burden', 'over months'],
      refs: ['catheter-ablation', 'ep-study'],
    }),
    a('pvc-cardiomyopathy', CV, 'complication', 'PVC-induced cardiomyopathy (usually reversible)', 'Over months the left ventricle can weaken and enlarge, causing tiredness and breathlessness. Function usually recovers when the PVCs are suppressed.', {
      qualifiers: ['uncommon', 'reversible when the PVCs are suppressed'],
      refs: ['dilated-cardiomyopathy', 'hfref', 'catheter-ablation', 'metoprolol', 'find.dyspnea'],
    }),
    o('pvc-r-on-t', CV, 'complication', 'R-on-T: a PVC can start VF or torsades', 'A PVC that lands on the T wave, while part of the ventricle is still recovering, can start ventricular fibrillation or torsades. This matters in acute ischemia and with a long QT, not in a healthy heart.', {
      qualifiers: ['acute ischemia or infarction', 'prolonged QT', 'not with isolated PVCs in a normal heart'],
      refs: ['ventricular-fibrillation', 'torsades-de-pointes', 'monomorphic-vt', 'tool.defibrillator'],
    }),
  ],
  [
    e('pvc-triggers', 'pvc-irritable-focus', 'contributes', 'make ventricular cells more irritable'),
    e('pvc-irritable-focus', 'pvc-wide-qrs', 'causes', 'spreads slowly through muscle', { timeScale: 'seconds' }),
    e('pvc-irritable-focus', 'pvc-weak-beat', 'causes', 'contracts before the ventricle has filled', { timeScale: 'seconds' }),
    e('pvc-weak-beat', 'pvc-pause-thump', 'causes', 'is followed by a pause and a fuller beat', { timeScale: 'seconds' }),
    when('pvc-irritable-focus', 'pvc-high-burden', 'becomes, when very frequent', ['high PVC burden on monitoring']),
    when('pvc-high-burden', 'pvc-cardiomyopathy', 'weakens the ventricle over time', ['sustained high burden', 'not in every patient'], { timeScale: 'chronic' }),
    when('pvc-irritable-focus', 'pvc-r-on-t', 'can land on the T wave', ['acute ischemia', 'prolonged QT']),
  ],
  'Isolated PVCs in a structurally normal heart do not reduce blood flow enough to affect other organs, so no brain, kidney or lung branches are drawn. The only non-cardiac step is the blood-chemistry trigger; the complications shown stay within the heart.',
);

const MONOMORPHIC_VT = graph(
  'monomorphic-vt', ['src.va-scd-2017', 'src.aha-ecc-2025'], ['vt-circuit', 'vt-contributors'],
  'Monomorphic ventricular tachycardia is a fast, regular rhythm driven by one circuit or focus in the ventricle, most often around scar from an old heart attack. The fast rate leaves little time to fill and the atria no longer contract in step, so the heart may pump less with each beat. How well it is tolerated depends on the rate and on how strong the left ventricle is: some patients look stable, while others become dizzy, faint, develop chest pain, breathlessness or shock. The body responds with adrenaline-type hormones that hold the blood pressure up but make the heart work harder. The rhythm can break down into ventricular fibrillation at any time, which is why it is treated urgently.',
  [
    o('vt-circuit', CV, 'mechanism', 'One ventricular circuit takes over the rhythm', 'An electrical loop in the ventricle, usually around scar from an old heart attack or cardiomyopathy, fires quickly and regularly and overrides the sinus node.', {
      advanced: 'Scar-related reentry is the dominant mechanism in structural heart disease. Outflow tract VT is cAMP-mediated triggered activity (adenosine-sensitive); fascicular VT is reentry within the Purkinje network (verapamil-sensitive).',
      refs: ['myocardium', 'purkinje-fibers', 'left-posterior-fascicle', 'catheter-ablation', 'ep-study', 'tool.ecg-12-lead'],
    }),
    o('vt-contributors', LABS, 'trigger', 'Contributors: ischemia, low potassium or magnesium', 'New ischemia, low potassium or magnesium, worsening heart failure and some drugs make the circuit more likely to fire.', {
      refs: ['lab.potassium', 'lab.magnesium', 'lab.troponin', 'hfref'],
    }),
    o('vt-short-filling', CV, 'mechanism', 'Fast rate, short filling, no atrial kick', 'The ventricles beat so fast that they have little time to fill, and the atria beat on their own, out of step, so their top-up of the ventricles is lost.', {
      advanced: 'AV dissociation removes the atrial contribution to filling and produces cannon a waves in the neck veins and a first heart sound that varies in loudness.',
      refs: ['tool.wiggers', 'left-atrium', 'left-ventricle'],
    }),
    o('vt-low-output', CV, 'mechanism', 'Cardiac output and blood pressure may fall', 'Less blood leaves the heart with each beat. Some patients tolerate this; others become hypotensive.', {
      advanced: 'Tolerance depends on the rate, LV function and the loss of AV synchrony. A slower VT in a good ventricle can look surprisingly stable; stability does not exclude VT.',
      qualifiers: ['depends on rate and LV function', 'some patients remain stable'],
      refs: ['cardioversion', 'left-ventricle'],
    }),
    o('vt-brain', NERV, 'finding', 'Dizziness, fainting or confusion', 'When blood pressure falls, the brain is the first organ to show it: lightheadedness, syncope or altered mental status.', {
      qualifiers: ['poorly tolerated VT', 'not in every patient'],
      refs: ['cardioversion'],
    }),
    a('vt-sympathetic', ENDO, 'compensation', 'Adrenaline response holds the pressure up', 'Pressure sensors trigger a surge of adrenaline and noradrenaline that tightens blood vessels and supports blood pressure.', {
      advanced: 'Baroreflex-mediated sympathetic activation maintains perfusion pressure but raises myocardial oxygen demand and can make the ventricle more arrhythmic.',
      qualifiers: ['helpful at first; adds to the heart\'s workload'],
    }),
    a('vt-ischemia', CV, 'mechanism', 'Heart muscle supply falls as demand rises', 'The coronary arteries fill mainly between beats. A fast rate shortens that time just as the muscle needs more oxygen, causing chest pain.', {
      advanced: 'Shortened diastole and a lower aortic diastolic pressure reduce coronary perfusion while tachycardia raises demand. The resulting ischemia makes the rhythm less stable, which is a feedback loop.',
      qualifiers: ['fast or prolonged VT', 'worse with coronary disease'],
      refs: ['lad-proximal', 'coronary-angiography'],
    }),
    a('vt-troponin', LABS, 'finding', 'Troponin can rise after prolonged VT', 'Heart muscle strained by a long episode, or by repeated shocks, can leak troponin into the blood.', {
      qualifiers: ['prolonged VT or multiple shocks'],
      refs: ['lab.troponin'],
    }),
    a('vt-congestion', RESP, 'complication', 'Lung congestion and breathlessness', 'A ventricle that cannot empty backs blood up into the lungs, causing breathlessness and sometimes pulmonary edema.', {
      qualifiers: ['weak left ventricle', 'prolonged episodes'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'find.crackles'],
    }),
    o('vt-shock', CV, 'complication', 'Cardiogenic shock', 'If output stays too low, the organs are no longer supplied: cold skin, low pressure, confusion and a rising lactate.', {
      qualifiers: ['fast VT with poor LV function', 'not in every patient'],
      refs: ['cardiogenic-shock', 'lab.lactate', 'cardioversion'],
    }),
    o('vt-to-vf', CV, 'complication', 'Breakdown into ventricular fibrillation', 'The organized circuit can break up into chaotic activity with no pulse at all. This is cardiac arrest.', {
      refs: ['ventricular-fibrillation', 'defibrillation', 'tool.defibrillator', 'icd-implantation'],
    }),
    a('vt-incessant', CV, 'complication', 'Tachycardia-mediated cardiomyopathy', 'VT that keeps running for days to weeks can tire and weaken the ventricle.', {
      qualifiers: ['incessant VT only'],
      refs: ['dilated-cardiomyopathy', 'catheter-ablation'],
    }),
  ],
  [
    e('vt-contributors', 'vt-circuit', 'contributes', 'make the circuit more likely to fire'),
    e('vt-circuit', 'vt-short-filling', 'causes', 'drives the ventricles fast and out of step', { timeScale: 'seconds' }),
    when('vt-short-filling', 'vt-low-output', 'reduces stroke volume and output', ['faster rates', 'weaker left ventricle'], { timeScale: 'seconds' }),
    when('vt-low-output', 'vt-brain', 'lowers blood flow to the brain', ['when blood pressure falls'], { timeScale: 'seconds' }),
    e('vt-low-output', 'vt-sympathetic', 'compensates', 'triggers a pressure-supporting surge', { qualifiers: ['raises oxygen demand'], timeScale: 'seconds' }),
    e('vt-sympathetic', 'vt-ischemia', 'contributes', 'raises the heart\'s oxygen demand'),
    e('vt-short-filling', 'vt-ischemia', 'contributes', 'shortens coronary filling time'),
    e('vt-ischemia', 'vt-circuit', 'contributes', 'makes the rhythm less stable', { qualifiers: ['feedback loop'] }),
    when('vt-ischemia', 'vt-troponin', 'injures muscle, releasing troponin', ['prolonged VT or multiple shocks'], { timeScale: 'hours' }),
    when('vt-low-output', 'vt-congestion', 'backs blood up into the lungs', ['weak left ventricle', 'prolonged VT'], { timeScale: 'minutes' }),
    when('vt-low-output', 'vt-shock', 'starves the organs of flow', ['sustained low output'], { timeScale: 'minutes' }),
    when('vt-circuit', 'vt-to-vf', 'can degenerate into', ['unpredictable', 'more likely with ischemia or shock']),
    when('vt-circuit', 'vt-incessant', 'weakens the ventricle if it never stops', ['incessant VT'], { timeScale: 'weeks' }),
  ],
);

const VF = graph(
  'ventricular-fibrillation', ['src.aha-ecc-2025', 'src.va-scd-2017'], ['vf-trigger', 'vf-chaos'],
  'In ventricular fibrillation the ventricles quiver chaotically instead of contracting, so no blood is pumped at all. Within seconds the brain stops working: the person collapses, may jerk briefly as in a seizure, and stops breathing normally, sometimes with gasping breaths that are not real breathing. With no flow, every organ runs out of oxygen, acid and lactate build up, and the heart muscle itself runs out of energy, which makes a shock less likely to work with each passing minute. Only defibrillation stops the rhythm; chest compressions keep some blood moving until then. If circulation returns late, the brain, heart and kidneys may be left injured.',
  [
    o('vf-trigger', CV, 'trigger', 'Trigger: ischemia, scar, long QT, electrolytes', 'VF most often starts from an early beat or a VT that breaks down, especially during an acute heart attack.', {
      advanced: 'Causes include acute ischemia, cardiomyopathy, long QT, Brugada syndrome, CPVT, WPW with rapid AF, electrolyte disorders, hypothermia, drugs, electrocution and commotio cordis.',
      refs: ['anterior-stemi', 'monomorphic-vt', 'torsades-de-pointes', 'wpw-syndrome', 'hyperkalemia', 'lab.potassium', 'lab.magnesium'],
    }),
    o('vf-chaos', CV, 'mechanism', 'Chaotic electrical activity in the ventricles', 'Many small electrical waves wander through the ventricles at once, so the muscle quivers instead of squeezing.', {
      advanced: 'Multiple wandering reentrant wavelets or rotors break up into fibrillatory conduction. The ECG shows an irregular, chaotic baseline with no QRS complexes.',
      refs: ['myocardium', 'purkinje-fibers', 'tool.ecg-12-lead', 'tool.rhythm-trainer'],
    }),
    o('vf-no-output', CV, 'mechanism', 'No heartbeat, no pulse, no blood flow', 'With no coordinated contraction the heart ejects nothing. Blood pressure falls to zero and the pulse disappears.', {
      advanced: 'Stroke volume is zero. Chest compressions provide a fraction of normal flow, enough to slow the injury to the brain and heart but not to stop it.',
      refs: ['tool.wiggers', 'left-ventricle'],
    }),
    o('vf-brain-stop', NERV, 'finding', 'Collapse and unresponsiveness within seconds', 'The brain has almost no oxygen reserve, so consciousness is lost in seconds. A brief seizure-like jerking can occur at the moment of collapse.', {
      refs: ['tool.defibrillator'],
    }),
    o('vf-breathing', RESP, 'finding', 'Breathing stops; gasping is not breathing', 'The breathing centers in the brainstem fail. Slow, noisy gasps (agonal breaths) may continue for a short time and must not be mistaken for normal breathing.', {
      refs: ['anat.respiratory-centers', 'phys.control-of-breathing', 'proc.bag-mask-ventilation', 'find.cyanosis'],
    }),
    a('vf-acidosis', LABS, 'finding', 'Lactate rises and the blood turns acidic', 'Cells without oxygen make lactic acid, and carbon dioxide is no longer cleared, so the blood becomes acidic.', {
      advanced: 'Anaerobic metabolism causes a lactic (metabolic) acidosis; absent ventilation adds a respiratory acidosis. Post-arrest lactate and its trend are used to follow the recovery of perfusion.',
      refs: ['lab.lactate', 'lab.ph', 'find.metabolic-acidosis', 'find.respiratory-acidosis', 'panel.abg'],
    }),
    a('vf-energy', CV, 'mechanism', 'Heart muscle runs out of energy', 'Fibrillating muscle keeps using energy but receives no blood. Coarse VF fades to fine VF and a shock becomes less likely to work.', {
      advanced: 'Myocardial high-energy phosphate stores deplete over minutes; VF amplitude falls and defibrillation success declines. Compressions restore some coronary flow and slow this.',
      refs: ['myocardium', 'epinephrine'],
    }),
    o('vf-defib', CV, 'intervention', 'Defibrillation: reset every cell at once', 'A shock depolarizes the whole heart at the same instant, stopping the chaos so that a normal pacemaker can take over again. Nothing else ends VF.', {
      advanced: 'Success depends on how early the shock is delivered and on the energy state of the myocardium, which is why compressions are continued up to and straight after each shock.',
      refs: ['defibrillation', 'tool.defibrillator', 'sa-node'],
    }),
    o('vf-brain-injury', NERV, 'complication', 'Hypoxic-ischemic brain injury', 'The longer the brain goes with no flow or low flow, the more likely lasting injury becomes, even if the heart is restarted.', {
      qualifiers: ['prolonged no-flow or low-flow time', 'less likely with immediate CPR and early defibrillation'],
    }),
    a('vf-post-arrest', CV, 'complication', 'Post-cardiac arrest syndrome', 'After circulation returns, the heart is often stunned and weak for a time, blood pressure can be low and the whole body shows an inflammatory reaction.', {
      advanced: 'Post-arrest myocardial dysfunction, ischemia-reperfusion injury with systemic inflammation, and the persisting cause of the arrest (often a coronary occlusion: look for ST elevation after return of circulation).',
      qualifiers: ['after return of circulation'],
      refs: ['cardiogenic-shock', 'coronary-angiography', 'pci-stent', 'ecmo-cannulation', 'norepinephrine'],
    }),
    a('vf-kidney', RENAL, 'complication', 'Acute kidney injury after the arrest', 'Kidneys that went without blood flow, and then sit behind a weak heart, may stop filtering properly for a time.', {
      qualifiers: ['prolonged arrest or post-arrest shock', 'not in every patient'],
      refs: ['lab.creatinine', 'lab.potassium', 'lab.bun'],
    }),
    o('vf-death', CV, 'complication', 'Death unless the rhythm is stopped', 'VF does not stop by itself. Without defibrillation it fades to asystole and death.', {
      refs: ['defibrillation', 'icd-implantation'],
    }),
  ],
  [
    e('vf-trigger', 'vf-chaos', 'causes', 'breaks the rhythm into chaos', { timeScale: 'seconds' }),
    e('vf-chaos', 'vf-no-output', 'causes', 'stops all effective contraction', { timeScale: 'seconds' }),
    e('vf-no-output', 'vf-brain-stop', 'causes', 'cuts off blood flow to the brain', { timeScale: 'seconds' }),
    e('vf-brain-stop', 'vf-breathing', 'causes', 'silences the breathing centers', { timeScale: 'seconds' }),
    e('vf-no-output', 'vf-acidosis', 'causes', 'forces cells into anaerobic metabolism', { timeScale: 'minutes' }),
    e('vf-breathing', 'vf-acidosis', 'contributes', 'lets carbon dioxide build up', { timeScale: 'minutes' }),
    e('vf-no-output', 'vf-energy', 'causes', 'stops coronary blood flow', { timeScale: 'minutes' }),
    e('vf-energy', 'vf-chaos', 'contributes', 'makes VF finer and harder to shock', { qualifiers: ['feedback loop'], timeScale: 'minutes' }),
    e('vf-chaos', 'vf-defib', 'associated', 'can be ended only by a shock'),
    when('vf-no-output', 'vf-brain-injury', 'injures the brain as minutes pass', ['prolonged no-flow or low-flow time'], { timeScale: 'minutes' }),
    when('vf-no-output', 'vf-post-arrest', 'leaves a stunned heart and body', ['after return of circulation'], { timeScale: 'hours' }),
    when('vf-post-arrest', 'vf-kidney', 'under-perfuses the kidneys', ['prolonged arrest', 'post-arrest shock'], { timeScale: 'days' }),
    when('vf-chaos', 'vf-death', 'ends in asystole', ['no defibrillation'], { timeScale: 'minutes' }),
  ],
);

const TORSADES = graph(
  'torsades-de-pointes', ['src.va-scd-2017', 'src.aha-ecc-2025'], ['tdp-qt-causes', 'tdp-electrolytes'],
  'Torsades de pointes is a twisting, fast ventricular rhythm that happens only when the heart takes too long to reset after each beat, seen as a long QT interval. Certain drugs, low potassium or magnesium, a slow heart rate and inherited long QT syndromes all lengthen that reset time. During the long reset, heart cells can fire again early, and such a beat, typically after a pause, starts the run. While it runs the heart pumps very little, so the patient feels faint, collapses or jerks as if having a seizure. Many runs stop on their own, but any of them can turn into ventricular fibrillation.',
  [
    o('tdp-qt-causes', CV, 'trigger', 'QT-prolonging drugs or inherited long QT', 'Many drugs slow the heart\'s electrical reset, and some people are born with ion channels that do the same. A slow heart rate makes it worse.', {
      advanced: 'Most drug-induced cases reduce the repolarizing current IKr. Congenital subtypes have typical triggers: LQT1 exercise and swimming, LQT2 sudden noise and the postpartum period, LQT3 rest or sleep. Bradycardia and AV block lengthen the QT further.',
      refs: ['amiodarone', 'sotalol', 'procainamide', 'ondansetron', 'third-degree-av-block', 'sinus-bradycardia'],
    }),
    o('tdp-electrolytes', LABS, 'trigger', 'Low potassium or magnesium', 'Low potassium and low magnesium, often after vomiting, diarrhea, poor intake or diuretics, lengthen the reset time further.', {
      refs: ['lab.potassium', 'lab.magnesium', 'lab.calcium', 'furosemide'],
    }),
    o('tdp-long-qt', CV, 'mechanism', 'Slow repolarization: a long QT interval', 'The ventricles take too long to recover after each beat. On the ECG the QT interval is long.', {
      advanced: 'Reduced repolarizing current prolongs the action potential unevenly across the ventricular wall, increasing the dispersion of repolarization that later sustains reentry.',
      refs: ['tool.ecg-12-lead', 'myocardium'],
    }),
    a('tdp-ead', CV, 'mechanism', 'Early afterdepolarizations and pauses', 'During the long recovery some cells fire again before they have reset, producing an early beat on the T wave. A pause before it makes this more likely.', {
      advanced: 'Early afterdepolarizations trigger premature beats; the short-long-short sequence (a pause lengthens the next QT) commonly initiates episodes.',
      refs: ['pvcs', 'purkinje-fibers'],
    }),
    o('tdp-run', CV, 'mechanism', 'A run of twisting polymorphic VT', 'A very fast ventricular rhythm starts in which the QRS complexes grow, shrink and flip around the baseline.', {
      advanced: 'Functional reentry with a continuously shifting axis. Polymorphic VT with a normal QT is a different problem (usually ischemia) and is not torsades.',
      refs: ['tool.rhythm-trainer', 'monomorphic-vt'],
    }),
    o('tdp-syncope', NERV, 'finding', 'Fainting or seizure-like episodes', 'During a run almost no blood reaches the brain, so the patient faints or jerks. Short runs stop on their own and the patient wakes, which is why it is mistaken for epilepsy.', {
      qualifiers: ['runs often stop on their own'],
    }),
    o('tdp-vf', CV, 'complication', 'Degeneration into ventricular fibrillation', 'A run that does not stop can break down into VF and cardiac arrest.', {
      qualifiers: ['sustained runs', 'not every episode'],
      refs: ['ventricular-fibrillation', 'defibrillation', 'tool.defibrillator', 'icd-implantation'],
    }),
    a('tdp-brain-injury', NERV, 'complication', 'Hypoxic brain injury after a long arrest', 'If VF follows and circulation is restored late, the brain may be left injured.', {
      qualifiers: ['only after prolonged arrest'],
    }),
    a('tdp-magnesium', CV, 'intervention', 'Magnesium quiets the early after-beats', 'Magnesium calms the early extra firing that starts each run, and is used even when the blood magnesium level is normal. It does not shorten the QT itself.', {
      advanced: 'Magnesium suppresses early afterdepolarizations by reducing inward calcium current. Potassium is replaced and the offending drug stopped to address the cause.',
      refs: ['magnesium-sulfate', 'lab.magnesium', 'lab.potassium'],
    }),
    a('tdp-pacing', CV, 'intervention', 'A faster heart rate shortens the QT', 'Raising the heart rate removes the pauses and shortens the reset time, which stops recurrent pause-dependent runs.', {
      qualifiers: ['recurrent pause-dependent torsades'],
      refs: ['temporary-pacing', 'pacemaker-implantation'],
    }),
  ],
  [
    e('tdp-qt-causes', 'tdp-long-qt', 'causes', 'slow ventricular repolarization'),
    e('tdp-electrolytes', 'tdp-long-qt', 'contributes', 'lengthen repolarization further'),
    when('tdp-long-qt', 'tdp-run', 'sets up, and an early beat starts', ['markedly prolonged QT', 'often after a pause'], { timeScale: 'seconds' }),
    e('tdp-long-qt', 'tdp-ead', 'causes', 'lets cells fire again too early'),
    e('tdp-ead', 'tdp-run', 'causes', 'triggers the run with an R-on-T beat', { timeScale: 'seconds' }),
    e('tdp-run', 'tdp-syncope', 'causes', 'drops blood flow to the brain', { timeScale: 'seconds' }),
    when('tdp-run', 'tdp-vf', 'can degenerate into', ['sustained runs'], { timeScale: 'seconds' }),
    when('tdp-vf', 'tdp-brain-injury', 'starves the brain of oxygen', ['prolonged arrest'], { timeScale: 'minutes' }),
    e('tdp-ead', 'tdp-magnesium', 'associated', 'are suppressed by magnesium'),
    e('tdp-ead', 'tdp-pacing', 'associated', 'are prevented by removing pauses'),
  ],
);

// ─── Acute coronary syndromes ────────────────────────────────────────────────

const ANTERIOR_STEMI = graph(
  'anterior-stemi', ['src.acs-2025', 'src.udmi-2018', 'src.scai-shock-2022'], ['ant-lad-occlusion'],
  'An anterior STEMI begins when a clot suddenly blocks the left anterior descending artery, which feeds the front wall, the septum and the tip of the left ventricle: the largest territory of any coronary artery. The muscle stops contracting within minutes and starts to die over hours, releasing troponin and raising the ST segments in the chest leads. The injured muscle is electrically unstable, so ventricular fibrillation is a danger from the first minutes. Because so much pumping muscle is at stake, a large or late-treated infarct can leave the ventricle too weak to keep up, causing fluid in the lungs or, in the worst cases, shock with poor blood flow to the kidneys and brain; many patients treated early never reach that point. Damage to the septum can injure the bundle branches, and a motionless tip of the ventricle can form a clot that may travel to the brain.',
  [
    o('ant-lad-occlusion', CV, 'trigger', 'Clot blocks the LAD artery', 'A plaque in the left anterior descending artery breaks open and a clot seals the artery shut.', {
      advanced: 'Plaque rupture or erosion with occlusive thrombus. The more proximal the occlusion (before the septal and diagonal branches), the larger the territory at risk.',
      refs: ['lad-proximal', 'lad-mid', 'd1', 'septal-perforators', 'coronary-angiography', 'aspirin'],
    }),
    o('ant-ischemia', CV, 'mechanism', 'Front wall and septum lose their blood supply', 'The front of the left ventricle, the septum and the apex stop getting oxygen. The muscle stops squeezing within minutes and begins to die.', {
      advanced: 'Transmural ischemia spreads from the endocardium to the epicardium as a wavefront over hours, which is why the time to reperfusion decides the final infarct size.',
      refs: ['left-ventricle', 'interventricular-septum', 'apex', 'myocardium'],
    }),
    o('ant-ecg', CV, 'finding', 'ST elevation in the chest leads', 'The 12-lead shows ST elevation in the leads that face the front of the heart (V1–V4).', {
      refs: ['tool.ecg-12-lead', 'tool.electrode-lab'],
    }),
    o('ant-troponin', LABS, 'finding', 'Troponin rises as muscle cells die', 'Dying heart cells leak troponin into the blood. It rises over hours, so the first value can be normal: the ECG, not the blood test, starts treatment.', {
      refs: ['lab.troponin'], sources: ['src.udmi-2018'],
    }),
    o('ant-reperfusion', CV, 'intervention', 'Reopening the artery limits the damage', 'The sooner the artery is opened, the more muscle survives. Everything downstream in this chart depends on how much muscle is lost.', {
      refs: ['pci-stent', 'coronary-angiography', 'tenecteplase'],
    }),
    o('ant-vf', CV, 'complication', 'Ventricular fibrillation', 'Ischemic muscle is electrically unstable. VF is most likely in the first hours and can be the first sign of the heart attack.', {
      qualifiers: ['highest risk in the first hours', 'not in every patient'],
      refs: ['ventricular-fibrillation', 'monomorphic-vt', 'defibrillation', 'tool.defibrillator'],
    }),
    o('ant-pump-loss', CV, 'mechanism', 'A large share of the pump stops working', 'The LAD territory is the biggest in the heart. When much of it stops contracting, each beat ejects less blood.', {
      advanced: 'Loss of anterior and septal contraction lowers stroke volume and raises LV end-diastolic pressure. The size of the effect depends on the site of occlusion, collateral flow and time to reperfusion.',
      qualifiers: ['proportional to infarct size', 'small with early reperfusion'],
      refs: ['left-ventricle', 'tool.wiggers', 'lab.bnp'],
    }),
    a('ant-sympathetic', ENDO, 'compensation', 'Stress hormones: fast heart, tight vessels', 'Pain and a falling output release adrenaline and noradrenaline. The heart rate rises and vessels tighten, which supports blood pressure.', {
      advanced: 'Sympathetic activation maintains perfusion pressure but raises heart rate, afterload and myocardial oxygen demand in muscle that is already short of supply, and promotes arrhythmia.',
      qualifiers: ['supports pressure; raises the injured heart\'s oxygen demand'],
      refs: ['sinus-tachycardia', 'metoprolol', 'fentanyl'],
    }),
    o('ant-pulmonary-edema', RESP, 'complication', 'Fluid backs up into the lungs', 'When the left ventricle cannot empty, pressure rises behind it and fluid leaks into the air sacs: breathlessness, crackles and low oxygen.', {
      qualifiers: ['large infarct', 'not in every patient'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'find.crackles', 'find.hypoxemia', 'cpap-niv'],
    }),
    o('ant-shock', CV, 'complication', 'Cardiogenic shock', 'If too much muscle is lost, the heart cannot supply the body: low blood pressure, cold clammy skin and failing organs.', {
      qualifiers: ['large infarct', 'late or failed reperfusion', 'a minority of patients'],
      refs: ['cardiogenic-shock', 'impella-placement', 'iabp-placement', 'norepinephrine', 'lab.lactate'],
      sources: ['src.scai-shock-2022'],
    }),
    a('ant-kidney', RENAL, 'complication', 'Kidneys under-perfused: little urine', 'In shock the kidneys receive too little blood, urine output falls and creatinine rises.', {
      qualifiers: ['only with shock or sustained low output'],
      refs: ['lab.creatinine', 'lab.lactate', 'lab.bun'],
    }),
    a('ant-brain', NERV, 'complication', 'Brain under-perfused: confusion', 'In shock the brain receives too little blood, causing restlessness, confusion or drowsiness.', {
      qualifiers: ['only with shock or sustained low output'],
    }),
    a('ant-conduction', CV, 'complication', 'New bundle branch or AV block', 'The LAD\'s septal branches feed the bundle branches. Septal injury can cause a new right bundle branch block, a fascicular block or block below the AV node.', {
      advanced: 'Septal ischemia injures the right bundle and the left anterior fascicle. AV block here is infranodal: wide escape, unreliable, and a marker of a large infarct, unlike the nodal block of an inferior MI.',
      qualifiers: ['proximal LAD occlusion', 'large septal infarct'],
      refs: ['right-bundle-branch', 'left-anterior-fascicle', 'right-bundle-branch-block', 'bifascicular-block', 'mobitz-type-ii', 'temporary-pacing'],
    }),
    a('ant-lv-thrombus', LABS, 'complication', 'Clot forms in the motionless apex', 'Blood pools against the part of the wall that no longer moves, and a clot can form there.', {
      advanced: 'Stasis over an akinetic or aneurysmal apex with injured endocardium. An LV aneurysm, septal rupture and free wall rupture are the mechanical complications of the same transmural damage.',
      qualifiers: ['large apical infarct', 'days to weeks after the event'],
      refs: ['apex', 'endocardium', 'heparin', 'warfarin'],
    }),
    a('ant-stroke', NERV, 'complication', 'Embolic stroke', 'A piece of the clot can break off and travel to the brain.', {
      qualifiers: ['only if an LV thrombus forms', 'uncommon'],
    }),
  ],
  [
    e('ant-lad-occlusion', 'ant-ischemia', 'causes', 'cuts off flow to the anterior wall', { timeScale: 'minutes' }),
    e('ant-ischemia', 'ant-ecg', 'causes', 'produces an injury current', { timeScale: 'minutes' }),
    e('ant-ischemia', 'ant-troponin', 'causes', 'kills cells, which leak troponin', { timeScale: 'hours' }),
    e('ant-lad-occlusion', 'ant-reperfusion', 'associated', 'is reversed by reopening the artery'),
    when('ant-ischemia', 'ant-vf', 'makes the muscle electrically unstable', ['first hours', 'not in every patient'], { timeScale: 'minutes' }),
    e('ant-ischemia', 'ant-pump-loss', 'causes', 'stops a large area contracting', { qualifiers: ['extent depends on infarct size'], timeScale: 'minutes' }),
    e('ant-pump-loss', 'ant-sympathetic', 'compensates', 'triggers a stress-hormone response', { qualifiers: ['becomes harmful: raises oxygen demand'], timeScale: 'minutes' }),
    e('ant-sympathetic', 'ant-ischemia', 'contributes', 'raises demand in starved muscle', { qualifiers: ['feedback loop'] }),
    when('ant-pump-loss', 'ant-pulmonary-edema', 'raises pressure behind the left heart', ['large infarct', 'not in every patient'], { timeScale: 'hours' }),
    when('ant-pump-loss', 'ant-shock', 'fails to supply the body', ['large infarct', 'late reperfusion', 'a minority of patients'], { timeScale: 'hours' }),
    when('ant-shock', 'ant-kidney', 'reduces kidney blood flow', ['shock'], { timeScale: 'hours' }),
    when('ant-shock', 'ant-brain', 'reduces brain blood flow', ['shock'], { timeScale: 'hours' }),
    when('ant-ischemia', 'ant-conduction', 'injures the bundle branches', ['septal involvement'], { timeScale: 'hours' }),
    when('ant-pump-loss', 'ant-lv-thrombus', 'leaves blood pooling at the apex', ['akinetic apex'], { timeScale: 'days' }),
    when('ant-lv-thrombus', 'ant-stroke', 'can embolize to the brain', ['if the clot breaks free'], { timeScale: 'weeks' }),
  ],
);

const INFERIOR_STEMI = graph(
  'inferior-stemi', ['src.acs-2025', 'src.udmi-2018', 'src.brady-2018'], ['inf-rca-occlusion'],
  'An inferior STEMI is a blockage, usually of the right coronary artery, that injures the bottom wall of the left ventricle. The left ventricle usually loses only a modest amount of pumping strength, so this heart attack behaves differently from an anterior one. The same artery commonly feeds the AV node and, when blocked near its origin, the right ventricle. Nerve reflexes from the injured wall and a poorly supplied AV node slow the heart and can cause heart block, nausea and low blood pressure. If the right ventricle is involved it cannot push enough blood through the lungs to fill the left side, so blood pressure falls while the lungs stay clear, and the pressure becomes very dependent on the blood returning to the heart. Shock and valve rupture are possible but happen in a minority.',
  [
    o('inf-rca-occlusion', CV, 'trigger', 'Clot blocks the right coronary artery', 'A clot blocks the right coronary artery, or less often the circumflex, which supplies the underside of the heart.', {
      advanced: 'Which artery supplies the posterior descending branch (dominance) decides the territory. A proximal RCA occlusion also cuts off the acute marginal branches to the right ventricle.',
      refs: ['rca-proximal', 'rca-mid', 'rca-distal', 'pda', 'lcx-distal', 'coronary-angiography', 'pci-stent'],
    }),
    o('inf-ischemia', CV, 'mechanism', 'Bottom wall of the left ventricle is injured', 'The inferior wall stops contracting. The overall pumping strength of the left ventricle usually falls only modestly.', {
      advanced: 'Posterior wall involvement (inferoposterior MI) enlarges the infarct. Epigastric pain is common and is easily mistaken for indigestion.',
      refs: ['left-ventricle', 'myocardium', 'posterolateral-branch'],
    }),
    o('inf-ecg', CV, 'finding', 'ST elevation in II, III and aVF', 'The leads that look at the bottom of the heart show ST elevation. A right-sided lead (V4R) is added to look for right ventricular involvement.', {
      refs: ['tool.ecg-12-lead', 'tool.electrode-lab'],
    }),
    a('inf-troponin', LABS, 'finding', 'Troponin rises over hours', 'Dying muscle leaks troponin. The first value can be normal, so the ECG starts treatment.', {
      refs: ['lab.troponin'], sources: ['src.udmi-2018'],
    }),
    o('inf-vagal', NERV, 'mechanism', 'Vagal reflex from the inferior wall', 'Nerve endings in the injured wall trigger a reflex through the vagus nerve that slows the heart and widens blood vessels.', {
      advanced: 'The Bezold–Jarisch reflex: inferior wall receptors with vagal afferents produce bradycardia, vasodilation and hypotension, most marked early.',
      qualifiers: ['common early', 'not in every patient'],
      refs: ['atropine'],
    }),
    a('inf-nausea', GI, 'finding', 'Nausea, vomiting and sweating', 'The same vagal stimulation upsets the stomach, which is one reason an inferior heart attack is mistaken for indigestion.', {
      refs: ['ondansetron'],
    }),
    o('inf-av-node', CV, 'mechanism', 'AV node loses its blood supply', 'The artery to the AV node usually arises from the right coronary artery, so the node is short of oxygen as well.', {
      refs: ['av-nodal-artery', 'av-node', 'sa-nodal-artery'],
    }),
    o('inf-brady-block', CV, 'complication', 'Slow heart rate and AV block', 'The heart may slow, or beats may fail to pass from the atria to the ventricles. This block usually sits in the AV node, has a narrow escape rhythm and resolves within days of reperfusion.', {
      advanced: 'Sinus bradycardia, first-degree block, Wenckebach, complete heart block or a junctional rhythm. Because the block is supra-Hisian it tends to respond to atropine and rarely needs a permanent pacemaker, unlike the infranodal block of an anterior MI.',
      qualifiers: ['common but not universal', 'usually temporary'],
      refs: ['sinus-bradycardia', 'first-degree-av-block', 'mobitz-type-i', 'third-degree-av-block', 'junctional-rhythm', 'atropine', 'temporary-pacing'],
      sources: ['src.brady-2018'],
    }),
    o('inf-rv-infarct', CV, 'mechanism', 'Right ventricle is infarcted too', 'When the artery is blocked near its origin, the right ventricle loses its supply and pumps weakly.', {
      advanced: 'Recognized by ST elevation in V4R. The triad is hypotension, clear lung fields and a raised jugular venous pressure; Kussmaul sign may be present.',
      qualifiers: ['proximal RCA occlusion only', 'not every inferior MI'],
      refs: ['right-ventricle', 'am-branch', 'rca-proximal', 'tool.electrode-lab'],
    }),
    o('inf-low-preload', CV, 'mechanism', 'Left heart under-filled: low pressure, clear lungs', 'A weak right ventricle sends too little blood through the lungs, so the left ventricle has little to pump. Blood pressure falls, neck veins fill, but the lungs stay clear.', {
      refs: ['tool.wiggers', 'left-ventricle', 'anat.pulmonary-circulation'],
    }),
    o('inf-preload-dependent', CV, 'mechanism', 'Blood pressure depends on venous return', 'The failing right ventricle needs a full tank to push any blood forward. Anything that lowers the return of blood to the heart can drop the pressure sharply.', {
      advanced: 'Nitrates, diuretics and other venodilators reduce RV preload; loss of AV synchrony (heart block) removes the atrial contribution the stiff RV relies on. Hence the right-sided lead before nitroglycerin.',
      qualifiers: ['right ventricular infarction'],
      refs: ['nitroglycerin', 'furosemide', 'morphine', 'dobutamine'],
    }),
    a('inf-syncope', NERV, 'finding', 'Lightheadedness or fainting', 'A slow rate or a low pressure reduces blood flow to the brain.', {
      qualifiers: ['with marked bradycardia or hypotension'],
    }),
    a('inf-shock', CV, 'complication', 'Low-output state and shock', 'If the right ventricle fails badly, or block and low pressure persist, the organs are no longer supplied.', {
      qualifiers: ['RV infarction with refractory hypotension', 'a minority of patients'],
      refs: ['cardiogenic-shock', 'dobutamine', 'lab.lactate', 'lab.creatinine'],
    }),
    a('inf-papillary', CV, 'complication', 'Papillary muscle rupture: sudden severe MR', 'The posteromedial papillary muscle has a single blood supply from this territory. If it tears, the mitral valve suddenly leaks torrentially.', {
      qualifiers: ['rare', 'typically days after the infarct'],
      refs: ['posteromedial-papillary-muscle', 'chordae-tendineae', 'mitral-valve', 'mitral-regurgitation', 'valve-surgery'],
    }),
    a('inf-flash-edema', RESP, 'complication', 'Flash pulmonary edema', 'Blood forced backward into the left atrium floods the lungs within minutes.', {
      qualifiers: ['only with acute severe mitral regurgitation'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'find.hypoxemia', 'cpap-niv'],
    }),
  ],
  [
    e('inf-rca-occlusion', 'inf-ischemia', 'causes', 'cuts off flow to the inferior wall', { timeScale: 'minutes' }),
    e('inf-ischemia', 'inf-ecg', 'causes', 'produces an injury current', { timeScale: 'minutes' }),
    e('inf-ischemia', 'inf-troponin', 'causes', 'kills cells, which leak troponin', { timeScale: 'hours' }),
    e('inf-ischemia', 'inf-vagal', 'conditional', 'activates vagal reflex receptors', { qualifiers: ['not in every patient', 'most marked early'], timeScale: 'minutes' }),
    e('inf-vagal', 'inf-nausea', 'causes', 'stimulates the gut through the vagus'),
    e('inf-rca-occlusion', 'inf-av-node', 'conditional', 'cuts off the AV nodal artery', { qualifiers: ['when the AV nodal artery arises beyond the blockage'], timeScale: 'minutes' }),
    e('inf-vagal', 'inf-brady-block', 'contributes', 'slows the sinus and AV nodes'),
    when('inf-av-node', 'inf-brady-block', 'slows or blocks AV conduction', ['not in every patient', 'usually temporary'], { timeScale: 'hours' }),
    when('inf-rca-occlusion', 'inf-rv-infarct', 'cuts off the right ventricular branches', ['proximal RCA occlusion'], { timeScale: 'minutes' }),
    e('inf-rv-infarct', 'inf-low-preload', 'causes', 'sends too little blood to the left heart'),
    e('inf-low-preload', 'inf-preload-dependent', 'causes', 'makes pressure hinge on venous return'),
    e('inf-brady-block', 'inf-low-preload', 'contributes', 'removes the atrial kick the RV needs', { qualifiers: ['with AV block and RV infarction'] }),
    when('inf-brady-block', 'inf-syncope', 'lowers blood flow to the brain', ['marked bradycardia or hypotension']),
    when('inf-low-preload', 'inf-shock', 'starves the organs of flow', ['refractory hypotension', 'a minority of patients'], { timeScale: 'hours' }),
    when('inf-ischemia', 'inf-papillary', 'can tear the papillary muscle', ['rare'], { timeScale: 'days' }),
    e('inf-papillary', 'inf-flash-edema', 'causes', 'floods the left atrium and lungs', { timeScale: 'minutes' }),
  ],
);

const LATERAL_STEMI = graph(
  'lateral-stemi', ['src.acs-2025', 'src.udmi-2018'], ['lat-occlusion'],
  'A lateral STEMI is a blockage of the circumflex artery, one of its marginal branches or the first diagonal branch, injuring the side wall of the left ventricle. That wall lies far from the chest electrodes, so the ECG changes can be small, and a blockage that reaches the back wall may show only ST depression in V1 to V3. The real hazard is therefore a missed diagnosis: the artery stays shut longer and more muscle dies. The side wall also anchors a papillary muscle of the mitral valve, so in some patients the valve leaks, pressure rises in the left atrium and the lungs become congested. As with any infarct, dangerous rhythms can occur; pump failure and wall rupture are uncommon and depend on the size of the infarct.',
  [
    o('lat-occlusion', CV, 'trigger', 'Clot blocks the circumflex or a side branch', 'A clot blocks the circumflex artery, an obtuse marginal branch or the first diagonal of the LAD.', {
      refs: ['lcx-proximal', 'lcx-distal', 'om1', 'om2', 'd1', 'ramus-intermedius', 'coronary-angiography', 'pci-stent'],
    }),
    o('lat-ischemia', CV, 'mechanism', 'Side wall of the left ventricle is injured', 'The lateral wall loses its blood supply and stops contracting.', {
      advanced: 'Transmural lateral ischemia. The territory is usually smaller than a proximal LAD occlusion, but a dominant circumflex also supplies the inferior and posterior walls.',
      refs: ['left-ventricle', 'myocardium'],
    }),
    o('lat-subtle-ecg', CV, 'finding', 'Small ST changes in I, aVL, V5 and V6', 'The side wall is far from the chest electrodes, so the ST elevation may be slight or missing even with a fully blocked artery.', {
      advanced: 'The high lateral leads I and aVL have low voltages. The circumflex territory is the one most often electrically silent on a standard 12-lead.',
      refs: ['tool.ecg-12-lead', 'tool.electrode-lab'],
    }),
    a('lat-posterior', CV, 'finding', 'Back-wall spread: ST depression in V1–V3', 'If the back wall is involved, the front leads see it upside down, as ST depression. Leads placed on the back (V7–V9) show the elevation.', {
      qualifiers: ['posterior extension'],
      refs: ['tool.electrode-lab', 'posterolateral-branch'],
    }),
    o('lat-missed', CV, 'complication', 'Delayed diagnosis, larger infarct', 'When the ECG looks nearly normal, the heart attack can be missed. The artery stays shut longer and more muscle is lost.', {
      qualifiers: ['when ECG changes are subtle', 'avoidable with repeat and extra leads'],
      refs: ['tool.ecg-12-lead', 'nstemi'],
    }),
    a('lat-troponin', LABS, 'finding', 'Troponin rises over hours', 'Dying muscle leaks troponin. With a quiet ECG the troponin may be the clue, but waiting for it costs time when pain is ongoing.', {
      refs: ['lab.troponin'], sources: ['src.udmi-2018'],
    }),
    o('lat-vf', CV, 'complication', 'Ventricular fibrillation', 'Ischemic muscle is electrically unstable whatever wall is involved, most of all in the first hours.', {
      qualifiers: ['highest risk early', 'not in every patient'],
      refs: ['ventricular-fibrillation', 'defibrillation', 'tool.defibrillator'],
    }),
    o('lat-mr', CV, 'complication', 'Mitral valve leaks (ischemic MR)', 'The side wall anchors a papillary muscle. When that wall stops moving properly, the mitral leaflets no longer close tightly and blood leaks back into the left atrium.', {
      advanced: 'Lateral and inferolateral wall dysfunction tethers the leaflets. The anterolateral papillary muscle usually has a dual supply (diagonal and marginal branches), so outright rupture is less common than of the posteromedial muscle.',
      qualifiers: ['some patients', 'depends on infarct size and location'],
      refs: ['anterolateral-papillary-muscle', 'mitral-valve', 'chordae-tendineae', 'mitral-regurgitation'],
    }),
    o('lat-congestion', RESP, 'complication', 'Lung congestion and breathlessness', 'Backward flow raises pressure in the left atrium and the lung veins, so fluid collects in the lungs.', {
      qualifiers: ['with significant MR or a large infarct', 'not in every patient'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'find.crackles', 'pulmonary-veins'],
    }),
    a('lat-af', CV, 'complication', 'Atrial fibrillation', 'A stretched or ischemic left atrium can start fibrillating, which removes the atrial kick and speeds the ventricles.', {
      qualifiers: ['some patients'],
      refs: ['atrial-fibrillation', 'left-atrium'],
    }),
    a('lat-shock', CV, 'complication', 'Pump failure and shock', 'A large infarct, or a badly leaking valve, can leave too little forward flow for the organs.', {
      qualifiers: ['large infarct or severe MR', 'uncommon'],
      refs: ['cardiogenic-shock', 'lab.lactate', 'lab.creatinine'],
    }),
    a('lat-rupture', CV, 'complication', 'Free wall rupture and tamponade', 'Dead muscle can tear through. Blood fills the sac around the heart and stops it filling.', {
      qualifiers: ['rare', 'days after a full-thickness infarct', 'more likely with late reperfusion'],
      refs: ['cardiac-tamponade', 'fibrous-pericardium', 'pericardiocentesis'],
    }),
  ],
  [
    e('lat-occlusion', 'lat-ischemia', 'causes', 'cuts off flow to the lateral wall', { timeScale: 'minutes' }),
    e('lat-ischemia', 'lat-subtle-ecg', 'causes', 'gives only a faint injury current', { timeScale: 'minutes' }),
    when('lat-ischemia', 'lat-posterior', 'shows as anterior ST depression', ['posterior extension']),
    when('lat-subtle-ecg', 'lat-missed', 'can hide the heart attack', ['subtle or absent ST elevation']),
    e('lat-missed', 'lat-ischemia', 'contributes', 'prolongs ischemia, enlarging the infarct', { qualifiers: ['feedback loop'], timeScale: 'hours' }),
    e('lat-ischemia', 'lat-troponin', 'causes', 'kills cells, which leak troponin', { timeScale: 'hours' }),
    when('lat-ischemia', 'lat-vf', 'makes the muscle electrically unstable', ['first hours', 'not in every patient'], { timeScale: 'minutes' }),
    when('lat-ischemia', 'lat-mr', 'stops the valve closing tightly', ['papillary muscle or adjacent wall involved'], { timeScale: 'hours' }),
    when('lat-mr', 'lat-congestion', 'raises left atrial pressure', ['significant regurgitation'], { timeScale: 'hours' }),
    when('lat-mr', 'lat-af', 'stretches the left atrium', ['some patients'], { timeScale: 'days' }),
    when('lat-mr', 'lat-shock', 'steals forward flow', ['severe MR or large infarct'], { timeScale: 'hours' }),
    when('lat-ischemia', 'lat-rupture', 'can tear through the dead wall', ['rare', 'full-thickness infarct'], { timeScale: 'days' }),
  ],
);

const NSTEMI = graph(
  'nstemi', ['src.acs-2025', 'src.udmi-2018'], ['nste-plaque', 'nste-demand'],
  'In a non-ST-elevation acute coronary syndrome the heart muscle is short of blood but the artery is usually not completely and persistently blocked. Most often a plaque breaks open and platelets build a clot that narrows the artery or showers small fragments downstream; less often the demand for oxygen simply outstrips the supply, as with a very fast rhythm, severe anemia or low oxygen. The inner layer of the heart wall suffers first, giving ST depression or T-wave changes, or sometimes a normal ECG. If cells die, troponin rises and falls, and that is what separates NSTEMI from unstable angina. The clot can grow and close the artery, turning this into a STEMI. Heart failure and shock are less common than in STEMI, and the treatment itself carries risks of bleeding and kidney injury from contrast.',
  [
    o('nste-plaque', CV, 'trigger', 'Plaque breaks open; a clot partly blocks flow', 'A fatty plaque in a coronary artery ruptures or erodes. A clot forms on it and narrows the artery without sealing it completely.', {
      advanced: 'Type 1 MI: plaque rupture or erosion with partially occlusive thrombus or distal microembolization. A proportion of patients do have an occluded culprit artery despite no ST elevation, often the circumflex.',
      refs: ['lad-proximal', 'lcx-proximal', 'rca-proximal', 'lmca', 'atorvastatin'],
    }),
    a('nste-platelets', LABS, 'mechanism', 'Platelets and clotting build the thrombus', 'Platelets stick to the torn plaque, clump together and switch on the clotting system. Fragments can wash downstream and plug small vessels.', {
      refs: ['lab.platelet-count', 'aspirin', 'ticagrelor', 'clopidogrel', 'heparin', 'enoxaparin'],
    }),
    o('nste-demand', CV, 'trigger', 'Or: demand outstrips supply (type 2 MI)', 'With no new clot, the heart can still run short of oxygen when it is driven hard or its supply falls: a very fast rhythm, severe anemia, low oxygen, low blood pressure or sepsis.', {
      advanced: 'Type 2 MI is a supply-demand imbalance without an acute plaque event; treatment is aimed at the cause. Vasospasm and microvascular dysfunction contribute in some patients (including MINOCA).',
      qualifiers: ['a different mechanism with the same ECG and troponin picture'],
      refs: ['lab.hemoglobin', 'find.hypoxemia', 'atrial-fibrillation', 'sinus-tachycardia'],
      sources: ['src.udmi-2018'],
    }),
    o('nste-subendo', CV, 'mechanism', 'Inner layer of the heart wall is starved', 'The innermost muscle is the last to be supplied and the first to suffer. The injury does not go through the full thickness of the wall.', {
      refs: ['endocardium', 'myocardium', 'left-ventricle'],
    }),
    o('nste-ecg', CV, 'finding', 'ST depression, T inversion or a normal ECG', 'The ECG may show ST depression or T-wave inversion that comes and goes with pain. It can also be normal, which does not rule the diagnosis out.', {
      refs: ['tool.ecg-12-lead', 'wellens-pattern'],
    }),
    o('nste-troponin', LABS, 'finding', 'Troponin rise and fall: NSTEMI, not angina', 'If muscle cells die, troponin rises and then falls on repeat tests. No rise with the same symptoms is unstable angina.', {
      advanced: 'A rise and/or fall with at least one value above the 99th percentile, with evidence of ischemia. Injury without ischemia (myocarditis, sepsis, pulmonary embolism, kidney failure) also raises troponin but is not MI.',
      refs: ['lab.troponin', 'lab.creatinine', 'pulmonary-embolism'],
      sources: ['src.udmi-2018'],
    }),
    o('nste-to-stemi', CV, 'complication', 'The clot can close the artery: STEMI', 'An unstable clot can grow and seal the artery, turning a partial blockage into a full one. Returning pain needs a new 12-lead.', {
      qualifiers: ['some patients', 'more likely with ongoing or recurrent pain'],
      refs: ['anterior-stemi', 'inferior-stemi', 'lateral-stemi', 'tool.ecg-12-lead'],
    }),
    a('nste-arrhythmia', CV, 'complication', 'Ventricular arrhythmias', 'Ischemic muscle can generate VT or VF, though less often than in STEMI.', {
      qualifiers: ['less common than in STEMI'],
      refs: ['monomorphic-vt', 'ventricular-fibrillation', 'defibrillation'],
    }),
    a('nste-hf', RESP, 'complication', 'Heart failure with lung congestion', 'Widespread ischemia can weaken the pump enough for fluid to back up into the lungs.', {
      qualifiers: ['extensive ischemia or prior heart damage', 'less common than in STEMI'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'cardiogenic-shock', 'lab.bnp'],
    }),
    o('nste-antithrombotic', LABS, 'intervention', 'Antithrombotic drugs stop the clot growing', 'Antiplatelet drugs and anticoagulants keep the clot from growing while the body dissolves it. They do not open a blocked artery by themselves.', {
      refs: ['aspirin', 'ticagrelor', 'clopidogrel', 'prasugrel', 'heparin', 'enoxaparin', 'bivalirudin'],
    }),
    a('nste-bleeding', LABS, 'complication', 'Bleeding from antithrombotic therapy', 'The same drugs that protect the artery make bleeding more likely, including at the catheter access site.', {
      qualifiers: ['treatment-related', 'risk varies with age, kidney function and drug combination'],
      refs: ['lab.hemoglobin', 'lab.platelet-count', 'panel.cbc', 'protamine'],
    }),
    o('nste-angiography', CV, 'intervention', 'Angiography finds and treats the culprit', 'The timing of angiography is set by risk. It shows which artery is responsible and whether it needs a stent or bypass surgery.', {
      refs: ['coronary-angiography', 'pci-stent', 'cabg', 'ffr-ifr', 'ivus-oct'],
    }),
    a('nste-contrast-aki', RENAL, 'complication', 'Contrast-associated kidney injury', 'The dye used for angiography can be followed by a temporary fall in kidney function, mainly in people whose kidneys were already weak.', {
      qualifiers: ['treatment-related', 'mainly with pre-existing kidney disease'],
      refs: ['lab.creatinine', 'lab.egfr'],
      sources: ['src.kdigo-aki-2012'],
    }),
  ],
  [
    e('nste-plaque', 'nste-subendo', 'causes', 'limits flow to the inner wall', { timeScale: 'minutes' }),
    e('nste-plaque', 'nste-platelets', 'causes', 'activates platelets and clotting', { timeScale: 'minutes' }),
    e('nste-platelets', 'nste-subendo', 'contributes', 'plugs small vessels downstream'),
    e('nste-demand', 'nste-subendo', 'causes', 'leaves the inner wall short of oxygen', { qualifiers: ['type 2 MI'] }),
    e('nste-subendo', 'nste-ecg', 'causes', 'shifts the ST segment and T wave', { qualifiers: ['the ECG can be normal'], timeScale: 'minutes' }),
    when('nste-subendo', 'nste-troponin', 'kills cells, which leak troponin', ['NSTEMI; no rise in unstable angina'], { timeScale: 'hours' }),
    when('nste-plaque', 'nste-to-stemi', 'can progress to full occlusion', ['if the clot grows'], { timeScale: 'hours' }),
    when('nste-subendo', 'nste-arrhythmia', 'makes the muscle electrically unstable', ['less common than in STEMI']),
    when('nste-subendo', 'nste-hf', 'weakens the pump', ['extensive ischemia', 'prior heart damage'], { timeScale: 'hours' }),
    e('nste-plaque', 'nste-antithrombotic', 'associated', 'is held in check by'),
    when('nste-antithrombotic', 'nste-bleeding', 'makes bleeding more likely', ['treatment-related', 'not in every patient'], { timeScale: 'days' }),
    e('nste-plaque', 'nste-angiography', 'associated', 'is located and treated by'),
    when('nste-angiography', 'nste-contrast-aki', 'can be followed by kidney injury', ['mainly with pre-existing kidney disease'], { timeScale: 'days', sources: ['src.kdigo-aki-2012'] }),
  ],
);

const WELLENS = graph(
  'wellens-pattern', ['src.acs-2025', 'src.udmi-2018'], ['wel-lad-lesion'],
  'Wellens syndrome is a warning sign rather than a finished event. A severe, unstable narrowing high in the left anterior descending artery closed briefly, causing chest pain, and then opened again by itself. Once the pain has gone, the muscle that was short of blood leaves a mark on the ECG: biphasic or deeply inverted T waves in V2 and V3, with a normal or only slightly raised troponin. The patient looks well, but the narrowing is still there. If it closes again, the result is a large anterior heart attack with all its risks, and a stress test can provoke exactly that, which is why these patients go to angiography instead.',
  [
    o('wel-lad-lesion', CV, 'trigger', 'Critical, unstable narrowing of the proximal LAD', 'A severe narrowing with clot on it sits near the start of the left anterior descending artery, the vessel that feeds the front of the heart.', {
      refs: ['lad-proximal', 'lad-mid', 'septal-perforators', 'd1'],
    }),
    o('wel-transient', CV, 'mechanism', 'The artery closes briefly: chest pain', 'The artery shuts for a short time. The front wall runs short of oxygen and the patient has angina.', {
      refs: ['left-ventricle', 'interventricular-septum', 'apex', 'nitroglycerin'],
    }),
    o('wel-reperfusion', CV, 'mechanism', 'It reopens by itself: the pain goes', 'The clot partly dissolves or the spasm relaxes, blood flows again and the pain settles before the muscle dies.', {
      qualifiers: ['the lesion is still there'],
    }),
    o('wel-t-waves', CV, 'finding', 'Biphasic or deep T waves in V2–V3, pain-free', 'After the pain has gone, the recovering muscle shows biphasic or deep, symmetrical inverted T waves in V2 and V3. R waves are preserved and there is little or no ST elevation.', {
      advanced: 'A reperfusion pattern, analogous to the T-wave inversion that follows a reperfused STEMI. Pattern A is biphasic, pattern B deeply inverted. The ECG recorded during pain may look different.',
      refs: ['tool.ecg-12-lead', 'tool.electrode-lab'],
    }),
    a('wel-troponin', LABS, 'finding', 'Troponin normal or only slightly raised', 'Little or no muscle has died yet, so the blood test is often reassuring. It does not make the artery safe.', {
      refs: ['lab.troponin'],
    }),
    o('wel-false-reassurance', CV, 'complication', 'A well-looking patient is sent home', 'No pain, a mild ECG change and a normal troponin can be mistaken for low risk, so the warning is missed.', {
      qualifiers: ['when the pattern is not recognized'],
      refs: ['nstemi'],
    }),
    a('wel-stress-test', CV, 'complication', 'A stress test can provoke the infarct', 'Exercise raises the heart\'s demand across a narrowing that cannot deliver more, and can trigger the occlusion.', {
      qualifiers: ['why stress testing is avoided'],
    }),
    o('wel-reocclusion', CV, 'complication', 'Re-closure: a large anterior STEMI', 'If the artery closes again and stays shut, the whole front wall infarcts. As it closes, the T waves can briefly look normal before the ST segments rise.', {
      advanced: 'Recurrent occlusion pseudonormalizes the T waves and then produces anterior ST elevation: a "normal" ECG with returning pain is not reassuring.',
      qualifiers: ['without treatment', 'timing unpredictable'],
      refs: ['anterior-stemi', 'tool.ecg-12-lead'],
    }),
    a('wel-shock-vf', CV, 'complication', 'Pump failure, VF and sudden death', 'A proximal LAD infarct puts a large part of the left ventricle at risk, with the dangers of any large anterior heart attack.', {
      qualifiers: ['only if the artery re-closes', 'large infarct'],
      refs: ['cardiogenic-shock', 'ventricular-fibrillation', 'defibrillation'],
    }),
    o('wel-angiography', CV, 'intervention', 'Urgent angiography fixes the narrowing first', 'Looking at the artery directly, and treating the narrowing, removes the cause before the heart attack happens.', {
      refs: ['coronary-angiography', 'pci-stent', 'ivus-oct', 'cabg', 'aspirin', 'heparin'],
    }),
  ],
  [
    e('wel-lad-lesion', 'wel-transient', 'causes', 'briefly cuts off anterior blood flow', { timeScale: 'minutes' }),
    e('wel-transient', 'wel-reperfusion', 'associated', 'is followed by spontaneous reopening', { timeScale: 'minutes' }),
    e('wel-reperfusion', 'wel-t-waves', 'causes', 'leaves reperfusion T-wave changes', { timeScale: 'hours' }),
    e('wel-transient', 'wel-troponin', 'causes', 'ends before much muscle dies', { timeScale: 'hours' }),
    when('wel-t-waves', 'wel-false-reassurance', 'can be read as low risk', ['pattern not recognized']),
    when('wel-false-reassurance', 'wel-stress-test', 'may lead to a stress test', ['if treated as low-risk chest pain']),
    when('wel-stress-test', 'wel-reocclusion', 'can precipitate occlusion', ['critical stenosis under load']),
    when('wel-lad-lesion', 'wel-reocclusion', 'can close again and stay closed', ['untreated lesion'], { timeScale: 'days' }),
    when('wel-reocclusion', 'wel-shock-vf', 'threatens a large part of the pump', ['large infarct', 'not in every patient'], { timeScale: 'hours' }),
    e('wel-lad-lesion', 'wel-angiography', 'associated', 'is found and treated by'),
  ],
);

const SCAD = graph(
  'scad', ['src.scad-2018', 'src.acs-2025'], ['scad-wall-bleed', 'scad-predisposition'],
  'In spontaneous coronary artery dissection the wall of a coronary artery tears or bleeds into itself, with no atherosclerosis behind it. The blood trapped in the wall bulges inward and squeezes the channel shut from outside, so the heart muscle beyond it is starved exactly as in any heart attack: chest pain, ECG changes and a troponin rise. It typically affects women under sixty with few risk factors, and is linked to pregnancy and childbirth, to arteries made fragile by fibromuscular dysplasia, and to surges of stress hormones. Because there is little or no clot inside the artery, clot-dissolving drugs do not help and can make the bleeding in the wall worse. Most arteries heal by themselves over weeks to months, but the tear can extend in the first days and can recur years later.',
  [
    o('scad-predisposition', ENDO, 'trigger', 'Pregnancy hormones or a surge of stress hormones', 'Hormonal changes around pregnancy and childbirth, and a burst of adrenaline from extreme emotional or physical stress, are thought to weaken or strain the artery wall.', {
      advanced: 'Sex hormones, pregnancy, arteriopathies such as fibromuscular dysplasia and catecholamine surges are the recognized associations; a cause is not proven in an individual patient.',
      qualifiers: ['associations, not proven causes', 'many patients have fibromuscular dysplasia'],
      refs: ['lab.hcg', 'takotsubo'],
    }),
    o('scad-wall-bleed', CV, 'trigger', 'Blood collects inside the coronary artery wall', 'Either the inner lining tears and blood tracks into the wall, or a tiny vessel within the wall bleeds. No plaque is involved.', {
      advanced: 'Intimal tear or primary intramural hemorrhage from the vasa vasorum; most cases show no visible tear. The mid and distal LAD is the segment most often affected.',
      refs: ['lad-mid', 'lad-distal', 'd1', 'om1', 'rca-distal', 'ivus-oct'],
    }),
    o('scad-compression', CV, 'mechanism', 'The hematoma squeezes the channel shut', 'The pocket of blood bulges into the artery and narrows or closes the true channel from outside. There is little or no clot inside it.', {
      refs: ['coronary-angiography', 'ivus-oct'],
    }),
    o('scad-ischemia', CV, 'mechanism', 'Heart muscle beyond it is starved', 'The muscle downstream loses its blood supply, causing the chest pain and ECG changes of a heart attack, with or without ST elevation.', {
      refs: ['myocardium', 'left-ventricle', 'tool.ecg-12-lead', 'nstemi', 'anterior-stemi'],
    }),
    o('scad-troponin', LABS, 'finding', 'Troponin rises', 'Injured heart cells leak troponin, as in any heart attack. The blood test cannot tell SCAD from a plaque rupture; the angiogram does.', {
      refs: ['lab.troponin', 'coronary-angiography'], sources: ['src.udmi-2018'],
    }),
    o('scad-no-lysis', LABS, 'intervention', 'No clot to dissolve: lytics can worsen it', 'Clot-busting drugs act on clot inside an artery. Here the problem is blood in the wall, and thinning the blood can let that pocket grow.', {
      advanced: 'Fibrinolysis is avoided, and anticoagulation is generally stopped once SCAD is seen on the angiogram. Stenting is reserved for a closing artery or high-risk anatomy, because wires and stents can extend the dissection.',
      refs: ['tenecteplase', 'alteplase', 'heparin', 'pci-stent', 'cabg'],
    }),
    o('scad-healing', CV, 'compensation', 'Most arteries heal on their own', 'Over weeks to months the blood in the wall is reabsorbed and the channel opens again. This is why most patients are treated without a stent.', {
      qualifiers: ['most patients', 'weeks to months'],
      refs: ['metoprolol', 'aspirin'],
    }),
    o('scad-extension', CV, 'complication', 'The dissection extends in the first days', 'The pocket of blood can track further along the artery in the first week, causing new pain and a new infarct.', {
      qualifiers: ['first week', 'a minority of patients'],
      refs: ['tool.ecg-12-lead', 'pci-stent'],
    }),
    a('scad-vf', CV, 'complication', 'VF in the acute phase', 'As in any heart attack, ischemic muscle can fibrillate. Cardiac arrest is the first presentation in some patients.', {
      qualifiers: ['some patients'],
      refs: ['ventricular-fibrillation', 'defibrillation', 'tool.defibrillator'],
    }),
    a('scad-hf', CV, 'complication', 'Heart failure after a large infarct', 'If a large area of muscle is lost, for example with a left main or multivessel dissection, the pump is weakened.', {
      qualifiers: ['large infarct only', 'uncommon'],
      refs: ['hfref', 'cardiogenic-shock', 'lmca', 'lisinopril'],
    }),
    a('scad-iatrogenic', CV, 'complication', 'Catheters can tear these fragile arteries', 'Angiography and stenting carry a higher than usual risk of causing or extending a dissection in these arteries.', {
      qualifiers: ['procedure-related'],
      refs: ['coronary-angiography', 'pci-stent'],
    }),
    a('scad-recurrence', CV, 'complication', 'Recurrence in another artery, years later', 'A new dissection can occur in a different segment or artery over the following years.', {
      qualifiers: ['some patients'],
      refs: ['metoprolol'],
    }),
  ],
  [
    e('scad-predisposition', 'scad-wall-bleed', 'associated', 'are thought to weaken the wall'),
    e('scad-wall-bleed', 'scad-compression', 'causes', 'forms a hematoma that bulges inward', { timeScale: 'minutes' }),
    e('scad-compression', 'scad-ischemia', 'causes', 'narrows or closes the true lumen', { timeScale: 'minutes' }),
    e('scad-ischemia', 'scad-troponin', 'causes', 'injures cells, which leak troponin', { timeScale: 'hours' }),
    e('scad-compression', 'scad-no-lysis', 'associated', 'is not relieved by clot-dissolving drugs'),
    e('scad-compression', 'scad-healing', 'compensates', 'is reabsorbed as the wall heals', { qualifiers: ['most patients'], timeScale: 'weeks' }),
    when('scad-wall-bleed', 'scad-extension', 'can track further along the artery', ['first week', 'a minority of patients'], { timeScale: 'days' }),
    e('scad-extension', 'scad-ischemia', 'contributes', 'causes new infarction', { timeScale: 'days' }),
    when('scad-ischemia', 'scad-vf', 'makes the muscle electrically unstable', ['acute phase', 'some patients'], { timeScale: 'minutes' }),
    when('scad-ischemia', 'scad-hf', 'weakens the pump', ['large infarct'], { timeScale: 'days' }),
    when('scad-wall-bleed', 'scad-iatrogenic', 'leaves a wall that catheters can tear', ['during angiography or stenting']),
    when('scad-wall-bleed', 'scad-recurrence', 'can happen again elsewhere', ['some patients'], { timeScale: 'chronic' }),
  ],
);

// ─── Cardiomyopathies and HFrEF ──────────────────────────────────────────────

const DCM = graph(
  'dilated-cardiomyopathy', ['src.hf-2022', 'src.va-scd-2017'], ['dcm-myocyte-disease'],
  'Dilated cardiomyopathy is a disease of the heart muscle itself: the cells weaken or are lost, without enough coronary disease, high blood pressure or valve disease to explain it. The left ventricle ejects less with each beat and stretches to compensate, which helps at first but raises the stress in its wall and drives further enlargement. Hormone systems that hold the blood pressure up also retain salt and water and scar the muscle. The enlarged ventricle pulls the mitral valve open so that it leaks, fluid backs up into the lungs and later into the liver, belly and legs, and the kidneys may suffer. Scar in the muscle can cause ventricular tachycardia and sudden death, a stretched and sluggish chamber can form clots that travel to the brain, and a left bundle branch block can make the contraction even less efficient.',
  [
    o('dcm-myocyte-disease', CV, 'mechanism', 'Heart muscle cells weaken or are lost', 'The muscle itself is diseased, from a gene fault, past infection or inflammation, alcohol, some drugs, pregnancy or a long-running fast rhythm. Often no cause is found.', {
      advanced: 'Diagnosed when LV dilation and systolic dysfunction are not explained by coronary disease or abnormal loading (hypertension, valve disease).',
      refs: ['myocardium', 'left-ventricle', 'right-ventricle', 'endomyocardial-biopsy', 'coronary-angiography'],
    }),
    o('dcm-low-ef', CV, 'mechanism', 'Weaker squeeze: less blood out per beat', 'Contractility falls, so the stroke volume and the ejection fraction go down.', {
      refs: ['tool.wiggers', 'hfref'],
    }),
    o('dcm-dilation', CV, 'compensation', 'The ventricle stretches and enlarges', 'A fuller, more stretched ventricle ejects more per beat, which holds the output up at first. Over time it becomes large, thin-walled and rounder.', {
      advanced: 'Frank–Starling compensation leading to progressive dilation and eccentric remodeling.',
      qualifiers: ['helpful at first; becomes harmful as dilation progresses'],
      refs: ['left-ventricle', 'apex'],
    }),
    a('dcm-wall-stress', CV, 'mechanism', 'Wall stress and oxygen demand rise', 'A bigger, thinner-walled chamber has to generate more tension to make the same pressure, so the tired muscle needs more oxygen.', {
      advanced: 'Law of Laplace: wall stress rises with radius and falls with wall thickness. The extra stress drives further myocyte loss and dilation.',
    }),
    o('dcm-neurohormonal', ENDO, 'compensation', 'RAAS and sympathetic systems switch on', 'The body reads the low output as blood loss: it tightens vessels, speeds the heart and tells the kidneys to keep salt and water.', {
      advanced: 'RAAS and sympathetic activation support blood pressure early but drive sodium retention, fibrosis and further remodeling. Blocking them is the basis of treatment.',
      qualifiers: ['supports pressure early; harmful when sustained'],
      refs: ['lisinopril', 'sacubitril-valsartan', 'spironolactone', 'metoprolol', 'empagliflozin'],
    }),
    o('dcm-lung-congestion', RESP, 'finding', 'Lung congestion: breathless on effort, lying flat', 'Retained fluid and a ventricle that cannot empty raise the pressure in the lung veins, so the lungs become wet.', {
      refs: ['find.dyspnea', 'find.crackles', 'cond.pulmonary-edema', 'cond.pleural-effusion', 'furosemide'],
    }),
    a('dcm-venous-congestion', GI, 'finding', 'Swollen liver, belly and legs', 'When the right side is also overloaded, blood backs up into the veins of the body: raised neck veins, an enlarged tender liver, ascites and leg swelling.', {
      qualifiers: ['right-sided congestion', 'later in the disease'],
      refs: ['right-ventricle', 'ivc', 'lab.bilirubin', 'lab.alp', 'lab.albumin'],
    }),
    a('dcm-functional-mr', CV, 'complication', 'Stretched mitral ring: the valve leaks', 'As the ventricle enlarges, it pulls the mitral leaflets apart so they no longer meet. The leak adds volume load and worsens the dilation.', {
      advanced: 'Secondary (functional) MR from annular dilation and papillary muscle displacement; the tricuspid valve can fail the same way.',
      refs: ['mitral-valve', 'mitral-regurgitation', 'tricuspid-valve', 'mitraclip-teer', 'left-atrium'],
    }),
    o('dcm-fibrosis-vt', CV, 'complication', 'Scar in the muscle: VT and sudden death', 'Lost muscle is replaced by scar. Scar gives electrical circuits a path to loop around, causing ventricular tachycardia or fibrillation.', {
      qualifiers: ['risk rises with a lower ejection fraction and more scar', 'not in every patient'],
      refs: ['monomorphic-vt', 'ventricular-fibrillation', 'icd-implantation', 'catheter-ablation'],
      sources: ['src.va-scd-2017'],
    }),
    a('dcm-lbbb', CV, 'complication', 'Left bundle branch block: out-of-step squeeze', 'Disease of the conduction system delays the left ventricle\'s activation, so its walls contract out of step and waste effort.', {
      qualifiers: ['some patients'],
      refs: ['left-bundle-branch', 'left-bundle-branch-block', 'crt-implantation', 'tool.ecg-12-lead'],
    }),
    a('dcm-thrombus', LABS, 'complication', 'Clots form in sluggish chambers', 'Blood moves slowly in a big, weak ventricle and in a fibrillating atrium, so clots can form.', {
      qualifiers: ['severely reduced function or atrial fibrillation'],
      refs: ['atrial-fibrillation', 'left-atrial-appendage', 'left-atrium', 'apixaban', 'warfarin'],
    }),
    a('dcm-stroke', NERV, 'complication', 'Embolic stroke', 'A clot that breaks free can travel to the brain, or to a limb.', {
      qualifiers: ['only if a clot forms and embolizes'],
    }),
    a('dcm-bnp', LABS, 'finding', 'BNP rises with wall stretch', 'Stretched heart muscle releases natriuretic peptides. The level tracks how stressed the ventricle is.', {
      refs: ['lab.bnp'],
    }),
    a('dcm-cardiorenal', RENAL, 'complication', 'Kidneys struggle: cardiorenal syndrome', 'Low forward flow and high venous pressure both reduce kidney filtration. The drugs that help the heart can raise potassium.', {
      qualifiers: ['advanced disease', 'during treatment changes'],
      refs: ['lab.creatinine', 'lab.egfr', 'lab.potassium', 'hyperkalemia', 'spironolactone'],
    }),
  ],
  [
    e('dcm-myocyte-disease', 'dcm-low-ef', 'causes', 'reduces contractility'),
    e('dcm-low-ef', 'dcm-dilation', 'compensates', 'stretches the ventricle to keep output', { qualifiers: ['becomes harmful as dilation progresses'], timeScale: 'chronic' }),
    e('dcm-dilation', 'dcm-wall-stress', 'causes', 'raises wall tension (Laplace)'),
    e('dcm-wall-stress', 'dcm-myocyte-disease', 'contributes', 'drives further muscle loss', { qualifiers: ['feedback loop'], timeScale: 'chronic' }),
    e('dcm-low-ef', 'dcm-neurohormonal', 'compensates', 'activates RAAS and sympathetic drive', { qualifiers: ['harmful when sustained'], timeScale: 'days' }),
    e('dcm-neurohormonal', 'dcm-dilation', 'contributes', 'promotes fibrosis and remodeling', { timeScale: 'chronic' }),
    e('dcm-neurohormonal', 'dcm-lung-congestion', 'causes', 'retains salt and water', { timeScale: 'days' }),
    when('dcm-lung-congestion', 'dcm-venous-congestion', 'overloads the right heart in turn', ['later in the disease'], { timeScale: 'weeks' }),
    e('dcm-dilation', 'dcm-functional-mr', 'causes', 'pulls the mitral leaflets apart', { timeScale: 'chronic' }),
    e('dcm-functional-mr', 'dcm-dilation', 'contributes', 'adds volume load', { qualifiers: ['feedback loop'], timeScale: 'chronic' }),
    e('dcm-functional-mr', 'dcm-lung-congestion', 'contributes', 'raises left atrial pressure'),
    when('dcm-myocyte-disease', 'dcm-fibrosis-vt', 'leaves scar that supports reentry', ['not in every patient'], { timeScale: 'chronic' }),
    when('dcm-myocyte-disease', 'dcm-lbbb', 'can involve the conduction system', ['some patients'], { timeScale: 'chronic' }),
    e('dcm-lbbb', 'dcm-low-ef', 'contributes', 'makes contraction dyssynchronous'),
    when('dcm-dilation', 'dcm-thrombus', 'lets blood stagnate', ['severely reduced function', 'atrial fibrillation'], { timeScale: 'weeks' }),
    when('dcm-thrombus', 'dcm-stroke', 'can embolize to the brain', ['if the clot breaks free']),
    e('dcm-wall-stress', 'dcm-bnp', 'causes', 'releases natriuretic peptides'),
    when('dcm-neurohormonal', 'dcm-cardiorenal', 'cuts kidney flow as congestion rises', ['advanced disease'], { timeScale: 'weeks' }),
  ],
);

const HCM = graph(
  'hcm', ['src.hcm-2024', 'src.va-scd-2017'], ['hcm-hypertrophy'],
  'Hypertrophic cardiomyopathy is an inherited disease in which the wall of the left ventricle, most often the septum, grows abnormally thick. The thick muscle pumps strongly but is stiff, so the ventricle fills poorly and pressure backs up into the left atrium and lungs, causing breathlessness. In many patients the thick septum and the mitral valve together narrow the outflow path during each beat; this obstruction changes from moment to moment and gets worse when the ventricle is emptier or squeezing harder, as with dehydration, standing up or exertion. The thick, disorganized and scarred muscle can outgrow its blood supply and can generate ventricular tachycardia or fibrillation, which is why the condition is a recognized cause of sudden death in young people. A stretched left atrium often fibrillates and can throw clots to the brain.',
  [
    o('hcm-hypertrophy', CV, 'mechanism', 'Inherited thickening of the left ventricle', 'A fault in the genes for the heart\'s contractile proteins makes the muscle wall, usually the septum, abnormally thick without any load to explain it.', {
      advanced: 'Sarcomere protein gene variants, usually autosomal dominant, with variable expression within a family. Hypertrophy is typically asymmetric and septal.',
      refs: ['interventricular-septum', 'left-ventricle', 'myocardium', 'tool.ecg-12-lead'],
    }),
    a('hcm-disarray', CV, 'mechanism', 'Disordered muscle fibers and scar', 'Under the microscope the muscle cells are jumbled instead of aligned, with patches of scar between them.', {
      advanced: 'Myocyte disarray and replacement fibrosis slow and fragment conduction, the substrate for reentrant ventricular arrhythmias.',
      refs: ['myocardium'],
    }),
    o('hcm-lvot', CV, 'mechanism', 'Outflow obstruction that comes and goes', 'In each beat the thick septum and the front mitral leaflet move toward each other and narrow the way out of the ventricle.', {
      advanced: 'Drag and Venturi forces pull the anterior mitral leaflet into the outflow tract (systolic anterior motion). The gradient is dynamic: worse with lower preload, lower afterload or more contractility, and with tachycardia.',
      qualifiers: ['many but not all patients', 'worse with dehydration, standing, exertion or vasodilators'],
      refs: ['mitral-valve', 'aortic-valve', 'alcohol-septal-ablation', 'metoprolol', 'verapamil', 'nitroglycerin'],
    }),
    a('hcm-sam-mr', CV, 'complication', 'The mitral valve leaks backward', 'The leaflet pulled into the outflow path can no longer seal the valve, so blood leaks into the left atrium in the second half of the beat.', {
      qualifiers: ['with outflow obstruction'],
      refs: ['mitral-regurgitation', 'mitral-valve', 'left-atrium'],
    }),
    a('hcm-murmur', CV, 'finding', 'Murmur louder on standing or Valsalva', 'A harsh systolic murmur at the left sternal border gets louder when the ventricle is emptier (standing, Valsalva) and softer when it is fuller (squatting, leg raise).', {
      qualifiers: ['with outflow obstruction'],
      refs: ['aortic-stenosis'],
    }),
    o('hcm-diastolic', CV, 'mechanism', 'Stiff ventricle fills poorly', 'Thick, scarred muscle does not relax well, so it takes a higher pressure to fill the ventricle.', {
      advanced: 'Diastolic dysfunction with raised filling pressures and a normal or high ejection fraction. Tachycardia shortens filling time and makes it worse.',
      refs: ['tool.wiggers', 'hfpef', 'left-atrium'],
    }),
    o('hcm-dyspnea', RESP, 'finding', 'Breathlessness on exertion', 'The raised filling pressure is passed back to the lung veins, most of all during exercise.', {
      refs: ['find.dyspnea', 'pulmonary-veins', 'cond.pulmonary-edema'],
    }),
    a('hcm-ischemia', CV, 'mechanism', 'Thick muscle outgrows its blood supply', 'The muscle needs more oxygen than its small vessels can deliver, causing angina even though the main coronary arteries are clear.', {
      advanced: 'Supply-demand ischemia from increased mass, small-vessel disease and high wall and filling pressures, with normal epicardial coronaries.',
      refs: ['septal-perforators', 'lab.troponin'],
    }),
    o('hcm-syncope', NERV, 'finding', 'Fainting during or just after exertion', 'Output can drop suddenly, from obstruction or from an arrhythmia, and the brain briefly loses its supply.', {
      qualifiers: ['some patients', 'a warning sign that needs assessment'],
    }),
    a('hcm-af', CV, 'complication', 'Stretched left atrium: atrial fibrillation', 'High filling pressure and mitral leak enlarge the left atrium, which can start fibrillating. Losing the atrial kick is poorly tolerated by a stiff ventricle.', {
      qualifiers: ['common over the years', 'not in every patient'],
      refs: ['atrial-fibrillation', 'left-atrium', 'left-atrial-appendage', 'apixaban'],
    }),
    a('hcm-stroke', NERV, 'complication', 'Cardioembolic stroke', 'Clot that forms in the fibrillating atrium can travel to the brain.', {
      qualifiers: ['with atrial fibrillation'],
      refs: ['apixaban', 'warfarin'],
    }),
    o('hcm-scd', CV, 'complication', 'VT or VF: sudden cardiac death', 'The disordered, scarred muscle can start ventricular tachycardia or fibrillation, often during or after exertion. It can be the first sign of the disease.', {
      qualifiers: ['a minority of patients', 'risk is assessed individually'],
      refs: ['ventricular-fibrillation', 'monomorphic-vt', 'icd-implantation', 'defibrillation', 'tool.defibrillator'],
    }),
    a('hcm-end-stage', CV, 'complication', 'Late pump weakening (end-stage HCM)', 'In a small minority, years of scarring thin the wall and the pump weakens, so the picture becomes that of systolic heart failure.', {
      qualifiers: ['a small minority', 'late'],
      refs: ['hfref', 'heart-transplant'],
    }),
  ],
  [
    e('hcm-hypertrophy', 'hcm-disarray', 'associated', 'comes with fiber disarray and fibrosis', { timeScale: 'chronic' }),
    when('hcm-hypertrophy', 'hcm-lvot', 'narrows the outflow tract in systole', ['many but not all patients', 'varies with filling and contractility']),
    e('hcm-lvot', 'hcm-sam-mr', 'causes', 'pulls the mitral leaflet out of place'),
    e('hcm-lvot', 'hcm-murmur', 'causes', 'creates turbulent flow'),
    e('hcm-hypertrophy', 'hcm-diastolic', 'causes', 'stiffens the ventricle', { timeScale: 'chronic' }),
    e('hcm-diastolic', 'hcm-dyspnea', 'causes', 'raises pressure in the lung veins'),
    e('hcm-hypertrophy', 'hcm-ischemia', 'causes', 'raises demand beyond small-vessel supply'),
    e('hcm-ischemia', 'hcm-diastolic', 'contributes', 'impairs relaxation further'),
    when('hcm-lvot', 'hcm-syncope', 'can abruptly cut the output', ['exertion', 'dehydration', 'some patients'], { timeScale: 'seconds' }),
    when('hcm-diastolic', 'hcm-af', 'enlarges the left atrium', ['over the years'], { timeScale: 'chronic' }),
    e('hcm-sam-mr', 'hcm-af', 'contributes', 'adds to left atrial stretch', { timeScale: 'chronic' }),
    when('hcm-af', 'hcm-stroke', 'lets clot form and embolize', ['if a clot forms'], { timeScale: 'weeks' }),
    when('hcm-hypertrophy', 'hcm-scd', 'provides the substrate for VT or VF', ['a minority of patients']),
    e('hcm-disarray', 'hcm-scd', 'contributes', 'supports reentrant arrhythmias'),
    e('hcm-scd', 'hcm-syncope', 'contributes', 'stops output during the arrhythmia', { qualifiers: ['if the arrhythmia is brief and self-ending'] }),
    when('hcm-disarray', 'hcm-end-stage', 'thins and weakens the wall', ['a small minority', 'late'], { timeScale: 'chronic' }),
  ],
);

const TAKOTSUBO = graph(
  'takotsubo', ['src.takotsubo-2018', 'src.acs-2025'], ['tako-stress'],
  'Takotsubo syndrome starts in the brain and the stress-hormone system rather than in a coronary artery. A severe emotional or physical stress, or an acute brain illness, releases a flood of adrenaline-type hormones that stuns part of the left ventricle, typically the apex, which balloons out while the base keeps contracting. The patient has chest pain, ECG changes and a troponin rise that cannot be told apart from a heart attack, so the diagnosis is made only when the angiogram shows no blocked artery. The troponin is usually modest for how much muscle is not moving, while the BNP is very high. Most hearts recover over days to weeks, but in the meantime some patients develop pulmonary edema or shock, obstruction of the outflow path, a long QT with torsades, or a clot in the motionless apex.',
  [
    o('tako-stress', NERV, 'trigger', 'Severe emotional or physical stress', 'A bereavement, a fright, surgery, a severe illness, or an acute brain event such as a stroke, bleed or seizure sets it off.', {
      advanced: 'The brain–heart axis: a trigger is not always identified, and it is seen most often in post-menopausal women. Adrenaline or dobutamine given as drugs can cause the same picture.',
      qualifiers: ['a trigger is not always found'],
      refs: ['epinephrine', 'dobutamine'],
    }),
    o('tako-catecholamines', ENDO, 'mechanism', 'A surge of adrenaline-type hormones', 'The sympathetic nervous system and the adrenal glands release a very large amount of adrenaline and noradrenaline.', {
      advanced: 'The catecholamine surge causes direct myocyte injury, microvascular dysfunction and stunning. This is the leading explanation; the full mechanism is not settled.',
      qualifiers: ['leading hypothesis'],
      refs: ['epinephrine', 'norepinephrine'],
    }),
    o('tako-stunning', CV, 'mechanism', 'The apex is stunned and balloons', 'The tip and middle of the left ventricle stop contracting while the base squeezes hard, in a pattern that does not match any one coronary artery.', {
      advanced: 'Myocardial edema without significant necrosis or scar in most cases. Apical predominance may reflect regional differences in adrenergic receptor density (hypothesis). Mid-ventricular, basal and focal variants exist.',
      refs: ['apex', 'left-ventricle', 'myocardium', 'tool.wiggers'],
    }),
    o('tako-mimic', CV, 'finding', 'Looks like a heart attack: clean arteries', 'Chest pain with ST elevation or T-wave inversion looks like a STEMI. The angiogram shows no blocked artery to explain it.', {
      refs: ['tool.ecg-12-lead', 'coronary-angiography', 'left-heart-cath', 'anterior-stemi', 'scad'],
    }),
    o('tako-biomarkers', LABS, 'finding', 'Modest troponin, very high BNP', 'Troponin rises only a little for the amount of muscle that is not moving, because the muscle is stunned rather than dead. BNP is markedly raised.', {
      refs: ['lab.troponin', 'lab.bnp'],
    }),
    o('tako-recovery', CV, 'finding', 'The ventricle usually recovers', 'Because the muscle is stunned and not dead, pumping returns over days to weeks in most patients.', {
      qualifiers: ['most patients', 'days to weeks', 'can recur'],
    }),
    o('tako-pulmonary-edema', RESP, 'complication', 'Acute heart failure and pulmonary edema', 'While the ventricle is stunned it may not empty, and fluid backs up into the lungs.', {
      qualifiers: ['some patients', 'in the acute phase'],
      refs: ['cond.pulmonary-edema', 'find.dyspnea', 'find.hypoxemia', 'cpap-niv'],
    }),
    o('tako-shock', CV, 'complication', 'Cardiogenic shock', 'If a large part of the ventricle is stunned, or the outflow is obstructed, the output can fall too low to supply the body.', {
      qualifiers: ['a minority of patients', 'in the acute phase'],
      refs: ['cardiogenic-shock', 'lab.lactate', 'impella-placement'],
    }),
    a('tako-lvoto', CV, 'complication', 'Overactive base obstructs the outflow', 'The hard-squeezing base can pull the mitral leaflet into the outflow path, blocking flow and making the valve leak. More adrenaline-type drug makes this worse.', {
      advanced: 'Dynamic LVOT obstruction with systolic anterior motion and mitral regurgitation; a new systolic murmur with hypotension is the clue. Catecholamine inotropes can worsen it, so the cause of shock is sorted out by echo.',
      qualifiers: ['some patients'],
      refs: ['mitral-valve', 'mitral-regurgitation', 'interventricular-septum', 'hcm', 'metoprolol'],
    }),
    a('tako-qt', CV, 'complication', 'Long QT and torsades de pointes', 'Over the first days the T waves invert deeply and the QT lengthens, which can lead to torsades, especially with a slow rate or low potassium.', {
      qualifiers: ['days 1–3', 'higher risk with bradycardia or hypokalemia'],
      refs: ['torsades-de-pointes', 'lab.potassium', 'lab.magnesium', 'magnesium-sulfate', 'third-degree-av-block'],
    }),
    a('tako-thrombus', LABS, 'complication', 'Clot in the motionless apex', 'Blood pools in the ballooned apex and can clot there until movement returns.', {
      qualifiers: ['some patients with a large akinetic apex'],
      refs: ['apex', 'heparin'],
    }),
    a('tako-stroke', NERV, 'complication', 'Embolic stroke', 'A piece of the clot can travel to the brain.', {
      qualifiers: ['only if an LV thrombus forms'],
    }),
  ],
  [
    e('tako-stress', 'tako-catecholamines', 'causes', 'triggers a sympathetic surge', { timeScale: 'minutes' }),
    e('tako-catecholamines', 'tako-stunning', 'causes', 'stuns the muscle', { qualifiers: ['leading hypothesis'], timeScale: 'minutes' }),
    e('tako-stunning', 'tako-mimic', 'causes', 'produces ischemic-looking ECG changes', { timeScale: 'hours' }),
    e('tako-stunning', 'tako-biomarkers', 'causes', 'leaks some troponin; stretch raises BNP', { timeScale: 'hours' }),
    when('tako-stunning', 'tako-recovery', 'resolves as the muscle recovers', ['most patients'], { timeScale: 'weeks' }),
    when('tako-stunning', 'tako-pulmonary-edema', 'raises pressure behind the left heart', ['some patients'], { timeScale: 'hours' }),
    when('tako-stunning', 'tako-shock', 'cuts the forward output', ['extensive stunning', 'a minority of patients'], { timeScale: 'hours' }),
    when('tako-stunning', 'tako-lvoto', 'leaves a hyperdynamic base', ['some patients']),
    e('tako-lvoto', 'tako-shock', 'contributes', 'blocks outflow and adds mitral leak'),
    when('tako-stunning', 'tako-qt', 'prolongs repolarization', ['first days'], { timeScale: 'days' }),
    when('tako-stunning', 'tako-thrombus', 'leaves blood pooling at the apex', ['large akinetic apex'], { timeScale: 'days' }),
    when('tako-thrombus', 'tako-stroke', 'can embolize to the brain', ['if the clot breaks free']),
  ],
);

const HFREF = graph(
  'hfref', ['src.hf-2022', 'src.va-scd-2017'], ['hf-weak-lv'],
  'In heart failure with reduced ejection fraction the left ventricle pumps weakly, so less blood goes forward with each beat. The body reads this as blood loss and responds in two ways: the sympathetic nervous system speeds the heart and tightens the vessels, and the kidneys switch on the renin-angiotensin-aldosterone system to hold on to salt and water. This keeps the blood pressure up in the short term, but the extra fluid raises the pressures behind the heart, flooding the lungs and later the liver, gut and legs, while the tighter vessels and the hormones themselves make the weak ventricle work harder, scar and enlarge. That is a vicious cycle: the response to a weak heart makes the heart weaker. Low flow and congestion can injure the kidneys, scarred muscle can cause fatal rhythms, and the drugs that work do so by interrupting the cycle.',
  [
    o('hf-weak-lv', CV, 'mechanism', 'Weak left ventricle: ejection fraction 40% or less', 'The main pumping chamber squeezes poorly, most often after a heart attack or from a cardiomyopathy.', {
      refs: ['left-ventricle', 'myocardium', 'anterior-stemi', 'dilated-cardiomyopathy', 'tool.wiggers'],
    }),
    o('hf-low-output', CV, 'mechanism', 'Less blood goes forward', 'Stroke volume falls. The arteries and the kidneys sense less filling and less flow.', {
      refs: ['tool.wiggers'],
    }),
    o('hf-sympathetic', ENDO, 'compensation', 'Sympathetic drive: faster heart, tighter vessels', 'Pressure sensors turn up the sympathetic nervous system. Heart rate and vessel tone rise, which holds the blood pressure up.', {
      advanced: 'Raises heart rate, contractility and afterload; long-term exposure is directly toxic to myocytes and promotes arrhythmia. Beta-blockade is beneficial for this reason.',
      qualifiers: ['supports pressure early; cardiotoxic when sustained'],
      refs: ['metoprolol', 'sinus-tachycardia'],
    }),
    o('hf-raas', RENAL, 'compensation', 'Kidneys switch on the RAAS', 'Kidneys that sense low flow release renin. Angiotensin II tightens vessels and aldosterone makes the kidneys keep salt and water.', {
      advanced: 'Renin release from the juxtaglomerular cells (low perfusion and sympathetic stimulation), then angiotensin II and aldosterone: vasoconstriction, sodium and water retention, and myocardial fibrosis.',
      qualifiers: ['restores filling early; drives congestion and fibrosis when sustained'],
      refs: ['lisinopril', 'sacubitril-valsartan', 'spironolactone'],
    }),
    o('hf-retention', RENAL, 'mechanism', 'Salt and water are retained', 'The kidneys hold on to sodium and water, so the blood volume expands and weight goes up.', {
      advanced: 'Vasopressin release adds free-water retention, which can dilute the serum sodium in advanced disease.',
      refs: ['furosemide', 'empagliflozin', 'lab.sodium', 'lab.urine-electrolytes'],
    }),
    o('hf-filling-pressure', CV, 'mechanism', 'Pressures rise behind the weak ventricle', 'More volume returning to a ventricle that cannot empty raises the filling pressure in the left heart, and later the right.', {
      advanced: 'Congestion is driven by elevated filling pressures, often more than by low output. Signs: raised JVP, hepatojugular reflux, an S3.',
      refs: ['left-atrium', 'right-heart-cath', 'right-ventricle'],
    }),
    o('hf-lung-congestion', RESP, 'finding', 'Wet lungs: breathless, worse lying flat', 'High pressure in the lung veins pushes fluid into the lung tissue and air sacs: breathlessness on effort, when lying flat and at night, with crackles.', {
      refs: ['find.dyspnea', 'find.crackles', 'cond.pulmonary-edema', 'cond.pleural-effusion', 'find.hypoxemia', 'cpap-niv'],
    }),
    a('hf-systemic-congestion', GI, 'finding', 'Congested liver and gut, swollen legs', 'Back-pressure in the body\'s veins swells the legs, enlarges the liver and congests the gut, causing fullness, early satiety and poor appetite.', {
      advanced: 'Congestive hepatopathy typically raises bilirubin and alkaline phosphatase; gut edema impairs absorption and contributes to cardiac cachexia in advanced disease.',
      qualifiers: ['right-sided congestion'],
      refs: ['ivc', 'lab.bilirubin', 'lab.alp', 'lab.albumin'],
    }),
    a('hf-afterload', CV, 'mechanism', 'Tight vessels: more load on a weak pump', 'Narrowed arteries raise the resistance the ventricle must push against, so a weak ventricle ejects even less.', {
      refs: ['lisinopril', 'sacubitril-valsartan', 'nitroglycerin'],
    }),
    o('hf-remodeling', CV, 'mechanism', 'The ventricle enlarges, scars and weakens', 'Sustained hormone drive and wall stress make the ventricle bigger, rounder and more scarred, which lowers its pumping strength further.', {
      advanced: 'Progressive remodeling (dilation, sphericity, fibrosis) with secondary mitral regurgitation. Guideline-directed medical therapy can reverse it.',
      qualifiers: ['progressive without treatment', 'partly reversible with treatment'],
      refs: ['mitral-regurgitation', 'left-bundle-branch-block', 'crt-implantation'],
    }),
    a('hf-natriuretic', ENDO, 'compensation', 'Natriuretic peptides push back', 'Stretched heart muscle releases hormones that widen vessels and make the kidneys excrete salt and water. In heart failure they are outweighed.', {
      advanced: 'BNP and NT-proBNP are counter-regulatory and are measured to support the diagnosis and follow the disease. Neprilysin inhibition slows their breakdown.',
      qualifiers: ['beneficial but overwhelmed'],
      refs: ['lab.bnp', 'sacubitril-valsartan'],
    }),
    a('hf-cardiorenal', RENAL, 'complication', 'Cardiorenal syndrome', 'Low forward flow and high venous back-pressure both cut kidney filtration: creatinine rises and diuretics work less well.', {
      qualifiers: ['advanced or decompensated heart failure', 'not in every patient'],
      refs: ['lab.creatinine', 'lab.egfr', 'lab.bun', 'lab.potassium', 'hyperkalemia'],
    }),
    a('hf-brain', NERV, 'finding', 'Low-output signs: confusion, Cheyne–Stokes', 'When output is very low the brain is under-supplied: confusion, drowsiness, and in advanced disease a waxing and waning breathing pattern during sleep.', {
      qualifiers: ['advanced or low-output heart failure'],
      refs: ['phys.control-of-breathing', 'anat.respiratory-centers'],
    }),
    o('hf-scd', CV, 'complication', 'VT or VF: sudden cardiac death', 'Scarred, stretched muscle under constant adrenaline drive can break into ventricular tachycardia or fibrillation.', {
      qualifiers: ['not in every patient', 'risk rises as the ejection fraction falls'],
      refs: ['monomorphic-vt', 'ventricular-fibrillation', 'icd-implantation', 'tool.defibrillator'],
      sources: ['src.va-scd-2017'],
    }),
    a('hf-shock', CV, 'complication', 'Decompensation and cardiogenic shock', 'When the cycle outruns the heart\'s reserve, output falls too low for the organs: cold limbs, low pressure, rising lactate.', {
      qualifiers: ['end-stage disease or an acute trigger', 'a minority of patients'],
      refs: ['cardiogenic-shock', 'lab.lactate', 'dobutamine', 'milrinone', 'lvad-implantation', 'heart-transplant'],
    }),
    a('hf-gdmt', CV, 'intervention', 'Treatment works by breaking the cycle', 'The drug classes that improve survival block the hormone systems driving the cycle rather than making the heart squeeze harder.', {
      advanced: 'Renin-angiotensin (with neprilysin) inhibition, beta-blockade, mineralocorticoid receptor antagonism and SGLT2 inhibition, used together; diuretics relieve congestion.',
      refs: ['sacubitril-valsartan', 'lisinopril', 'metoprolol', 'spironolactone', 'empagliflozin', 'furosemide'],
    }),
  ],
  [
    e('hf-weak-lv', 'hf-low-output', 'causes', 'lowers stroke volume'),
    e('hf-low-output', 'hf-sympathetic', 'compensates', 'unloads baroreceptors', { qualifiers: ['cardiotoxic when sustained'], timeScale: 'minutes' }),
    e('hf-low-output', 'hf-raas', 'compensates', 'lowers kidney perfusion, releasing renin', { qualifiers: ['harmful when sustained'], timeScale: 'hours' }),
    e('hf-sympathetic', 'hf-raas', 'contributes', 'stimulates renin release'),
    e('hf-raas', 'hf-retention', 'causes', 'makes the kidneys keep sodium and water', { timeScale: 'days' }),
    e('hf-retention', 'hf-filling-pressure', 'causes', 'expands blood volume', { timeScale: 'days' }),
    e('hf-filling-pressure', 'hf-lung-congestion', 'causes', 'pushes fluid into the lungs', { timeScale: 'days' }),
    when('hf-filling-pressure', 'hf-systemic-congestion', 'backs up into the body\'s veins', ['right-sided congestion'], { timeScale: 'weeks' }),
    e('hf-sympathetic', 'hf-afterload', 'causes', 'constricts the arteries'),
    e('hf-raas', 'hf-afterload', 'contributes', 'constricts through angiotensin II'),
    e('hf-afterload', 'hf-weak-lv', 'contributes', 'makes the weak pump eject less', { qualifiers: ['vicious cycle'] }),
    e('hf-raas', 'hf-remodeling', 'contributes', 'promotes fibrosis', { timeScale: 'chronic' }),
    e('hf-sympathetic', 'hf-remodeling', 'contributes', 'injures myocytes over time', { timeScale: 'chronic' }),
    e('hf-filling-pressure', 'hf-remodeling', 'contributes', 'stretches the wall', { timeScale: 'chronic' }),
    e('hf-remodeling', 'hf-weak-lv', 'contributes', 'further lowers the ejection fraction', { qualifiers: ['vicious cycle'], timeScale: 'chronic' }),
    e('hf-filling-pressure', 'hf-natriuretic', 'compensates', 'stretches the wall, releasing BNP', { qualifiers: ['beneficial but overwhelmed'] }),
    when('hf-low-output', 'hf-cardiorenal', 'under-perfuses the kidneys', ['advanced or decompensated disease'], { timeScale: 'weeks' }),
    e('hf-filling-pressure', 'hf-cardiorenal', 'contributes', 'raises kidney venous back-pressure'),
    when('hf-low-output', 'hf-brain', 'under-supplies the brain', ['very low output']),
    when('hf-remodeling', 'hf-scd', 'creates the substrate for VT or VF', ['not in every patient'], { timeScale: 'chronic' }),
    when('hf-low-output', 'hf-shock', 'falls below what the organs need', ['end-stage disease or an acute trigger'], { timeScale: 'days' }),
    e('hf-raas', 'hf-gdmt', 'associated', 'is blocked by treatment'),
    e('hf-sympathetic', 'hf-gdmt', 'associated', 'is blunted by beta-blockade'),
  ],
);

export const IMPACT_CARDIAC_B: ConditionImpactGraph[] = [
  PVCS, MONOMORPHIC_VT, VF, TORSADES,
  ANTERIOR_STEMI, INFERIOR_STEMI, LATERAL_STEMI, NSTEMI, WELLENS, SCAD,
  DCM, HCM, TAKOTSUBO, HFREF,
];

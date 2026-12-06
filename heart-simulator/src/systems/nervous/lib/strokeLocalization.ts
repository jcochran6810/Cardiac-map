/**
 * Stroke localization lab: a deficit-to-territory rule table and a small additive scoring model.
 *
 * Education only. Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 * It never says anything about eligibility for thrombolysis or thrombectomy.
 *
 * THE MODEL
 *   A set of findings (side and pattern of weakness, body sensory loss, crossed signs, speech, vision, neglect,
 *   ataxia, vertigo) is scored against every candidate lesion = one of six territories × a lesion side.
 *   Each rule in LOCALIZATION_RULES belongs to one territory, carries fixed points (positive = fits, negative =
 *   argues against) and a plain-language reason. A candidate's score is the sum of the rules that match.
 *   The candidates are ranked; the top one is called "confident" only when its score reaches MIN_CONFIDENT_SCORE
 *   and beats the runner-up by MIN_CONFIDENT_MARGIN.
 *
 * WHAT IT ASSUMES / LEAVES OUT (also shown in the tool)
 *   - language is in the LEFT hemisphere and neglect comes from the RIGHT (true for most, not all, people);
 *   - one lesion, textbook territories; no variant anatomy, watershed strokes, multiple emboli or carotid occlusion;
 *   - it cannot tell ischemia from hemorrhage or from a mimic: only imaging and a glucose check can;
 *   - no severity, time course, gaze, level of consciousness or stroke-scale score; no treatment decisions.
 */

export type BodySide = 'left' | 'right';
/** side of the LESION; 'midline' is used only for the brainstem (e.g. basilar artery) */
export type LesionSide = BodySide | 'midline';
export type TerritoryId = 'mca' | 'aca' | 'pca' | 'lacunar' | 'brainstem' | 'cerebellar';
export type BrainView = 'lateral' | 'medial' | 'brainstem';

export type WeaknessSide = 'none' | BodySide | 'both';
/** which part of the weak side is worst */
export type WeaknessPattern = 'face-arm' | 'leg' | 'equal';
export type Speech = 'normal' | 'aphasia' | 'dysarthria';
export type Vision = 'normal' | 'hemianopia-left' | 'hemianopia-right' | 'diplopia';

export interface Findings {
  weakSide: WeaknessSide;
  /** ignored when weakSide is 'none' */
  weakPattern: WeaknessPattern;
  /** loss of sensation on one side of the BODY (arm, trunk, leg) */
  sensorySide: 'none' | BodySide;
  /** crossed signs: face or cranial-nerve signs on the side OPPOSITE the limb signs */
  crossed: boolean;
  speech: Speech;
  vision: Vision;
  /** the side of space the patient ignores */
  neglect: 'none' | BodySide;
  /** limb incoordination out of proportion to any weakness */
  ataxiaSide: 'none' | BodySide;
  /** vertigo, nystagmus or vomiting */
  vertigo: boolean;
}

export const NO_FINDINGS: Findings = {
  weakSide: 'none', weakPattern: 'face-arm', sensorySide: 'none', crossed: false, speech: 'normal', vision: 'normal',
  neglect: 'none', ataxiaSide: 'none', vertigo: false,
};

/** model assumptions, named so the tool can show them */
export const LANGUAGE_HEMISPHERE: BodySide = 'left';
export const NEGLECT_HEMISPHERE: BodySide = 'right';
/** a top candidate below this score is reported as "no clear pattern" */
export const MIN_CONFIDENT_SCORE = 4;
/** the top candidate must beat the runner-up by at least this much to be called confident */
export const MIN_CONFIDENT_MARGIN = 2;
/** a lateral brainstem candidate with no lateralising sign loses this, so the midline candidate wins the tie */
export const UNLATERALISED_BRAINSTEM_PENALTY = 1;

export const TOOL_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const TREATMENT_NOTE =
  'This lab names where a lesion might be. It says nothing about whether any patient should receive thrombolysis or thrombectomy: that is decided by a stroke team from the time last known well, imaging and the whole patient.';

export const opposite = (side: BodySide): BodySide => (side === 'left' ? 'right' : 'left');

export interface Territory {
  id: TerritoryId;
  title: string;
  short: string;
  artery: string;
  region: string;
  /** the views of the schematic that show it */
  views: BrainView[];
  /** lesion sides that make sense for it */
  sides: LesionSide[];
  /** one line: the pattern that should make a learner think of it */
  hallmark: string;
  /** typical deficits (linked text) */
  deficits: string[];
  /** which side the signs are on, and why (linked text) */
  crossing: string;
  /** common traps (linked text) */
  pitfalls: string[];
  seeAlso: string[];
}

export const TERRITORIES: Territory[] = [
  {
    id: 'mca', title: 'Middle cerebral artery', short: 'MCA',
    artery: 'Middle cerebral artery, the largest branch of the internal carotid artery',
    region: 'Most of the outer (lateral) surface of the frontal, parietal and temporal lobes, including the face and arm areas of the motor and sensory strips and, on the left in most people, the language areas',
    views: ['lateral'], sides: ['left', 'right'],
    hallmark: 'weakness of the face and arm more than the leg on one side, with a cortical sign (aphasia, neglect or a visual field cut)',
    deficits: [
      'Weakness and numbness of the opposite face and arm, worse than the leg.',
      'Left hemisphere (in most people): [[find.aphasia|aphasia]], a loss of language, not just slurred words.',
      'Right hemisphere (in most people): neglect, where the patient ignores the left side of space and may deny the weakness.',
      'Loss of the opposite half of the visual field in both eyes (homonymous hemianopia) when the visual pathway deep in the lobe is caught.',
      'A large stroke adds gaze turned toward the side of the lesion and drowsiness.',
    ],
    crossing: 'The motor pathway (corticospinal tract) crosses to the other side low in the brainstem, and the sensory pathways also cross, so a hemisphere lesion gives signs on the OPPOSITE side of the body. The face area and the arm area lie on the outer surface that this artery supplies; the leg area lies on the inner surface, in the anterior cerebral territory, so the leg is spared most.',
    pitfalls: [
      'A large MCA stroke that also reaches the deep branches weakens face, arm and leg alike; the cortical signs still point to it.',
      'Aphasia can be mistaken for confusion: test naming, repetition and following a command.',
    ],
    seeAlso: ['cond.ischemic-stroke', 'anat.cerebral-circulation', 'anat.cerebral-cortex', 'find.aphasia', 'proc.stroke-scales'],
  },
  {
    id: 'aca', title: 'Anterior cerebral artery', short: 'ACA',
    artery: 'Anterior cerebral artery, the other end branch of the internal carotid artery',
    region: 'The inner (medial) surface of the frontal and parietal lobes, including the leg area of the motor and sensory strips',
    views: ['medial', 'lateral'], sides: ['left', 'right'],
    hallmark: 'weakness of one leg more than the arm, with the face spared',
    deficits: [
      'Weakness and numbness of the opposite leg, worse than the arm; the face is usually spared.',
      'Frontal lobe signs: loss of drive (the patient is quiet and slow to act) and sometimes urinary incontinence.',
      'Language and vision are usually normal.',
    ],
    crossing: 'The pathways cross as for any hemisphere lesion, so the weak leg is OPPOSITE the lesion. The leg area of the motor strip sits on the inner surface of the hemisphere, which is why this artery picks out the leg.',
    pitfalls: [
      'Weakness of one leg alone is more often from the spinal cord, a nerve root or a peripheral nerve than from a stroke; look for other signs.',
      'This is the least common of the three cerebral artery strokes.',
    ],
    seeAlso: ['cond.ischemic-stroke', 'anat.cerebral-circulation', 'anat.cerebral-cortex'],
  },
  {
    id: 'pca', title: 'Posterior cerebral artery', short: 'PCA',
    artery: 'Posterior cerebral artery, the end branch of the basilar artery (posterior circulation)',
    region: 'The occipital lobe (visual cortex), the underside of the temporal lobe and, through deep branches, much of the thalamus',
    views: ['medial', 'lateral'], sides: ['left', 'right'],
    hallmark: 'loss of the same half of the visual field in both eyes, with little or no weakness',
    deficits: [
      'Loss of the opposite half of the visual field in both eyes (homonymous hemianopia); the patient may only notice bumping into things on that side.',
      'Numbness of the opposite side of the body when the thalamus is involved.',
      'Strength and speech are usually normal, so prehospital stroke scales can miss it.',
    ],
    crossing: 'Each visual cortex sees the OPPOSITE half of the world from both eyes, because the fibres from the inner half of each retina cross at the optic chiasm. A right occipital lesion therefore removes the left half of the field in both eyes; it is not blindness of one eye.',
    pitfalls: [
      'A field cut is missed unless the fields are tested; "blurred vision" may be all the patient reports.',
      'Loss of vision in one whole eye points in front of the chiasm (the eye or optic nerve), not to this territory.',
    ],
    seeAlso: ['cond.ischemic-stroke', 'anat.cerebral-circulation', 'proc.stroke-scales', 'proc.cranial-nerve-examination'],
  },
  {
    id: 'lacunar', title: 'Small deep (lacunar) arteries', short: 'Lacunar',
    artery: 'Small penetrating arteries that leave the large arteries at right angles',
    region: 'Deep structures where the pathways are packed tightly: the internal capsule, thalamus, basal ganglia and the pons',
    views: ['medial'], sides: ['left', 'right'],
    hallmark: 'weakness (or numbness) of face, arm and leg alike on one side, with NO cortical sign',
    deficits: [
      'Pure motor stroke: face, arm and leg weak to a similar degree on the opposite side.',
      'Pure sensory stroke: numbness of the opposite face, arm and leg with normal strength.',
      'Slurred speech with a clumsy hand, or weakness with incoordination of the same side (ataxic hemiparesis).',
      'No aphasia, no neglect, no visual field cut: the cortex is untouched.',
    ],
    crossing: 'All the motor fibres for one side of the body run together through the internal capsule before they cross in the brainstem, so a lesion a few millimetres across weakens face, arm and leg together on the OPPOSITE side. The cortex is spared, so language, attention and the visual fields stay normal.',
    pitfalls: [
      'These strokes are linked to long-standing high blood pressure and diabetes.',
      'A small bleed in the same place looks identical at the bedside.',
    ],
    seeAlso: ['cond.ischemic-stroke', 'anat.cerebral-circulation', 'cond.intracerebral-hemorrhage'],
  },
  {
    id: 'brainstem', title: 'Brainstem (vertebral and basilar arteries)', short: 'Brainstem',
    artery: 'Vertebral arteries, the basilar artery and their branches (posterior circulation)',
    region: 'The midbrain, pons and medulla: cranial nerve nuclei, the long motor and sensory pathways and the centres for wakefulness and breathing',
    views: ['brainstem', 'lateral'], sides: ['left', 'right', 'midline'],
    hallmark: 'crossed signs (face on one side, body on the other), double vision, vertigo, or weakness of both sides',
    deficits: [
      'Crossed signs: a cranial nerve sign on the side of the lesion with weakness or numbness of the opposite arm and leg.',
      'Double vision, [[find.vertigo|vertigo]], nystagmus, vomiting, slurred speech and trouble swallowing.',
      'Lateral medulla (Wallenberg pattern): numb face, incoordination and a drooping eyelid with a small pupil on the side of the lesion; loss of pain and temperature sense on the opposite body; vertigo and hoarseness.',
      'Basilar artery: weakness of both sides, reduced consciousness, or the locked-in state.',
    ],
    crossing: 'Cranial nerve nuclei serve the SAME side of the face, but the long motor and sensory pathways passing through have not yet crossed (or serve the opposite body), so one small lesion gives face signs on its own side and limb signs on the OPPOSITE side. Crossed signs put the lesion in the brainstem, on the side of the face signs.',
    pitfalls: [
      'Dizziness with vomiting is easily taken for an inner-ear or stomach problem; look for double vision, slurred speech, incoordination and inability to walk.',
      'The face, arm and speech checks of a prehospital stroke scale can all be normal.',
    ],
    seeAlso: ['anat.brainstem', 'anat.cranial-nerves', 'cond.ischemic-stroke', 'find.vertigo', 'proc.cranial-nerve-examination'],
  },
  {
    id: 'cerebellar', title: 'Cerebellar arteries', short: 'Cerebellar',
    artery: 'The three paired cerebellar arteries, branches of the vertebral and basilar arteries (posterior circulation)',
    region: 'A cerebellar hemisphere, which fine-tunes movement of the limbs on its own side',
    views: ['brainstem', 'lateral'], sides: ['left', 'right'],
    hallmark: 'incoordination of the limbs on one side with vertigo and an unsteady walk, and normal strength',
    deficits: [
      'Incoordination (ataxia) of the arm and leg on the SAME side as the lesion: clumsy finger-to-nose and heel-to-shin tests.',
      '[[find.vertigo|Vertigo]], nystagmus, vomiting and a wide, unsteady walk; the patient may be unable to stand.',
      'Slurred, uneven speech.',
      'Strength, sensation and language are normal.',
    ],
    crossing: 'The cerebellar pathways cross twice (once on the way out and again with the motor tract), so each cerebellar hemisphere controls its OWN side of the body. Ataxia of the left arm and leg means the left cerebellum.',
    pitfalls: [
      'Swelling of a large cerebellar stroke can press on the brainstem and block the flow of cerebrospinal fluid hours to days later; a drowsy patient is an emergency (see [[cond.raised-intracranial-pressure]]).',
      'Always make the patient with vertigo try to walk: being unable to is a warning sign.',
    ],
    seeAlso: ['anat.cerebellum', 'cond.ischemic-stroke', 'find.vertigo', 'cond.raised-intracranial-pressure'],
  },
];

export const TERRITORY_BY_ID = TERRITORIES.reduce((m, t) => { m[t.id] = t; return m; }, {} as Record<TerritoryId, Territory>);

/** every candidate lesion the model scores */
export const CANDIDATES: { territory: TerritoryId; side: LesionSide }[] =
  TERRITORIES.reduce((list, t) => list.concat(t.sides.map((side) => ({ territory: t.id, side }))), [] as { territory: TerritoryId; side: LesionSide }[]);

const cortical = (f: Findings): boolean => f.speech === 'aphasia' || f.neglect !== 'none' || f.vision === 'hemianopia-left' || f.vision === 'hemianopia-right';
const hemianopiaSide = (f: Findings): BodySide | null => (f.vision === 'hemianopia-left' ? 'left' : f.vision === 'hemianopia-right' ? 'right' : null);
const weak = (f: Findings): boolean => f.weakSide !== 'none';
/** true when `side` is a hemisphere side and the finding lies opposite it */
const contra = (side: LesionSide, finding: string): boolean => side !== 'midline' && finding === opposite(side);

export interface LocalizationRule {
  id: string;
  territory: TerritoryId;
  /** positive = fits the territory, negative = argues against it */
  points: number;
  /** plain-language reason, written to follow "because …" / "against it: …" */
  text: string;
  /** does the rule apply to these findings for a lesion on this side? */
  matches: (f: Findings, side: LesionSide) => boolean;
  /** brainstem only: a rule that tells which side the lesion is on */
  lateralising?: boolean;
}

export const LOCALIZATION_RULES: LocalizationRule[] = [
  // ── middle cerebral artery
  { id: 'mca.face-arm', territory: 'mca', points: 3, text: 'face and arm weaker than the leg, opposite the lesion: the face and arm areas lie on the outer surface this artery supplies', matches: (f, s) => contra(s, f.weakSide) && f.weakPattern === 'face-arm' },
  { id: 'mca.equal', territory: 'mca', points: 1, text: 'face, arm and leg all weak opposite the lesion: possible when a large MCA stroke also reaches its deep branches', matches: (f, s) => contra(s, f.weakSide) && f.weakPattern === 'equal' },
  { id: 'mca.sensory', territory: 'mca', points: 1, text: 'numbness of the opposite body: the sensory strip lies beside the motor strip', matches: (f, s) => contra(s, f.sensorySide) },
  { id: 'mca.aphasia', territory: 'mca', points: 3, text: 'aphasia: the language areas are in the left MCA territory in most people', matches: (f, s) => f.speech === 'aphasia' && s === LANGUAGE_HEMISPHERE },
  { id: 'mca.neglect', territory: 'mca', points: 3, text: 'neglect of the left side of space: a right parietal (MCA) sign', matches: (f, s) => contra(s, f.neglect) && s === NEGLECT_HEMISPHERE },
  { id: 'mca.neglect-left-hemisphere', territory: 'mca', points: 1, text: 'neglect of the right side of space: uncommon, but a left parietal lesion can do it', matches: (f, s) => contra(s, f.neglect) && s !== NEGLECT_HEMISPHERE },
  { id: 'mca.hemianopia', territory: 'mca', points: 1, text: 'a visual field cut opposite the lesion: the visual pathway runs deep through the temporal and parietal lobes', matches: (f, s) => contra(s, hemianopiaSide(f) || '') },
  { id: 'mca.not-crossed', territory: 'mca', points: -3, text: 'crossed signs (face on one side, body on the other) do not come from a hemisphere', matches: (f) => f.crossed },
  { id: 'mca.not-ipsilateral', territory: 'mca', points: -3, text: 'the weakness is on the same side as this lesion, or on both sides; a hemisphere weakens the opposite side', matches: (f, s) => f.weakSide === s || f.weakSide === 'both' },
  { id: 'mca.not-leg', territory: 'mca', points: -2, text: 'the leg is weaker than the arm and face; the leg area is not in this territory', matches: (f) => weak(f) && f.weakPattern === 'leg' },
  { id: 'mca.not-posterior', territory: 'mca', points: -2, text: 'double vision, vertigo and limb incoordination are posterior circulation signs', matches: (f) => f.vision === 'diplopia' || f.vertigo || f.ataxiaSide !== 'none' },
  // ── anterior cerebral artery
  { id: 'aca.leg', territory: 'aca', points: 5, text: 'the leg is weaker than the arm and face, opposite the lesion: the leg area lies on the inner surface this artery supplies', matches: (f, s) => contra(s, f.weakSide) && f.weakPattern === 'leg' },
  { id: 'aca.sensory', territory: 'aca', points: 1, text: 'numbness on the same side as the weak leg: the leg sensory area lies next to the leg motor area', matches: (f, s) => contra(s, f.sensorySide) && contra(s, f.weakSide) && f.weakPattern === 'leg' },
  { id: 'aca.not-face-arm', territory: 'aca', points: -2, text: 'the face and arm are involved as much as or more than the leg', matches: (f) => weak(f) && f.weakPattern !== 'leg' },
  { id: 'aca.not-cortical', territory: 'aca', points: -2, text: 'aphasia, neglect and visual field cuts are not expected', matches: (f) => cortical(f) },
  { id: 'aca.not-crossed', territory: 'aca', points: -3, text: 'crossed signs, double vision, vertigo and limb incoordination point to the posterior circulation', matches: (f) => f.crossed || f.vision === 'diplopia' || f.vertigo || f.ataxiaSide !== 'none' },
  // ── posterior cerebral artery
  { id: 'pca.hemianopia', territory: 'pca', points: 4, text: 'loss of the opposite half of the visual field in both eyes: the visual cortex is in the occipital lobe', matches: (f, s) => contra(s, hemianopiaSide(f) || '') },
  { id: 'pca.no-weakness', territory: 'pca', points: 2, text: 'a field cut with normal strength: the motor strip is far from this territory', matches: (f, s) => contra(s, hemianopiaSide(f) || '') && !weak(f) },
  { id: 'pca.sensory', territory: 'pca', points: 1, text: 'numbness of the opposite body with a field cut: deep branches supply the thalamus, the sensory relay', matches: (f, s) => contra(s, hemianopiaSide(f) || '') && contra(s, f.sensorySide) },
  { id: 'pca.not-weak', territory: 'pca', points: -2, text: 'clear weakness is not expected', matches: (f) => weak(f) },
  { id: 'pca.not-language', territory: 'pca', points: -2, text: 'aphasia and neglect point to the MCA territory instead', matches: (f) => f.speech === 'aphasia' || f.neglect !== 'none' },
  { id: 'pca.not-crossed', territory: 'pca', points: -2, text: 'crossed signs put the lesion in the brainstem', matches: (f) => f.crossed },
  // ── small deep (lacunar) arteries
  { id: 'lacunar.pure-motor', territory: 'lacunar', points: 3, text: 'face, arm and leg equally weak opposite the lesion: the motor fibres run packed together through the internal capsule', matches: (f, s) => contra(s, f.weakSide) && f.weakPattern === 'equal' },
  { id: 'lacunar.pure-sensory', territory: 'lacunar', points: 3, text: 'numbness of one side with normal strength: a small lesion in the thalamus', matches: (f, s) => contra(s, f.sensorySide) && !weak(f) && !f.crossed },
  { id: 'lacunar.no-cortical', territory: 'lacunar', points: 2, text: 'no aphasia, neglect or field cut: the cortex is spared', matches: (f, s) => !cortical(f) && !f.crossed && (contra(s, f.weakSide) || contra(s, f.sensorySide)) },
  { id: 'lacunar.dysarthria', territory: 'lacunar', points: 1, text: 'slurred speech with one-sided signs: the dysarthria and clumsy hand pattern', matches: (f, s) => f.speech === 'dysarthria' && (contra(s, f.weakSide) || contra(s, f.sensorySide)) },
  { id: 'lacunar.ataxic-hemiparesis', territory: 'lacunar', points: 2, text: 'weakness and incoordination on the same side: ataxic hemiparesis', matches: (f, s) => contra(s, f.weakSide) && contra(s, f.ataxiaSide) },
  { id: 'lacunar.not-cortical', territory: 'lacunar', points: -4, text: 'aphasia, neglect or a field cut mean the cortex is involved; a small deep lesion cannot do that', matches: (f) => cortical(f) },
  { id: 'lacunar.not-crossed', territory: 'lacunar', points: -3, text: 'crossed signs, double vision and vertigo point to the brainstem or cerebellum', matches: (f) => f.crossed || f.vision === 'diplopia' || f.vertigo },
  { id: 'lacunar.not-partial', territory: 'lacunar', points: -1, text: 'the weakness picks out part of the side (face and arm, or leg) instead of all of it', matches: (f) => weak(f) && f.weakPattern !== 'equal' },
  // ── brainstem
  { id: 'brainstem.crossed', territory: 'brainstem', points: 6, lateralising: true, text: 'crossed signs: cranial nerve signs on the side of the lesion, limb signs on the opposite side', matches: (f, s) => f.crossed && (contra(s, f.weakSide) || contra(s, f.sensorySide)) },
  { id: 'brainstem.ataxia', territory: 'brainstem', points: 1, lateralising: true, text: 'limb incoordination on the side of the lesion: the cerebellar connections run through the brainstem', matches: (f, s) => s !== 'midline' && f.ataxiaSide === s },
  { id: 'brainstem.both-sides', territory: 'brainstem', points: 4, text: 'weakness of both sides: the two motor pathways lie close together in the brainstem (basilar artery)', matches: (f, s) => f.weakSide === 'both' && s === 'midline' },
  { id: 'brainstem.diplopia', territory: 'brainstem', points: 3, text: 'double vision: the nuclei that move the eyes are in the brainstem', matches: (f) => f.vision === 'diplopia' },
  { id: 'brainstem.vertigo', territory: 'brainstem', points: 2, text: 'vertigo, nystagmus or vomiting: the balance nuclei are in the brainstem', matches: (f) => f.vertigo },
  { id: 'brainstem.dysarthria', territory: 'brainstem', points: 1, text: 'slurred speech: the nerves to the tongue, palate and throat arise here', matches: (f) => f.speech === 'dysarthria' },
  { id: 'brainstem.not-cortical', territory: 'brainstem', points: -3, text: 'aphasia and neglect are signs of the cortex, not the brainstem', matches: (f) => f.speech === 'aphasia' || f.neglect !== 'none' },
  { id: 'brainstem.not-hemianopia', territory: 'brainstem', points: -1, text: 'a visual field cut comes from the visual pathway in the hemisphere', matches: (f) => hemianopiaSide(f) !== null },
  // ── cerebellar
  { id: 'cerebellar.ataxia', territory: 'cerebellar', points: 4, text: 'limb incoordination on the SAME side as the lesion: each cerebellar hemisphere controls its own side', matches: (f, s) => f.ataxiaSide === s },
  { id: 'cerebellar.vertigo', territory: 'cerebellar', points: 2, text: 'vertigo, nystagmus or vomiting with incoordination', matches: (f, s) => f.vertigo && f.ataxiaSide === s },
  { id: 'cerebellar.dysarthria', territory: 'cerebellar', points: 1, text: 'slurred, uneven speech with incoordination', matches: (f, s) => f.speech === 'dysarthria' && f.ataxiaSide === s },
  { id: 'cerebellar.no-weakness', territory: 'cerebellar', points: 1, text: 'incoordination with normal strength', matches: (f, s) => f.ataxiaSide === s && !weak(f) },
  { id: 'cerebellar.not-weak', territory: 'cerebellar', points: -2, text: 'the cerebellum does not cause weakness or numbness', matches: (f) => weak(f) || f.sensorySide !== 'none' },
  { id: 'cerebellar.not-crossed', territory: 'cerebellar', points: -2, text: 'crossed signs and double vision put the lesion in the brainstem itself', matches: (f) => f.crossed || f.vision === 'diplopia' },
  { id: 'cerebellar.not-cortical', territory: 'cerebellar', points: -3, text: 'aphasia, neglect and field cuts are signs of the cerebral hemisphere', matches: (f) => cortical(f) },
];

export interface CandidateScore {
  territory: TerritoryId;
  side: LesionSide;
  score: number;
  /** matched rules with positive points */
  support: LocalizationRule[];
  /** matched rules with negative points */
  against: LocalizationRule[];
}

/** true when nothing at all has been entered */
export function isEmpty(f: Findings): boolean {
  return f.weakSide === 'none' && f.sensorySide === 'none' && !f.crossed && f.speech === 'normal' && f.vision === 'normal'
    && f.neglect === 'none' && f.ataxiaSide === 'none' && !f.vertigo;
}

/** score one candidate lesion against the findings */
export function scoreCandidate(f: Findings, territory: TerritoryId, side: LesionSide): CandidateScore {
  const matched = LOCALIZATION_RULES.filter((r) => r.territory === territory && r.matches(f, side));
  let score = matched.reduce((sum, r) => sum + r.points, 0);
  if (territory === 'brainstem' && side !== 'midline' && !matched.some((r) => r.lateralising)) score -= UNLATERALISED_BRAINSTEM_PENALTY;
  return { territory, side, score, support: matched.filter((r) => r.points > 0), against: matched.filter((r) => r.points < 0) };
}

/** every candidate, best first (ties keep the order of CANDIDATES) */
export function rankCandidates(f: Findings): CandidateScore[] {
  return CANDIDATES
    .map((c, i) => ({ c: scoreCandidate(f, c.territory, c.side), i }))
    .sort((a, b) => (b.c.score - a.c.score) || (a.i - b.i))
    .map((x) => x.c);
}

export interface Localization {
  status: 'empty' | 'unclear' | 'confident';
  /** best candidate (null when nothing was entered) */
  best: CandidateScore | null;
  runnerUp: CandidateScore | null;
  ranked: CandidateScore[];
  /** contradictions in the entered findings, in plain language */
  warnings: string[];
}

/** findings that do not make sense together, so the learner sees why the answer is unclear */
export function findingWarnings(f: Findings): string[] {
  const w: string[] = [];
  if (f.crossed && f.weakSide === 'none' && f.sensorySide === 'none') w.push('Crossed signs need a limb sign (weakness or numbness of one side of the body) to cross with.');
  if (f.crossed && f.weakSide === 'both') w.push('Crossed signs cannot be read when both sides are weak.');
  if (f.weakSide !== 'none' && f.weakSide !== 'both' && f.sensorySide !== 'none' && f.sensorySide !== f.weakSide) w.push('Weakness on one side with numbness on the other does not fit one lesion in this model; think again, or think of the spinal cord.');
  if (f.speech === 'aphasia' && f.neglect === 'left') w.push('Aphasia (usually left hemisphere) with neglect of the left side (usually right hemisphere) suggests more than one lesion, or unusual dominance.');
  return w;
}

/** rank the candidates and decide whether the pattern is clear enough to name */
export function localize(f: Findings): Localization {
  const ranked = rankCandidates(f);
  const warnings = findingWarnings(f);
  if (isEmpty(f)) return { status: 'empty', best: null, runnerUp: null, ranked, warnings };
  const best = ranked[0];
  // the runner-up is the best candidate in a DIFFERENT territory or side
  const runnerUp = ranked[1] || null;
  const clear = best.score >= MIN_CONFIDENT_SCORE && (!runnerUp || best.score - runnerUp.score >= MIN_CONFIDENT_MARGIN);
  return { status: clear ? 'confident' : 'unclear', best, runnerUp, ranked, warnings };
}

export const SIDE_LABEL: Record<LesionSide, string> = { left: 'Left', right: 'Right', midline: 'Midline / both sides' };

/** e.g. "Left middle cerebral artery" */
export function candidateLabel(territory: TerritoryId, side: LesionSide): string {
  const t = TERRITORY_BY_ID[territory];
  if (side === 'midline') return `${t.title} (midline)`;
  return `${SIDE_LABEL[side]} ${t.title.charAt(0).toLowerCase()}${t.title.slice(1)}`;
}

/** the findings as short plain phrases, for lists and text alternatives */
export function describeFindings(f: Findings): string[] {
  const out: string[] = [];
  if (f.weakSide === 'both') out.push('Weakness of both sides');
  else if (f.weakSide !== 'none') {
    const part = f.weakPattern === 'face-arm' ? 'face and arm more than leg' : f.weakPattern === 'leg' ? 'leg more than arm, face spared' : 'face, arm and leg alike';
    out.push(`${SIDE_LABEL[f.weakSide]}-sided weakness: ${part}`);
  }
  if (f.sensorySide !== 'none') out.push(`Numbness of the ${f.sensorySide} side of the body`);
  if (f.crossed) out.push('Crossed signs: face or cranial nerve signs on the side opposite the limb signs');
  if (f.speech === 'aphasia') out.push('Aphasia (language is lost or wrong, not just slurred)');
  if (f.speech === 'dysarthria') out.push('Slurred speech with normal language (dysarthria)');
  if (f.vision === 'hemianopia-left') out.push('Loss of the left half of the visual field in both eyes');
  if (f.vision === 'hemianopia-right') out.push('Loss of the right half of the visual field in both eyes');
  if (f.vision === 'diplopia') out.push('Double vision');
  if (f.neglect !== 'none') out.push(`Neglect of the ${f.neglect} side of space`);
  if (f.ataxiaSide !== 'none') out.push(`Incoordination of the ${f.ataxiaSide} arm and leg`);
  if (f.vertigo) out.push('Vertigo, nystagmus or vomiting');
  return out;
}

/** why a territory other than the answer does not fit these findings */
export function distractorReason(f: Findings, territory: TerritoryId): string {
  const t = TERRITORY_BY_ID[territory];
  // take the side on which this territory scores best, so the explanation is the fairest one
  const best = t.sides.map((s) => scoreCandidate(f, territory, s)).sort((a, b) => b.score - a.score)[0];
  const against = best.against.map((r) => r.text);
  const base = `${t.short}: expect ${t.hallmark}.`;
  if (against.length) return `${base} Against it here: ${against.join('; ')}.`;
  if (!best.support.length) return `${base} None of that is present here.`;
  return `${base} Part of the picture fits, but another territory explains more of it.`;
}

export interface StrokeMimic {
  id: string;
  title: string;
  /** linked text */
  clue: string;
  linkId: string;
}

/** conditions that look like a stroke; a localization does not rule them out */
export const STROKE_MIMICS: StrokeMimic[] = [
  { id: 'hypoglycemia', title: 'Low blood glucose', linkId: 'cond.hypoglycemia', clue: '[[cond.hypoglycemia|Hypoglycemia]] can cause one-sided weakness, slurred speech or confusion that clears when the glucose is corrected. Check a glucose in every suspected stroke.' },
  { id: 'seizure', title: 'After a seizure', linkId: 'cond.seizure', clue: 'Weakness of one side can last minutes to hours after a [[cond.seizure|seizure]] (Todd paresis). Ask a witness how it began.' },
  { id: 'migraine', title: 'Migraine aura', linkId: 'cond.migraine', clue: 'A [[cond.migraine|migraine]] aura spreads over minutes (tingling marching up the arm, shimmering vision) where a stroke is usually at its worst at once. It is a diagnosis made after stroke has been considered.' },
  { id: 'bells-palsy', title: 'Bell\'s palsy', linkId: 'cond.bells-palsy', clue: '[[cond.bells-palsy|Bell\'s palsy]] weakens the whole of one side of the face including the forehead, with normal limbs; a hemisphere stroke usually spares the forehead.' },
  { id: 'hemorrhage', title: 'Bleeding instead of a blocked artery', linkId: 'cond.intracerebral-hemorrhage', clue: 'An [[cond.intracerebral-hemorrhage|intracerebral hemorrhage]] gives the same deficits as an ischemic stroke in the same place. The examination cannot tell them apart; imaging does.' },
];

export interface StrokeCase {
  id: string;
  title: string;
  /** synthetic vignette, plain text */
  vignette: string;
  findings: Findings;
  answer: { territory: TerritoryId; side: LesionSide };
  /** the teaching point (linked text) */
  teaching: string;
}

const make = (over: Partial<Findings>): Findings => ({ ...NO_FINDINGS, ...over });

/** synthetic practice patients; every answer is what localize() returns for the findings (tested) */
export const STROKE_CASES: StrokeCase[] = [
  {
    id: 'left-mca', title: 'Cannot find her words',
    vignette: 'A 71-year-old woman suddenly stops speaking in mid-sentence at breakfast. She says single wrong words and cannot follow "close your eyes". The right side of her face droops and her right arm drifts down; her right leg is nearly normal.',
    findings: make({ weakSide: 'right', weakPattern: 'face-arm', speech: 'aphasia' }),
    answer: { territory: 'mca', side: 'left' },
    teaching: 'Face and arm more than leg plus [[find.aphasia|aphasia]] is the left MCA pattern. Aphasia is a cortical sign: it rules out a small deep stroke.',
  },
  {
    id: 'right-mca', title: 'Says nothing is wrong',
    vignette: 'A 66-year-old man is found slumped in his chair. He looks only to his right, does not notice people standing on his left and insists he is fine. His left face and arm are weak, his left leg less so, and he does not feel touch on the left arm.',
    findings: make({ weakSide: 'left', weakPattern: 'face-arm', sensorySide: 'left', neglect: 'left' }),
    answer: { territory: 'mca', side: 'right' },
    teaching: 'Neglect of the left side with left face and arm weakness is the right MCA pattern. Speech is fluent, so this stroke is easy to underestimate.',
  },
  {
    id: 'left-aca', title: 'The leg that will not lift',
    vignette: 'A 74-year-old man cannot lift his right leg to step into the bath. His right arm is only slightly clumsy, his face is symmetrical and his speech is normal. He seems unusually quiet and slow to answer.',
    findings: make({ weakSide: 'right', weakPattern: 'leg' }),
    answer: { territory: 'aca', side: 'left' },
    teaching: 'Leg worse than arm with the face spared points to the leg area on the inner surface of the opposite hemisphere: the ACA territory.',
  },
  {
    id: 'right-pca', title: 'Keeps hitting the door frame',
    vignette: 'A 68-year-old woman has walked into the left side of two doorways this morning and did not see a car coming from her left. Her strength, face and speech are normal. On testing she cannot see a moving finger anywhere in the left half of the field, with either eye.',
    findings: make({ vision: 'hemianopia-left' }),
    answer: { territory: 'pca', side: 'right' },
    teaching: 'A field cut in the same half of both eyes with normal strength is an occipital (PCA) stroke on the opposite side. A face, arm and speech check alone would miss it: see [[proc.stroke-scales]].',
  },
  {
    id: 'left-lacunar-motor', title: 'Weak all down one side',
    vignette: 'A 63-year-old man with long-standing high blood pressure wakes with the right side of his face, his right arm and his right leg all equally weak. His words are slurred but correct, he follows commands, notices both sides and has full visual fields. Sensation is normal.',
    findings: make({ weakSide: 'right', weakPattern: 'equal', speech: 'dysarthria' }),
    answer: { territory: 'lacunar', side: 'left' },
    teaching: 'Face, arm and leg alike with no cortical sign is a pure motor (lacunar) stroke, classically in the internal capsule. Slurred speech is not aphasia.',
  },
  {
    id: 'right-lacunar-sensory', title: 'Half the body feels numb',
    vignette: 'A 59-year-old woman with diabetes notices that the left side of her face, her left arm and her left leg feel numb and "like cotton wool". Strength, coordination, speech and visual fields are normal.',
    findings: make({ sensorySide: 'left' }),
    answer: { territory: 'lacunar', side: 'right' },
    teaching: 'Numbness of a whole side with nothing else is a pure sensory stroke, usually a small lesion in the opposite thalamus.',
  },
  {
    id: 'left-lateral-medulla', title: 'Dizzy, hoarse and numb in two places',
    vignette: 'A 55-year-old man has sudden spinning dizziness, vomiting and a hoarse voice. The left side of his face is numb and his left arm misses the target on finger-to-nose testing. Pinprick is reduced on his right arm and leg. Strength is normal.',
    findings: make({ sensorySide: 'right', crossed: true, ataxiaSide: 'left', vertigo: true, speech: 'dysarthria' }),
    answer: { territory: 'brainstem', side: 'left' },
    teaching: 'Face signs on one side and body signs on the other are crossed signs: the lesion is in the [[anat.brainstem|brainstem]], on the side of the face signs. This is the lateral medullary (Wallenberg) pattern.',
  },
  {
    id: 'right-pons', title: 'Face one side, limbs the other',
    vignette: 'A 70-year-old woman has sudden double vision. Her right eye will not move outward and the right side of her face is weak, including the forehead. Her left arm and leg are weak.',
    findings: make({ weakSide: 'left', weakPattern: 'equal', crossed: true, vision: 'diplopia' }),
    answer: { territory: 'brainstem', side: 'right' },
    teaching: 'A cranial nerve palsy on the right with weak limbs on the left is a crossed sign from the right pons. See [[anat.cranial-nerves]].',
  },
  {
    id: 'basilar', title: 'Both sides weak',
    vignette: 'A 62-year-old man had an hour of dizziness and double vision, then became drowsy. Both arms and both legs are now weak and his speech is badly slurred.',
    findings: make({ weakSide: 'both', weakPattern: 'equal', vision: 'diplopia', vertigo: true, speech: 'dysarthria' }),
    answer: { territory: 'brainstem', side: 'midline' },
    teaching: 'Weakness of both sides with double vision and slurred speech means the brainstem, where both motor pathways run side by side: a basilar artery pattern and a time-critical emergency.',
  },
  {
    id: 'left-cerebellar', title: 'Cannot stand, strength normal',
    vignette: 'A 58-year-old woman has sudden vertigo and vomiting and cannot stand without falling to her left. Her left hand overshoots on finger-to-nose testing and her left heel wanders down the shin. Strength and sensation are normal and there is no double vision.',
    findings: make({ ataxiaSide: 'left', vertigo: true }),
    answer: { territory: 'cerebellar', side: 'left' },
    teaching: 'Incoordination with normal strength is cerebellar, and the cerebellum controls its own side: left ataxia, left [[anat.cerebellum|cerebellum]]. Watch for drowsiness from swelling.',
  },
  {
    id: 'right-cerebellar', title: 'Slurred and clumsy',
    vignette: 'A 76-year-old man has uneven, slurred speech and a clumsy right arm and leg that are full strength. He walks with his feet wide apart and veers to the right.',
    findings: make({ ataxiaSide: 'right', speech: 'dysarthria' }),
    answer: { territory: 'cerebellar', side: 'right' },
    teaching: 'Same-side incoordination with slurred speech and normal strength localises to the right cerebellar hemisphere.',
  },
  {
    id: 'left-pca-thalamus', title: 'Field cut and numbness',
    vignette: 'A 69-year-old man cannot see to his right with either eye and his right arm and leg feel numb. Strength is normal, and he names objects and follows commands correctly.',
    findings: make({ vision: 'hemianopia-right', sensorySide: 'right' }),
    answer: { territory: 'pca', side: 'left' },
    teaching: 'A right field cut with right-sided numbness and normal strength fits the left PCA: occipital cortex plus the thalamus through its deep branches.',
  },
];

/** the model's limits, shown in the tool and listed in the simulation register */
export const MODEL_LIMITS: string[] = [
  'Language is assumed to be in the left hemisphere and neglect to come from the right. That is true for most people, not all.',
  'One lesion in a textbook territory. Real strokes cross borders, arteries vary between people, and several small strokes can occur together.',
  'The examination cannot tell a blocked artery from a bleed, or a stroke from a mimic such as low blood glucose. Imaging and a glucose check do that.',
  'No severity, time course, eye position, level of consciousness or stroke-scale score, and no treatment decisions of any kind.',
  'The points are teaching weights chosen to reproduce textbook patterns. They are not derived from patient data and have not been validated.',
];

export const SOURCE_IDS: string[] = ['src.openstax-ap2e'];

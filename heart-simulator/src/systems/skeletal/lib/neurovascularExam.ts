/**
 * Limb neurovascular exam trainer: scripted synthetic cases, a three-level classification and a score.
 *
 * Education only. Every case is invented. The trainer does not replace supervised examination or a local escalation
 * policy, and its labels ("intact", "at risk", "threatened") are teaching words, not a validated triage scale.
 *
 * THE MODEL (a deliberate simplification):
 *   - A limb has a fixed list of checks (pain, passive stretch, named pulses, capillary refill, color and
 *     temperature, sensation in named nerve territories, movement by named nerves).
 *   - A case is a list of time points. At each time point every check has a scripted finding carrying one flag:
 *     'ok' (normal, or cannot be assessed), 'soft' (abnormal, perfusion still present, no compartment sign) or
 *     'hard' (a sign of absent arterial inflow, a sign of compartment syndrome, or a deficit that is progressing).
 *   - classifyFlags: any 'hard' finding makes the limb "threatened"; otherwise any 'soft' finding makes it "at risk";
 *     otherwise it is "intact". Real limbs do not sort this cleanly.
 *   - scoreAttempt: marks out of 100 = completeness of the check + the judgment + the next step (constants below).
 */

export type Limb = 'arm' | 'leg';
export type CheckCategory = 'pain' | 'pulse' | 'perfusion' | 'sensation' | 'movement';
export type FindingFlag = 'ok' | 'soft' | 'hard';
export type LimbStatus = 'intact' | 'at-risk' | 'threatened';
export type ActionId = 'record-and-recheck' | 'recheck-after-splinting' | 'loosen-dressing' | 'urgent-senior-review';
export type ActionGrade = 'best' | 'reasonable' | 'not-best' | 'not-applicable' | 'unsafe';
export type InjurySite = 'upper-arm' | 'elbow' | 'wrist' | 'lower-leg' | 'ankle';
export type Dressing = 'splint' | 'cast';

// ── Constants ────────────────────────────────────────────────────────────────────────────────────────────────

/** Capillary refill commonly taught as normal, in seconds. Cut-offs vary and cold surroundings slow it. */
export const CRT_NORMAL_MAX_SECONDS = 2;
/** How long the pad is pressed before release, as commonly taught, in seconds. */
export const CRT_PRESS_SECONDS = 5;
/** Marks for checking every element (given in proportion to the share checked). */
export const POINTS_CHECKS = 40;
/** Marks for the right judgment (intact, at risk, threatened). */
export const POINTS_STATUS = 30;
/** Marks for calling the limb exactly one level worse than it is (over-caution). Calling it better earns nothing. */
export const POINTS_STATUS_OVER_BY_ONE = 15;
/** Marks for the best next step. */
export const POINTS_ACTION = 30;
/** Marks for a next step that is reasonable but not the best. */
export const POINTS_ACTION_REASONABLE = 15;
export const MAX_POINTS = POINTS_CHECKS + POINTS_STATUS + POINTS_ACTION;
/** localStorage key for the small practice record (best percentage per case). */
export const STORAGE_KEY = 'cardiosim.skeletal.neurovascularExam';

export const CATEGORY_ORDER: CheckCategory[] = ['pain', 'pulse', 'perfusion', 'sensation', 'movement'];
export const CATEGORY_LABEL: Record<CheckCategory, string> = {
  pain: 'Pain',
  pulse: 'Pulses',
  perfusion: 'Refill, color and temperature',
  sensation: 'Sensation',
  movement: 'Movement',
};

export const STATUS_ORDER: LimbStatus[] = ['intact', 'at-risk', 'threatened'];
export const STATUS_INFO: Record<LimbStatus, { label: string; meaning: string }> = {
  intact: {
    label: 'Intact',
    meaning: 'Every element is normal for this injury, or cannot be assessed for a stated reason. Intact now says nothing about an hour from now.',
  },
  'at-risk': {
    label: 'At risk',
    meaning: 'Something is abnormal (a nerve deficit, swelling under a dressing, a weaker pulse) but blood is reaching the limb and there is no sign of compartment syndrome.',
  },
  threatened: {
    label: 'Threatened',
    meaning: 'A sign that blood is not reaching the limb, a sign of compartment syndrome, or a deficit that is getting worse. Time-critical.',
  },
};

export const ACTION_ORDER: ActionId[] = ['record-and-recheck', 'recheck-after-splinting', 'loosen-dressing', 'urgent-senior-review'];
export const ACTION_INFO: Record<ActionId, { label: string; detail: string }> = {
  'record-and-recheck': {
    label: 'Record, report and re-check at the set interval',
    detail: 'Write down each element with the time, tell the clinician in charge, and repeat the full check on schedule.',
  },
  'recheck-after-splinting': {
    label: 'Splint, then repeat the full check straight away',
    detail: 'Immobilize the limb and compare every element with the record made before the splint.',
  },
  'loosen-dressing': {
    label: 'Loosen or split the dressing, splint or cast',
    detail: 'Release whatever is around the limb, all layers down to skin, then re-check.',
  },
  'urgent-senior-review': {
    label: 'Call for urgent senior review now',
    detail: 'Escalate immediately by the local route; do not wait for the next scheduled check.',
  },
};

export const GRADE_LABEL: Record<ActionGrade, string> = {
  best: 'Best next step',
  reasonable: 'Reasonable, but not the most important step',
  'not-best': 'Not the best step here',
  'not-applicable': 'Not possible here',
  unsafe: 'Unsafe: this delays what the limb needs',
};

// ── Checks ───────────────────────────────────────────────────────────────────────────────────────────────────

export interface NvCheck {
  id: string;
  limb: Limb;
  category: CheckCategory;
  label: string;
  /** how to do it, plain text */
  how: string;
  /** which vessel, nerve or process it tests; linked text */
  tests: string;
  /** the finding shown when the script has no entry for this check */
  normal: string;
}

const SKIN_NOTE = 'Pallor is harder to see in dark skin: look at the nail beds and palms or soles, and compare with the other side.';

export const NV_CHECKS: NvCheck[] = [
  // arm
  {
    id: 'arm.pain', limb: 'arm', category: 'pain', label: 'Pain',
    how: 'Ask where it hurts, how bad it is from 0 to 10, and whether it is better or worse than at the last check.',
    tests: 'Pain that is rising, or out of proportion to the injury, is the earliest warning of [[cond.compartment-syndrome]] and of a limb short of blood.',
    normal: 'Pain at the injury, in keeping with it, eased by support and pain relief. Not rising.',
  },
  {
    id: 'arm.passive-stretch', limb: 'arm', category: 'pain', label: 'Passive finger stretch',
    how: 'Ask the patient to relax, then gently straighten the fingers yourself.',
    tests: 'Straightening the fingers stretches the flexor muscles of the forearm. Severe pain on passive stretch suggests raised pressure in that muscle compartment ([[anat.fascia-and-compartments]]).',
    normal: 'Mild discomfort only; no sharp rise in forearm pain.',
  },
  {
    id: 'arm.pulse.brachial', limb: 'arm', category: 'pulse', label: 'Brachial pulse',
    how: 'Feel at the front of the elbow, on the inner side of the biceps tendon.',
    tests: 'Brachial artery: the single inflow to the forearm and hand. It crosses the front of the elbow.',
    normal: 'Present, good volume.',
  },
  {
    id: 'arm.pulse.radial', limb: 'arm', category: 'pulse', label: 'Radial pulse',
    how: 'Feel on the thumb side of the front of the wrist. Compare with the other arm.',
    tests: 'Radial artery. The radial and ulnar arteries join in arches in the palm, so one can often supply the hand when the other is injured.',
    normal: 'Present, good volume, equal to the other side.',
  },
  {
    id: 'arm.pulse.ulnar', limb: 'arm', category: 'pulse', label: 'Ulnar pulse',
    how: 'Feel on the little-finger side of the front of the wrist. It is often fainter than the radial pulse.',
    tests: 'Ulnar artery, the second supply to the hand.',
    normal: 'Present.',
  },
  {
    id: 'arm.crt', limb: 'arm', category: 'perfusion', label: 'Capillary refill',
    how: `Press a fingertip pad for about ${CRT_PRESS_SECONDS} seconds, let go and count until the color returns. Compare with the other hand.`,
    tests: `Skin blood flow at the far end of the limb ([[proc.capillary-refill-test]]). About ${CRT_NORMAL_MAX_SECONDS} seconds or less is commonly taught as normal; cut-offs vary and a cold room slows it.`,
    normal: `Color returns in about ${CRT_NORMAL_MAX_SECONDS} seconds, the same as the other hand.`,
  },
  {
    id: 'arm.color-temp', limb: 'arm', category: 'perfusion', label: 'Color and temperature',
    how: `Look at the hand and feel it with the back of your fingers, comparing sides. ${SKIN_NOTE}`,
    tests: 'A pale, cool hand points to poor arterial inflow. A dusky, swollen, warm hand points to blocked venous outflow, often from a tight dressing.',
    normal: 'Pink and warm, the same as the other hand.',
  },
  {
    id: 'arm.sens.median', limb: 'arm', category: 'sensation', label: 'Sensation: median nerve',
    how: 'Light touch on the pad of the index finger. Ask whether it feels the same as the other hand.',
    tests: 'Median nerve ([[anat.peripheral-nerves]]). It crosses the front of the elbow beside the brachial artery and passes through the carpal tunnel at the wrist.',
    normal: 'Normal light touch on the index finger pad.',
  },
  {
    id: 'arm.sens.ulnar', limb: 'arm', category: 'sensation', label: 'Sensation: ulnar nerve',
    how: 'Light touch on the pad of the little finger.',
    tests: 'Ulnar nerve, which passes behind the inner side of the elbow (the "funny bone").',
    normal: 'Normal light touch on the little finger pad.',
  },
  {
    id: 'arm.sens.radial', limb: 'arm', category: 'sensation', label: 'Sensation: radial nerve',
    how: 'Light touch on the back of the hand, in the web between thumb and index finger.',
    tests: 'Radial nerve (its superficial branch). The nerve spirals around the back of the shaft of the humerus.',
    normal: 'Normal light touch on the back of the thumb web.',
  },
  {
    id: 'arm.move.median', limb: 'arm', category: 'movement', label: 'Movement: median nerve',
    how: 'Ask for an "OK" ring: the tip of the thumb touching the tip of the index finger.',
    tests: 'Median nerve and its anterior interosseous branch, which bends the end joints of the thumb and index finger.',
    normal: 'Makes a round "OK" ring.',
  },
  {
    id: 'arm.move.ulnar', limb: 'arm', category: 'movement', label: 'Movement: ulnar nerve',
    how: 'Ask the patient to spread the fingers apart and hold them against light pressure.',
    tests: 'Ulnar nerve, which works most of the small muscles of the hand.',
    normal: 'Spreads the fingers and holds them against light pressure.',
  },
  {
    id: 'arm.move.radial', limb: 'arm', category: 'movement', label: 'Movement: radial nerve',
    how: 'Ask for a "thumbs up" and for the wrist and fingers to be lifted back.',
    tests: 'Radial nerve and its posterior interosseous branch, which work the muscles that lift the wrist, fingers and thumb. Loss gives a wrist drop.',
    normal: 'Lifts the thumb, and lifts the wrist and fingers as far as the injury allows.',
  },
  // leg
  {
    id: 'leg.pain', limb: 'leg', category: 'pain', label: 'Pain',
    how: 'Ask where it hurts, how bad it is from 0 to 10, and whether it is better or worse than at the last check.',
    tests: 'Pain that is rising, or out of proportion to the injury, is the earliest warning of [[cond.compartment-syndrome]] and of a limb short of blood.',
    normal: 'Pain at the injury, in keeping with it, eased by support and pain relief. Not rising.',
  },
  {
    id: 'leg.passive-stretch', limb: 'leg', category: 'pain', label: 'Passive toe stretch',
    how: 'Ask the patient to relax, then gently bend the toes down and up yourself.',
    tests: 'Bending the toes down stretches the muscles at the front of the shin (anterior compartment); pulling them up stretches the deep muscles of the calf. Severe pain suggests raised pressure in that compartment ([[anat.fascia-and-compartments]]).',
    normal: 'Mild discomfort only; no sharp rise in pain in the shin or calf.',
  },
  {
    id: 'leg.pulse.popliteal', limb: 'leg', category: 'pulse', label: 'Popliteal pulse',
    how: 'Feel deep behind the knee with the knee slightly bent. It is hard to find even in a healthy leg.',
    tests: 'Popliteal artery, the single inflow to the lower leg. It is held close to the back of the knee joint.',
    normal: 'Present.',
  },
  {
    id: 'leg.pulse.dorsalis-pedis', limb: 'leg', category: 'pulse', label: 'Dorsalis pedis pulse',
    how: 'Feel on the top of the foot, just to the outer side of the big-toe tendon. Compare with the other foot.',
    tests: 'Dorsalis pedis artery, the continuation of the anterior tibial artery. A minority of healthy people have no palpable pulse here, which is why both feet are compared.',
    normal: 'Present, good volume, equal to the other side.',
  },
  {
    id: 'leg.pulse.posterior-tibial', limb: 'leg', category: 'pulse', label: 'Posterior tibial pulse',
    how: 'Feel just behind the bony bump on the inner side of the ankle (the medial malleolus).',
    tests: 'Posterior tibial artery, which runs behind the medial malleolus with the tibial nerve.',
    normal: 'Present, equal to the other side.',
  },
  {
    id: 'leg.crt', limb: 'leg', category: 'perfusion', label: 'Capillary refill',
    how: `Press the pad of the big toe for about ${CRT_PRESS_SECONDS} seconds, let go and count until the color returns. Compare with the other foot.`,
    tests: `Skin blood flow at the far end of the limb ([[proc.capillary-refill-test]]). About ${CRT_NORMAL_MAX_SECONDS} seconds or less is commonly taught as normal; cut-offs vary and a cold room slows it.`,
    normal: `Color returns in about ${CRT_NORMAL_MAX_SECONDS} seconds, the same as the other foot.`,
  },
  {
    id: 'leg.color-temp', limb: 'leg', category: 'perfusion', label: 'Color and temperature',
    how: `Look at the foot and feel it with the back of your fingers, comparing sides. ${SKIN_NOTE}`,
    tests: 'A pale, cool or mottled foot points to poor arterial inflow. A dusky, swollen, warm foot points to blocked venous outflow, often from a tight dressing.',
    normal: 'Pink and warm, the same as the other foot.',
  },
  {
    id: 'leg.sens.deep-peroneal', limb: 'leg', category: 'sensation', label: 'Sensation: deep peroneal nerve',
    how: 'Light touch in the web between the big toe and the second toe.',
    tests: 'Deep peroneal (fibular) nerve, which runs through the anterior compartment of the leg ([[anat.peripheral-nerves]]). Numbness here can be an early sign of pressure in that compartment.',
    normal: 'Normal light touch in the first web space.',
  },
  {
    id: 'leg.sens.superficial-peroneal', limb: 'leg', category: 'sensation', label: 'Sensation: superficial peroneal nerve',
    how: 'Light touch across the top of the foot.',
    tests: 'Superficial peroneal (fibular) nerve, a branch of the common peroneal nerve, which winds around the neck of the fibula just under the skin.',
    normal: 'Normal light touch on the top of the foot.',
  },
  {
    id: 'leg.sens.tibial', limb: 'leg', category: 'sensation', label: 'Sensation: tibial nerve',
    how: 'Light touch on the sole of the foot.',
    tests: 'Tibial nerve, which runs down the back of the leg and behind the medial malleolus.',
    normal: 'Normal light touch on the sole.',
  },
  {
    id: 'leg.move.peroneal', limb: 'leg', category: 'movement', label: 'Movement: peroneal nerve',
    how: 'Ask the patient to pull the big toe and the ankle up toward the shin.',
    tests: 'Deep peroneal nerve, which works the muscles at the front of the shin. Loss gives a foot drop.',
    normal: 'Pulls the big toe and ankle up as far as the injury allows.',
  },
  {
    id: 'leg.move.tibial', limb: 'leg', category: 'movement', label: 'Movement: tibial nerve',
    how: 'Ask the patient to push the foot down and curl the toes.',
    tests: 'Tibial nerve, which works the calf muscles and the muscles that curl the toes.',
    normal: 'Pushes the foot down and curls the toes as far as the injury allows.',
  },
];

export const CHECK_BY_ID: Record<string, NvCheck> = NV_CHECKS.reduce((acc, c) => { acc[c.id] = c; return acc; }, {} as Record<string, NvCheck>);

/** The checks for one limb, in category order */
export function checksFor(limb: Limb): NvCheck[] {
  const list = NV_CHECKS.filter((c) => c.limb === limb);
  return list.slice().sort((a, b) => CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) || list.indexOf(a) - list.indexOf(b));
}

// ── Cases ────────────────────────────────────────────────────────────────────────────────────────────────────

export interface ScriptedFinding {
  text: string;
  flag: FindingFlag;
  /** which nerve, vessel or process the finding points to; linked text. Required for soft and hard findings. */
  pointsTo?: string;
}

export interface NvPhase {
  id: string;
  /** the time point, e.g. "Two hours after the cast" */
  when: string;
  /** what has happened since the last time point */
  context: string;
  /** what is around the limb now */
  dressing: Dressing | null;
  /** scripted findings by check id; a check with no entry shows its normal finding */
  findings: Record<string, ScriptedFinding>;
  status: LimbStatus;
  /** why the limb is in that status; linked text */
  why: string;
  bestAction: ActionId;
  /** steps that are sensible but not the most important */
  acceptable: ActionId[];
  /** why that step; linked text */
  actionWhy: string;
  /** linked text */
  teaching: string[];
}

export interface NvCase {
  id: string;
  title: string;
  limb: Limb;
  site: InjurySite;
  /** linked text */
  vignette: string;
  phases: NvPhase[];
}

const PULSES_PERSIST =
  'Why the pulses are still there: flow through muscle stops once the pressure inside the compartment rises above the pressure in the capillaries and small veins. That is far lower than the pressure in the main arteries, which pass through the compartment and go on pulsing at the foot. A present pulse and a normal refill do not rule out [[cond.compartment-syndrome]]; an absent pulse is a very late sign, or points to an injured artery instead.';

export const NV_CASES: NvCase[] = [
  {
    id: 'wrist-cast-swelling',
    title: 'Swelling inside a wrist cast',
    limb: 'arm',
    site: 'wrist',
    vignette: 'A 58-year-old fell onto an outstretched hand. The wrist is swollen and deformed and the skin is intact: a [[cond.distal-radius-fracture]] is suspected.',
    phases: [
      {
        id: 'arrival', when: 'On arrival, before splinting', context: 'Nothing is on the arm yet. A splint is about to be applied.', dressing: null,
        findings: {},
        status: 'intact',
        why: 'Every element is normal for an injured wrist: the pain fits the injury, the pulses and refill are normal, and sensation and movement are intact in all three nerve territories.',
        bestAction: 'recheck-after-splinting', acceptable: [],
        actionWhy: 'A baseline taken before [[proc.splinting]] only earns its keep when the check is repeated straight afterwards: a splint, or the handling needed to apply it, can itself press on a nerve or vessel.',
        teaching: [
          'Record each element separately with the time ("radial pulse present, refill 2 s, median, ulnar and radial sensation and movement intact"), not a single phrase such as "neurovascularly intact". See [[proc.limb-neurovascular-assessment]].',
          'Always compare with the uninjured limb: it is the patient\'s own normal.',
        ],
      },
      {
        id: 'cast-2h', when: 'Two hours after a below-elbow plaster cast', context: 'The fracture was manipulated and a full cast applied. The patient presses the call bell.', dressing: 'cast',
        findings: {
          'arm.pain': { text: 'The pain had been settling. Over the last half hour a tight, throbbing ache has built up under the cast: about 6 out of 10.', flag: 'soft', pointsTo: 'Swelling with no room to expand inside a rigid cast.' },
          'arm.pulse.radial': { text: 'Covered by the cast, so it cannot be felt. Say so in the record and rely on the other elements.', flag: 'ok' },
          'arm.pulse.ulnar': { text: 'Covered by the cast, so it cannot be felt.', flag: 'ok' },
          'arm.crt': { text: 'About 3 seconds: slower than before the cast and slower than the other hand.', flag: 'soft', pointsTo: 'Reduced skin blood flow in the fingers.' },
          'arm.color-temp': { text: 'Fingers swollen and slightly dusky (bluish), still warm.', flag: 'soft', pointsTo: 'Venous outflow squeezed by the cast: blood gets in but struggles to get out.' },
          'arm.sens.median': { text: 'Tingling over the pads of the thumb, index and middle fingers. Light touch is still felt.', flag: 'soft', pointsTo: 'Median nerve, squeezed in the carpal tunnel by swelling under the cast.' },
        },
        status: 'at-risk',
        why: 'New tingling in the median nerve territory, slower refill and swollen, dusky fingers are all new since the cast went on. Blood is still reaching the hand (warm, refill present) and there is no sign of compartment syndrome: pain is moderate and passive finger stretch is not severely painful.',
        bestAction: 'loosen-dressing', acceptable: ['urgent-senior-review'],
        actionWhy: 'The cause is the cast, so the cast has to be released now, following local policy ([[proc.casting]]). It is split along its whole length and the padding is cut down to skin, because one uncut layer can still constrict. Tell the clinician in charge, re-check within minutes, and treat the limb as threatened if the findings do not settle quickly.',
        teaching: [
          'A pulse hidden by a cast is "not assessable", not "normal". The other elements carry the check.',
          'Tingling is the patient reporting a nerve in trouble before any numbness can be found. Ask about it every time.',
        ],
      },
      {
        id: 'cast-split', when: 'Twenty minutes after the cast was split to skin', context: 'The cast and padding were cut along their full length and eased apart. The arm is supported.', dressing: 'cast',
        findings: {
          'arm.pain': { text: 'The tight ache has gone. Pain at the wrist is about 3 out of 10.', flag: 'ok' },
          'arm.pulse.radial': { text: 'Now felt through the split in the cast: present, good volume.', flag: 'ok' },
          'arm.color-temp': { text: 'Fingers pink and warm; still a little swollen.', flag: 'ok' },
          'arm.sens.median': { text: 'The tingling has faded. Light touch is normal on the index finger pad.', flag: 'ok' },
        },
        status: 'intact',
        why: 'Every abnormal finding returned to the baseline once the constriction was released, which also confirms the cast was the cause.',
        bestAction: 'record-and-recheck', acceptable: [],
        actionWhy: 'Record what was found, what was done and how the limb responded, and keep to timed re-checks: swelling goes on rising over the first day or two after a fracture.',
        teaching: [
          'The response to an intervention is itself a finding. Findings that do not improve after a dressing is released need urgent review.',
        ],
      },
    ],
  },
  {
    id: 'elbow-dislocation-pulseless',
    title: 'Deformed elbow with a cold hand',
    limb: 'arm',
    site: 'elbow',
    vignette: 'A 34-year-old fell from a climbing wall onto an outstretched arm. The elbow is grossly deformed and held bent: a [[cond.dislocation]] is suspected. The skin is intact.',
    phases: [
      {
        id: 'arrival', when: 'On arrival', context: 'The arm is supported on a pillow in the position it was found.', dressing: null,
        findings: {
          'arm.pain': { text: 'Severe pain at the elbow, 9 out of 10, as expected for this injury.', flag: 'ok' },
          'arm.pulse.brachial': { text: 'Present above the deformity.', flag: 'ok' },
          'arm.pulse.radial': { text: 'Absent. Felt for a full 10 seconds and compared with the other wrist.', flag: 'hard', pointsTo: 'Brachial artery, which crosses the front of the elbow and can be kinked, stretched or torn when the joint dislocates.' },
          'arm.pulse.ulnar': { text: 'Absent.', flag: 'hard', pointsTo: 'Brachial artery: both wrist pulses are lost, so the problem is above the point where it divides.' },
          'arm.crt': { text: 'About 5 seconds.', flag: 'hard', pointsTo: 'Poor arterial inflow to the hand.' },
          'arm.color-temp': { text: 'Hand pale and cool compared with the other side.', flag: 'hard', pointsTo: 'Poor arterial inflow to the hand.' },
          'arm.sens.median': { text: 'Tingling and reduced light touch on the index finger pad.', flag: 'soft', pointsTo: 'Median nerve, which crosses the front of the elbow beside the brachial artery.' },
        },
        status: 'threatened',
        why: 'No pulse at the wrist with a pale, cool hand and slow refill means blood is not reaching the hand. See [[find.distal-neurovascular-compromise]].',
        bestAction: 'urgent-senior-review', acceptable: [],
        actionWhy: 'This is time-critical. The joint needs to be put back by a trained clinician ([[proc.closed-reduction]]), which often restores flow, and the artery may need imaging or repair. Splinting it as it lies and re-checking later loses time the hand does not have.',
        teaching: [
          'Feeling the brachial pulse as well as the wrist pulses shows where the flow stops: present above the injury, absent below it.',
          'Who may realign a pulseless limb, and when, depends on training and local protocol.',
        ],
      },
      {
        id: 'after-reduction', when: 'Ten minutes after reduction and an above-elbow splint', context: 'A senior clinician reduced the elbow under sedation and applied a padded splint.', dressing: 'splint',
        findings: {
          'arm.pain': { text: 'Much easier: 4 out of 10.', flag: 'ok' },
          'arm.pulse.radial': { text: 'Present, but weaker than at the other wrist.', flag: 'soft', pointsTo: 'Brachial artery: flow is back, but a stretched artery can be damaged on the inside and clot later.' },
          'arm.sens.median': { text: 'Tingling on the index finger pad continues; no worse than before the reduction.', flag: 'soft', pointsTo: 'Median nerve, stretched across the front of the elbow at the time of injury.' },
        },
        status: 'at-risk',
        why: 'The hand is pink and warm with a normal refill, which is the response hoped for. Two findings remain: the radial pulse is weaker than the other side and the median nerve tingling persists.',
        bestAction: 'record-and-recheck', acceptable: ['urgent-senior-review'],
        actionWhy: 'Record both findings, report them to the team that reduced the joint, and repeat the check at short intervals. A pulse that returns does not prove the artery is undamaged, and a nerve deficit that gets worse after a reduction needs urgent review.',
        teaching: [
          'Document the check before and after every reduction, splint or cast: the comparison is what shows whether the intervention helped or harmed.',
        ],
      },
    ],
  },
  {
    id: 'humeral-shaft-wrist-drop',
    title: 'Upper-arm fracture with a wrist drop',
    limb: 'arm',
    site: 'upper-arm',
    vignette: 'A 45-year-old cyclist was thrown onto the road. The middle of the upper arm is swollen, bruised and bent; the skin is intact. See [[cond.fracture]].',
    phases: [
      {
        id: 'arrival', when: 'On arrival, before splinting', context: 'The patient is cradling the arm against the chest.', dressing: null,
        findings: {
          'arm.sens.radial': { text: 'Numb on the back of the hand between the thumb and index finger.', flag: 'soft', pointsTo: 'Radial nerve, which spirals around the back of the shaft of the humerus in contact with the bone.' },
          'arm.move.radial': { text: 'Cannot lift the wrist, fingers or thumb: the hand hangs down (wrist drop).', flag: 'soft', pointsTo: 'Radial nerve at the shaft of the humerus: the muscles that lift the wrist and fingers are supplied below the fracture.' },
        },
        status: 'at-risk',
        why: 'Pulses, refill, color and warmth are normal, so blood supply is not the problem. There is a radial nerve deficit that was present from the injury. In this trainer a stable nerve deficit with good perfusion counts as "at risk".',
        bestAction: 'recheck-after-splinting', acceptable: ['urgent-senior-review'],
        actionWhy: 'The deficit must be recorded before anyone handles the arm, then the arm is splinted and the whole check repeated straight away, so that a change caused by the splint can be told apart from the injury itself. The clinician in charge needs to know about the nerve.',
        teaching: [
          'The "OK" ring and finger spreading still work here: testing each nerve separately is what localizes the problem to the radial nerve.',
        ],
      },
      {
        id: 'after-splint', when: 'Fifteen minutes after splinting', context: 'The arm is in a padded splint and sling.', dressing: 'splint',
        findings: {
          'arm.pain': { text: 'Easier with the arm supported: 4 out of 10.', flag: 'ok' },
          'arm.sens.radial': { text: 'Still numb on the back of the thumb web; the same as before the splint.', flag: 'soft', pointsTo: 'Radial nerve at the shaft of the humerus.' },
          'arm.move.radial': { text: 'Wrist drop unchanged.', flag: 'soft', pointsTo: 'Radial nerve at the shaft of the humerus.' },
        },
        status: 'at-risk',
        why: 'Nothing has changed since the splint: perfusion is normal and the radial nerve deficit is exactly as recorded on arrival.',
        bestAction: 'record-and-recheck', acceptable: ['urgent-senior-review'],
        actionWhy: 'An unchanged deficit is recorded, reported and followed with timed re-checks. Because it was written down before the splint, everyone knows the splint did not cause it.',
        teaching: [
          'A deficit that appears or worsens after splinting or manipulation is a different and more urgent problem than one present from the start.',
        ],
      },
    ],
  },
  {
    id: 'tibia-compartment-syndrome',
    title: 'Rising pain after a shin fracture',
    limb: 'leg',
    site: 'lower-leg',
    vignette: 'A 24-year-old footballer has a closed fracture of the shaft of the tibia after a tackle. The lower leg is swollen. See [[cond.fracture]].',
    phases: [
      {
        id: 'arrival', when: 'On arrival, before splinting', context: 'The leg is supported on a pillow.', dressing: null,
        findings: {},
        status: 'intact',
        why: 'Every element is normal for this injury. The injury itself is the warning: a fracture of the tibial shaft is the classic setting for [[cond.compartment-syndrome]], so "intact now" needs frequent re-checks.',
        bestAction: 'recheck-after-splinting', acceptable: [],
        actionWhy: 'Splint the leg, then repeat the whole check straight away and keep repeating it at the set interval.',
        teaching: [
          'Tell the patient what to report: pain that is climbing, tingling, numbness or a dressing that feels tight.',
        ],
      },
      {
        id: 'splint-3h', when: 'Three hours after an above-knee splint and bandage', context: 'Pain relief has been given twice. The patient is distressed and asking for more.', dressing: 'splint',
        findings: {
          'leg.pain': { text: 'Climbing despite pain relief and a well-supported leg: now 9 out of 10, deep and bursting, far worse than an hour ago.', flag: 'hard', pointsTo: 'Muscle short of blood inside a closed compartment: pain out of proportion to the injury is the earliest sign of [[cond.compartment-syndrome]].' },
          'leg.passive-stretch': { text: 'Gently bending the big toe down causes severe pain in the front of the shin.', flag: 'hard', pointsTo: 'Anterior compartment of the leg: bending the toes down stretches its muscles ([[anat.fascia-and-compartments]]).' },
          'leg.color-temp': { text: 'Foot pink and warm. The shin at the edge of the bandage feels tense and hard.', flag: 'soft', pointsTo: 'Swelling under pressure inside the compartments of the leg.' },
          'leg.sens.deep-peroneal': { text: 'Reduced light touch in the web between the big and second toes.', flag: 'soft', pointsTo: 'Deep peroneal nerve, which runs through the anterior compartment.' },
        },
        status: 'threatened',
        why: 'Pain out of proportion and rising, with severe pain on passive stretch, means compartment syndrome until proven otherwise. The normal pulses, refill and color do not lower the concern.',
        bestAction: 'urgent-senior-review', acceptable: ['loosen-dressing'],
        actionWhy: 'Two things happen together: the bandage and splint are released down to skin with the leg kept level with the heart rather than raised high, and urgent senior or surgical review is called now. Releasing the dressing and waiting to see is not enough once passive stretch is this painful. The treatment is surgical release of the compartments; a pressure measurement ([[proc.compartment-pressure-measurement]]) may be used when the picture is unclear.',
        teaching: [
          PULSES_PERSIST,
          'The old list of "Ps" (pain, pallor, pulselessness, tingling, paralysis) mixes early and late signs. Waiting for all of them means waiting for muscle to die.',
        ],
      },
      {
        id: 'after-release', when: 'Fifteen minutes after the dressings were split to skin', context: 'The splint and bandage are open along their length. The surgical team has been called.', dressing: 'splint',
        findings: {
          'leg.pain': { text: 'No better: still 9 out of 10.', flag: 'hard', pointsTo: 'Muscle short of blood inside a closed compartment; releasing the dressing has not relieved it.' },
          'leg.passive-stretch': { text: 'Severe pain in the front of the shin when the big toe is bent down, as before.', flag: 'hard', pointsTo: 'Anterior compartment of the leg.' },
          'leg.color-temp': { text: 'Foot pink and warm. The shin still feels tense and hard.', flag: 'soft', pointsTo: 'Swelling under pressure inside the compartments of the leg.' },
          'leg.sens.deep-peroneal': { text: 'Now no feeling at all in the web between the big and second toes.', flag: 'hard', pointsTo: 'Deep peroneal nerve in the anterior compartment: the deficit is progressing.' },
          'leg.move.peroneal': { text: 'Weak: the big toe barely lifts. This is new.', flag: 'hard', pointsTo: 'Deep peroneal nerve and the anterior compartment muscles it supplies: a new motor deficit.' },
        },
        status: 'threatened',
        why: 'Releasing the dressing did not help and the nerve findings are getting worse: numbness is now complete and weakness is new. The pulses are still present.',
        bestAction: 'urgent-senior-review', acceptable: [],
        actionWhy: 'The limb needs the surgical team at the bedside now. If they have been called and have not come, escalate again by the local route and say plainly that the findings are progressing.',
        teaching: [
          PULSES_PERSIST,
          'Weakness and numbness are late compared with pain. Each re-check should be compared with the last one, not judged on its own.',
        ],
      },
    ],
  },
  {
    id: 'ankle-fracture-dislocation',
    title: 'Deformed ankle with a white foot',
    limb: 'leg',
    site: 'ankle',
    vignette: 'A 67-year-old slipped on ice. The ankle is grossly deformed with the foot pointing outward, and there is no wound: an [[cond.ankle-fracture]] with dislocation is suspected.',
    phases: [
      {
        id: 'arrival', when: 'On arrival', context: 'The leg is supported as found.', dressing: null,
        findings: {
          'leg.pain': { text: 'Severe pain at the ankle, 8 out of 10, as expected for this injury.', flag: 'ok' },
          'leg.pulse.dorsalis-pedis': { text: 'Absent. Present in the other foot.', flag: 'hard', pointsTo: 'Anterior tibial artery, kinked or stretched across the displaced ankle.' },
          'leg.pulse.posterior-tibial': { text: 'Absent. Present at the other ankle.', flag: 'hard', pointsTo: 'Posterior tibial artery, kinked or stretched behind the displaced ankle.' },
          'leg.crt': { text: 'About 5 seconds.', flag: 'hard', pointsTo: 'Poor arterial inflow to the foot.' },
          'leg.color-temp': { text: 'Foot pale, cool and mottled. The skin over the inner ankle bone is stretched white over the bone.', flag: 'hard', pointsTo: 'Poor arterial inflow to the foot, and skin so stretched over bone that its own blood supply is cut off.' },
          'leg.sens.tibial': { text: 'Reduced light touch on the sole.', flag: 'soft', pointsTo: 'Tibial nerve, which passes behind the medial malleolus with the posterior tibial artery.' },
        },
        status: 'threatened',
        why: 'No foot pulses, a pale, cool, mottled foot and slow refill mean blood is not reaching the foot. The stretched, white skin is also about to break down.',
        bestAction: 'urgent-senior-review', acceptable: [],
        actionWhy: 'The ankle needs prompt realignment by someone trained to do it ([[proc.closed-reduction]]), both to restore blood flow and to save the skin. Who may do that, and whether it waits for imaging, depends on training and local protocol; the escalation does not wait.',
        teaching: [
          'The popliteal pulse behind the knee is present: the supply is blocked at the ankle, not higher up.',
          'A threatened limb in a patient with other injuries is still found by the same check, done after life-threatening problems are dealt with.',
        ],
      },
      {
        id: 'after-realignment', when: 'Five minutes after realignment and a below-knee splint', context: 'The ankle was realigned with pain relief and held in a padded splint with the toes left visible.', dressing: 'splint',
        findings: {
          'leg.pain': { text: 'Easier: 5 out of 10.', flag: 'ok' },
          'leg.pulse.dorsalis-pedis': { text: 'Present, equal to the other foot. Felt through a gap left in the padding.', flag: 'ok' },
          'leg.pulse.posterior-tibial': { text: 'Present.', flag: 'ok' },
          'leg.color-temp': { text: 'Pink and warming up. The skin over the inner ankle bone has its color back.', flag: 'ok' },
          'leg.sens.tibial': { text: 'Normal light touch on the sole.', flag: 'ok' },
        },
        status: 'intact',
        why: 'The pulses, color, warmth, refill and sensation have all returned to normal after realignment.',
        bestAction: 'record-and-recheck', acceptable: [],
        actionWhy: 'Record the findings before and after the realignment with their times, report them, and keep re-checking: swelling under the new splint can undo the improvement.',
        teaching: [
          'Leaving the toes visible, and a way to reach a pulse, makes every later check possible.',
        ],
      },
    ],
  },
  {
    id: 'cast-peroneal-nerve',
    title: 'A foot that catches, the day after a cast',
    limb: 'leg',
    site: 'ankle',
    vignette: 'A 39-year-old had a below-knee cast applied yesterday for a stable [[cond.ankle-fracture]]. Today the top of the foot feels "dead" and the toes catch on the floor when moving with crutches.',
    phases: [
      {
        id: 'return', when: 'The day after a below-knee cast', context: 'The cast is intact. Its upper edge sits just below the knee.', dressing: 'cast',
        findings: {
          'leg.pain': { text: 'Pain at the ankle is mild, 3 out of 10. There is a separate sore spot where the top edge of the cast presses on the outer side of the leg just below the knee.', flag: 'soft', pointsTo: 'Common peroneal nerve at the neck of the fibula, where it lies just under the skin and a cast edge can press on it.' },
          'leg.pulse.dorsalis-pedis': { text: 'Covered by the cast, so it cannot be felt. Say so in the record.', flag: 'ok' },
          'leg.pulse.posterior-tibial': { text: 'Covered by the cast, so it cannot be felt.', flag: 'ok' },
          'leg.sens.deep-peroneal': { text: 'Reduced light touch in the web between the big and second toes.', flag: 'soft', pointsTo: 'Deep peroneal nerve, a branch of the common peroneal nerve.' },
          'leg.sens.superficial-peroneal': { text: 'Reduced light touch over the part of the top of the foot that shows beyond the cast.', flag: 'soft', pointsTo: 'Superficial peroneal nerve, the other branch of the common peroneal nerve.' },
          'leg.move.peroneal': { text: 'Weak: struggles to pull the big toe up (an early foot drop).', flag: 'soft', pointsTo: 'Common peroneal nerve: both of its branches are affected, so the pressure is above where it divides, at the neck of the fibula.' },
        },
        status: 'at-risk',
        why: 'The toes are pink and warm with a normal refill, pain is mild and passive toe stretch is not painful, so neither blood supply nor compartment pressure explains this. The pattern is one nerve, the common peroneal, pressed at a known pressure point by the cast edge.',
        bestAction: 'loosen-dressing', acceptable: ['urgent-senior-review'],
        actionWhy: 'The pressure has to come off the nerve today: the cast is trimmed, split or replaced following local policy ([[proc.casting]]) and the clinician responsible is told. Nerve pressure injuries often recover when relieved early; left alone, a foot drop can become permanent.',
        teaching: [
          'Sole sensation and pushing the foot down are normal: the tibial nerve is spared, which localizes the problem to the peroneal side.',
          'Not every abnormal check is an emergency of blood supply. Naming the nerve points to where the pressure is.',
        ],
      },
      {
        id: 'after-trim', when: 'Thirty minutes after the cast edge was trimmed and padded', context: 'The upper edge of the cast now sits clear of the outer side of the knee.', dressing: 'cast',
        findings: {
          'leg.pain': { text: 'Mild pain at the ankle, 3 out of 10. The sore spot below the knee has eased.', flag: 'ok' },
          'leg.pulse.dorsalis-pedis': { text: 'Covered by the cast, so it cannot be felt.', flag: 'ok' },
          'leg.pulse.posterior-tibial': { text: 'Covered by the cast, so it cannot be felt.', flag: 'ok' },
          'leg.sens.deep-peroneal': { text: 'Pins and needles in the first web space; light touch still reduced.', flag: 'soft', pointsTo: 'Deep peroneal nerve, beginning to recover.' },
          'leg.sens.superficial-peroneal': { text: 'Pins and needles over the top of the foot; light touch still reduced.', flag: 'soft', pointsTo: 'Superficial peroneal nerve, beginning to recover.' },
          'leg.move.peroneal': { text: 'Still weak when pulling the big toe up; no worse.', flag: 'soft', pointsTo: 'Common peroneal nerve: a pressed nerve can take days to weeks to recover, or longer.' },
        },
        status: 'at-risk',
        why: 'The cause has been removed and nothing is worse, but the nerve has not yet recovered: sensation is still reduced and the toe is still weak.',
        bestAction: 'record-and-recheck', acceptable: ['urgent-senior-review'],
        actionWhy: 'Record the deficit and what was done, make sure the responsible clinician knows, and arrange timed re-checks and follow-up so that a failure to recover is noticed.',
        teaching: [
          'Pins and needles returning to a numb area is usually a sign of recovery, but it is recorded and followed, not assumed.',
        ],
      },
    ],
  },
];

export const CASE_BY_ID: Record<string, NvCase> = NV_CASES.reduce((acc, c) => { acc[c.id] = c; return acc; }, {} as Record<string, NvCase>);

// ── Logic ────────────────────────────────────────────────────────────────────────────────────────────────────

const FLAG_RANK: Record<FindingFlag, number> = { ok: 0, soft: 1, hard: 2 };

/** The finding for one check at one time point: the scripted entry, or the check's normal finding */
export function findingFor(c: NvCase, phaseIndex: number, checkId: string): ScriptedFinding {
  const phase = c.phases[phaseIndex];
  const scripted = phase ? phase.findings[checkId] : undefined;
  if (scripted) return scripted;
  const check = CHECK_BY_ID[checkId];
  return { text: check ? check.normal : '', flag: 'ok' };
}

/** Ids of the checks whose finding is abnormal (soft or hard) at a time point, in check order */
export function abnormalChecks(c: NvCase, phaseIndex: number): string[] {
  return checksFor(c.limb).map((k) => k.id).filter((id) => findingFor(c, phaseIndex, id).flag !== 'ok');
}

/** Any hard finding: threatened. Otherwise any soft finding: at risk. Otherwise intact. */
export function classifyFlags(flags: FindingFlag[]): LimbStatus {
  if (flags.indexOf('hard') >= 0) return 'threatened';
  if (flags.indexOf('soft') >= 0) return 'at-risk';
  return 'intact';
}

export function classifyPhase(c: NvCase, phaseIndex: number): LimbStatus {
  return classifyFlags(checksFor(c.limb).map((k) => findingFor(c, phaseIndex, k.id).flag));
}

export type ChangeDirection = 'worse' | 'better' | 'changed';
export interface FindingChange { checkId: string; direction: ChangeDirection; before: string; after: string }

/** What differs from the previous time point (empty for the first) */
export function changesSince(c: NvCase, phaseIndex: number): FindingChange[] {
  if (phaseIndex <= 0 || phaseIndex >= c.phases.length) return [];
  const out: FindingChange[] = [];
  checksFor(c.limb).forEach((k) => {
    const before = findingFor(c, phaseIndex - 1, k.id);
    const after = findingFor(c, phaseIndex, k.id);
    if (before.text === after.text && before.flag === after.flag) return;
    const d = FLAG_RANK[after.flag] - FLAG_RANK[before.flag];
    out.push({ checkId: k.id, direction: d > 0 ? 'worse' : d < 0 ? 'better' : 'changed', before: before.text, after: after.text });
  });
  return out;
}

export function gradeAction(phase: NvPhase, action: ActionId): ActionGrade {
  if (action === phase.bestAction) return 'best';
  if (phase.acceptable.indexOf(action) >= 0) return 'reasonable';
  if (action === 'loosen-dressing' && phase.dressing === null) return 'not-applicable';
  if (phase.status === 'threatened') return 'unsafe';
  // an abnormal limb left with only routine re-checks, when something should be done first
  if (phase.status === 'at-risk' && action === 'record-and-recheck') return 'unsafe';
  return 'not-best';
}

export type StatusError = 'under' | 'over' | null;

export interface AttemptResult {
  checked: number;
  total: number;
  /** abnormal checks the learner did not open */
  missedAbnormal: string[];
  /** categories with no check opened at all */
  missedCategories: CheckCategory[];
  statusChosen: LimbStatus;
  statusCorrect: boolean;
  /** 'under' = called the limb better than it is (the dangerous error) */
  statusError: StatusError;
  actionChosen: ActionId;
  actionGrade: ActionGrade;
  checkPoints: number;
  statusPoints: number;
  actionPoints: number;
  points: number;
  maxPoints: number;
}

export function scoreAttempt(c: NvCase, phaseIndex: number, checkedIds: string[], status: LimbStatus, action: ActionId): AttemptResult {
  const phase = c.phases[phaseIndex];
  const checks = checksFor(c.limb);
  const opened = checks.filter((k) => checkedIds.indexOf(k.id) >= 0);
  const missedAbnormal = abnormalChecks(c, phaseIndex).filter((id) => checkedIds.indexOf(id) < 0);
  const missedCategories = CATEGORY_ORDER.filter((cat) => opened.every((k) => k.category !== cat));
  const diff = STATUS_ORDER.indexOf(status) - STATUS_ORDER.indexOf(phase.status);
  const statusPoints = diff === 0 ? POINTS_STATUS : diff === 1 ? POINTS_STATUS_OVER_BY_ONE : 0;
  const actionGrade = gradeAction(phase, action);
  const actionPoints = actionGrade === 'best' ? POINTS_ACTION : actionGrade === 'reasonable' ? POINTS_ACTION_REASONABLE : 0;
  const checkPoints = Math.round((POINTS_CHECKS * opened.length) / checks.length);
  return {
    checked: opened.length,
    total: checks.length,
    missedAbnormal,
    missedCategories,
    statusChosen: status,
    statusCorrect: diff === 0,
    statusError: diff === 0 ? null : diff < 0 ? 'under' : 'over',
    actionChosen: action,
    actionGrade,
    checkPoints,
    statusPoints,
    actionPoints,
    points: checkPoints + statusPoints + actionPoints,
    maxPoints: MAX_POINTS,
  };
}

/** Whole-case percentage from the results of its time points (0 when there are none) */
export function casePercent(results: AttemptResult[]): number {
  const max = results.reduce((s, r) => s + r.maxPoints, 0);
  if (max === 0) return 0;
  return Math.round((100 * results.reduce((s, r) => s + r.points, 0)) / max);
}

// ── Practice record (best percentage per case) ───────────────────────────────────────────────────────────────

export type Progress = Record<string, number>;

/** Reads the stored record defensively: unknown cases and values outside 0 to 100 are dropped */
export function parseProgress(raw: string | null | undefined): Progress {
  if (!raw) return {};
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return {}; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
  const src = data as Record<string, unknown>;
  const out: Progress = {};
  NV_CASES.forEach((c) => {
    const v = src[c.id];
    if (typeof v === 'number' && isFinite(v) && v >= 0 && v <= 100) out[c.id] = Math.round(v);
  });
  return out;
}

/** Keeps the best percentage for a case */
export function recordBest(progress: Progress, caseId: string, percent: number): Progress {
  if (!CASE_BY_ID[caseId]) return progress;
  const p = Math.max(0, Math.min(100, Math.round(percent)));
  const prev = progress[caseId];
  if (prev !== undefined && prev >= p) return progress;
  const next: Progress = {};
  Object.keys(progress).forEach((k) => { next[k] = progress[k]; });
  next[caseId] = p;
  return next;
}

/**
 * Coagulation cascade lab: a rule table of DIRECTIONS only.
 *
 * Education only. The learner switches off one part of hemostasis (a factor, platelets, fibrinogen, von Willebrand
 * factor), applies a drug class or picks a clinical state; the table says which steps of the textbook diagram are
 * affected and which way five routine tests are EXPECTED to move. There are no numbers, no reference intervals, no
 * doses and no reversal advice.
 *
 * THE MODEL (a simplification of the classic "waterfall" diagram, which describes the test tube better than the body):
 *   - PT (reported as INR) reads the extrinsic and common pathway steps listed in PT_STEPS.
 *   - aPTT reads the intrinsic and common pathway steps listed in APTT_STEPS.
 *   - Neither reads platelets, von Willebrand factor, factor XIII, the natural anticoagulants or fibrinolysis.
 *   - For a single missing factor the direction follows from those two lists (see clottingTimesFromSteps). Drugs and
 *     states are written by hand in the table because reagents and severity change what the tube shows.
 *   - A direction such as "normal or prolonged" means the result depends on severity, drug level or the reagent.
 * It leaves out: how low a factor must fall before a test changes, reagent differences, mixing studies, thrombin
 * time, anti-Xa and factor assays (mentioned in the text only), inhibitors and lupus anticoagulant, combined
 * abnormalities, time course, and everything about treatment.
 */

export const STORAGE_KEY = 'cardiosim.hematology-labs.coagulation-cascade';

// ── The diagram ──────────────────────────────────────────────────────────────────────────────────────────────────

export type PathwayId = 'primary' | 'intrinsic' | 'extrinsic' | 'common' | 'anticoagulant' | 'fibrinolysis';

export const PATHWAYS: Record<PathwayId, { label: string; readBy: string; text: string }> = {
  primary: {
    label: 'Primary hemostasis', readBy: 'Platelet count (number only)',
    text: 'Platelets stick to the injured vessel wall through von Willebrand factor and clump into a soft plug. See [[phys.primary-hemostasis]].',
  },
  intrinsic: {
    label: 'Intrinsic (contact) pathway', readBy: 'aPTT',
    text: 'Factors XII, XI, IX and VIII. In the body its main job is to amplify clotting once thrombin has appeared; in the tube it is what the [[lab.aptt|aPTT]] starts.',
  },
  extrinsic: {
    label: 'Extrinsic (tissue factor) pathway', readBy: 'PT / INR',
    text: 'Tissue factor from the injured vessel wall joins factor VII. This is how clotting starts in the body, and it is what the [[lab.pt-inr|PT]] starts.',
  },
  common: {
    label: 'Common pathway', readBy: 'PT / INR and aPTT',
    text: 'Factor X with factor V turns prothrombin into thrombin; thrombin turns fibrinogen into fibrin; factor XIII cross-links the fibrin. See [[phys.coagulation-cascade]].',
  },
  anticoagulant: {
    label: 'Natural anticoagulants', readBy: 'None of the five tests',
    text: 'Antithrombin and the protein C and protein S system are the brakes that keep clotting at the site of injury. See [[phys.natural-anticoagulants]].',
  },
  fibrinolysis: {
    label: 'Fibrinolysis', readBy: 'D-dimer (a product, not the process)',
    text: 'Plasmin cuts fibrin apart once the vessel has healed; D-dimer is a fragment of cross-linked fibrin. See [[phys.fibrinolysis]].',
  },
};

export type StepId =
  | 'vwf' | 'platelet-plug'
  | 'fxii' | 'fxi' | 'fix' | 'fviii'
  | 'tf-fvii'
  | 'fx' | 'fv' | 'thrombin' | 'fibrinogen' | 'fxiii'
  | 'antithrombin' | 'protein-c-s'
  | 'plasmin';

export interface CascadeStep {
  id: StepId;
  /** short label drawn in the diagram */
  label: string;
  name: string;
  pathway: PathwayId;
  role: string;
}

export const STEPS: CascadeStep[] = [
  { id: 'vwf', label: 'vWF', name: 'von Willebrand factor', pathway: 'primary', role: 'Bridges platelets to exposed collagen and carries factor VIII in the blood.' },
  { id: 'platelet-plug', label: 'Platelet plug', name: 'Platelet adhesion, activation and aggregation', pathway: 'primary', role: 'Platelets stick, activate and clump into the first, soft plug.' },
  { id: 'fxii', label: 'XII', name: 'Factor XII', pathway: 'intrinsic', role: 'Starts the contact pathway on a foreign surface such as the test tube.' },
  { id: 'fxi', label: 'XI', name: 'Factor XI', pathway: 'intrinsic', role: 'Activated by factor XII in the tube and by thrombin in the body; activates factor IX.' },
  { id: 'fix', label: 'IX', name: 'Factor IX', pathway: 'intrinsic', role: 'With factor VIII as its helper, activates factor X.' },
  { id: 'fviii', label: 'VIII', name: 'Factor VIII', pathway: 'intrinsic', role: 'Cofactor (helper) for factor IX. Carried and protected by von Willebrand factor.' },
  { id: 'tf-fvii', label: 'TF + VII', name: 'Tissue factor with factor VII', pathway: 'extrinsic', role: 'Tissue factor exposed by injury joins factor VII and activates factor X: the start of clotting in the body.' },
  { id: 'fx', label: 'X', name: 'Factor X', pathway: 'common', role: 'Where the two pathways meet. Activated factor X (Xa) turns prothrombin into thrombin.' },
  { id: 'fv', label: 'V', name: 'Factor V', pathway: 'common', role: 'Cofactor (helper) for factor Xa.' },
  { id: 'thrombin', label: 'Thrombin (II)', name: 'Prothrombin (factor II) to thrombin', pathway: 'common', role: 'Thrombin turns fibrinogen into fibrin, activates platelets and feeds back to speed up factors V, VIII and XI.' },
  { id: 'fibrinogen', label: 'Fibrinogen (I)', name: 'Fibrinogen (factor I)', pathway: 'common', role: 'The soluble protein that thrombin turns into fibrin strands. Also an acute phase protein that rises with inflammation.' },
  { id: 'fxiii', label: 'XIII', name: 'Factor XIII', pathway: 'common', role: 'Cross-links the fibrin strands so the clot holds. The clotting times stop before this step.' },
  { id: 'antithrombin', label: 'Antithrombin', name: 'Antithrombin', pathway: 'anticoagulant', role: 'Switches off thrombin and factor Xa. Heparins work by making it much faster.' },
  { id: 'protein-c-s', label: 'Protein C + S', name: 'Protein C and protein S', pathway: 'anticoagulant', role: 'Switch off the helpers, factors Va and VIIIa. Both need vitamin K to be made.' },
  { id: 'plasmin', label: 'Plasmin', name: 'Plasminogen to plasmin', pathway: 'fibrinolysis', role: 'Cuts fibrin apart; the fragments of cross-linked fibrin include D-dimer.' },
];

export const STEP_BY_ID: Record<StepId, CascadeStep> = STEPS.reduce((m, s) => { m[s.id] = s; return m; }, {} as Record<StepId, CascadeStep>);

/** The steps the prothrombin time depends on in this model (extrinsic and common, up to fibrin formation). */
export const PT_STEPS: StepId[] = ['tf-fvii', 'fx', 'fv', 'thrombin', 'fibrinogen'];
/** The steps the activated partial thromboplastin time depends on (intrinsic and common, up to fibrin formation). */
export const APTT_STEPS: StepId[] = ['fxii', 'fxi', 'fix', 'fviii', 'fx', 'fv', 'thrombin', 'fibrinogen'];
/** Factors whose production needs vitamin K (plus the anticoagulant proteins C and S). */
export const VITAMIN_K_DEPENDENT_STEPS: StepId[] = ['tf-fvii', 'fix', 'fx', 'thrombin', 'protein-c-s'];

/** What an intervention does to one step. */
export type StepEffect = 'reduced' | 'blocked' | 'consumed' | 'increased';

export const EFFECT_LABEL: Record<StepEffect, string> = {
  reduced: 'reduced or missing',
  blocked: 'blocked by the drug',
  consumed: 'used up faster than it is made',
  increased: 'more active than normal',
};
/** A mark drawn beside the step so the effect never depends on color alone. */
export const EFFECT_MARK: Record<StepEffect, string> = { reduced: '↓', blocked: '✕', consumed: '⇊', increased: '↑' };

// ── The five tests ───────────────────────────────────────────────────────────────────────────────────────────────

export type TestId = 'pt' | 'aptt' | 'fibrinogen' | 'platelets' | 'ddimer';
export const TEST_IDS: TestId[] = ['pt', 'aptt', 'fibrinogen', 'platelets', 'ddimer'];

/** Expected direction. For PT and aPTT "up" means a longer (prolonged) clotting time. */
export type Direction = 'normal' | 'up' | 'down' | 'up-or-normal' | 'down-or-normal';

export type Pattern = Record<TestId, Direction>;

export interface CoagTest {
  id: TestId;
  label: string;
  /** Lab Explorer page */
  linkId: string;
  kind: 'clotting-time' | 'amount';
  /** linked text */
  measures: string;
  /** linked text */
  blindTo: string;
}

export const TESTS: Record<TestId, CoagTest> = {
  pt: {
    id: 'pt', label: 'PT / INR', linkId: 'lab.pt-inr', kind: 'clotting-time',
    measures: 'Time for plasma to clot after tissue factor is added: the extrinsic and common pathways (factors VII, X, V, prothrombin, fibrinogen). The INR is the PT standardized for people taking a vitamin K antagonist.',
    blindTo: 'Platelets, von Willebrand factor, factors VIII, IX, XI, XII and XIII, and how well the body breaks clots down.',
  },
  aptt: {
    id: 'aptt', label: 'aPTT', linkId: 'lab.aptt', kind: 'clotting-time',
    measures: 'Time for plasma to clot after a contact activator is added: the intrinsic and common pathways (factors XII, XI, IX, VIII, X, V, prothrombin, fibrinogen).',
    blindTo: 'Platelets, factor VII, factor XIII and a mild lack of one factor. It can also be long with no bleeding risk at all (factor XII, some antibodies).',
  },
  fibrinogen: {
    id: 'fibrinogen', label: 'Fibrinogen', linkId: 'lab.fibrinogen', kind: 'amount',
    measures: 'How much working fibrinogen is in plasma, the raw material of the clot.',
    blindTo: 'Whether the fibrin is then cross-linked. Inflammation raises fibrinogen, so a "normal" value can hide a falling one.',
  },
  platelets: {
    id: 'platelets', label: 'Platelet count', linkId: 'lab.platelet-count', kind: 'amount',
    measures: 'The number of platelets in the blood, from the [[panel.cbc|complete blood count]].',
    blindTo: 'Whether the platelets work. Drugs and inherited disorders can stop platelets working without changing the count.',
  },
  ddimer: {
    id: 'ddimer', label: 'D-dimer', linkId: 'lab.d-dimer', kind: 'amount',
    measures: 'Fragments left when plasmin breaks down cross-linked fibrin: evidence that clot has been made and broken down somewhere.',
    blindTo: 'Where or why. It rises after surgery, injury, infection, pregnancy and with age, so a raised value is not specific.',
  },
};

/** The set of single outcomes a direction allows. */
const OUTCOMES: Record<Direction, Array<'normal' | 'up' | 'down'>> = {
  normal: ['normal'], up: ['up'], down: ['down'], 'up-or-normal': ['normal', 'up'], 'down-or-normal': ['normal', 'down'],
};

export const NORMAL_PATTERN: Pattern = { pt: 'normal', aptt: 'normal', fibrinogen: 'normal', platelets: 'normal', ddimer: 'normal' };

export function directionLabel(test: TestId, direction: Direction): string {
  const time = TESTS[test].kind === 'clotting-time';
  switch (direction) {
    case 'normal': return 'Normal';
    case 'up': return time ? 'Prolonged' : 'Raised';
    case 'down': return time ? 'Shortened' : 'Low';
    case 'up-or-normal': return time ? 'Normal or prolonged' : 'Normal or raised';
    case 'down-or-normal': return 'Normal or low';
  }
}

export function directionArrow(direction: Direction): string {
  switch (direction) {
    case 'normal': return '↔';
    case 'up': return '↑';
    case 'down': return '↓';
    case 'up-or-normal': return '↔ or ↑';
    case 'down-or-normal': return '↔ or ↓';
  }
}

/** One line of text for a whole pattern, used for screen readers and the quiz. */
export function patternText(pattern: Pattern): string {
  return TEST_IDS.map((t) => `${TESTS[t].label}: ${directionLabel(t, pattern[t]).toLowerCase()}`).join('; ');
}

export const patternKey = (pattern: Pattern): string => TEST_IDS.map((t) => pattern[t]).join('|');

/** True when one set of real results could fit both patterns (every test has an outcome both allow). */
export function patternsOverlap(a: Pattern, b: Pattern): boolean {
  return TEST_IDS.every((t) => OUTCOMES[a[t]].some((o) => OUTCOMES[b[t]].indexOf(o) >= 0));
}

/**
 * The rule for the two clotting times when the listed steps are short of their factor: a test is prolonged when it
 * depends on at least one of them. Used for the single-factor rows and checked against the table in the tests.
 */
export function clottingTimesFromSteps(missing: StepId[]): { pt: 'normal' | 'up'; aptt: 'normal' | 'up' } {
  const hits = (list: StepId[]) => missing.some((s) => list.indexOf(s) >= 0);
  return { pt: hits(PT_STEPS) ? 'up' : 'normal', aptt: hits(APTT_STEPS) ? 'up' : 'normal' };
}

// ── The rule table ───────────────────────────────────────────────────────────────────────────────────────────────

export type InterventionGroup = 'component' | 'drug' | 'state';

export const GROUP_LABEL: Record<InterventionGroup, string> = {
  component: 'Remove or reduce one part',
  drug: 'Apply a drug class',
  state: 'Pick a clinical state',
};

export type InterventionId =
  | 'fviii-low' | 'fix-low' | 'fxi-low' | 'fxii-low' | 'fvii-low' | 'fx-low' | 'fv-low' | 'prothrombin-low'
  | 'fibrinogen-low' | 'fxiii-low' | 'platelets-low' | 'vwf-low'
  | 'unfractionated-heparin' | 'lmw-heparin' | 'vitamin-k-antagonist' | 'direct-xa-inhibitor' | 'direct-thrombin-inhibitor'
  | 'antiplatelet' | 'tranexamic-acid'
  | 'liver-disease' | 'vitamin-k-deficiency' | 'dic';

export interface Intervention {
  id: InterventionId;
  group: InterventionGroup;
  label: string;
  /** short label for buttons */
  short: string;
  /** which diagram steps change, and how */
  effects: Partial<Record<StepId, StepEffect>>;
  /** expected direction of each test */
  results: Pattern;
  /** linked text: why the tests move this way */
  explanation: string;
  /** linked text: what these five tests do not show here */
  notDetected: string;
  /** short notes on single tests where the direction needs a caveat */
  testNotes?: Partial<Record<TestId, string>>;
  /** pages worth opening next */
  related: string[];
}

const N: Direction = 'normal';
const row = (pt: Direction, aptt: Direction, fibrinogen: Direction = N, platelets: Direction = N, ddimer: Direction = N): Pattern =>
  ({ pt, aptt, fibrinogen, platelets, ddimer });

export const INTERVENTIONS: Intervention[] = [
  // ── one part removed or reduced ──
  {
    id: 'fviii-low', group: 'component', label: 'Factor VIII low (hemophilia A)', short: 'Factor VIII (hemophilia A)',
    effects: { fviii: 'reduced' },
    results: row(N, 'up'),
    explanation: 'Factor VIII is the helper for factor IX in the intrinsic pathway, so the [[lab.aptt|aPTT]] is prolonged. The [[lab.pt-inr|PT]] starts from tissue factor and bypasses factor VIII, so it stays normal. Platelets and fibrinogen are untouched. This is the pattern of [[cond.hemophilia|hemophilia A]].',
    notDetected: 'The aPTT says "something intrinsic is wrong", not which factor or how severe: that needs [[lab.factor-assays|factor assays]]. A mild deficiency can leave the aPTT normal with some reagents.',
    testNotes: { aptt: 'Corrects when mixed with normal plasma, unless an antibody (inhibitor) against factor VIII is present.' },
    related: ['cond.hemophilia', 'lab.factor-assays', 'drug.clotting-factor-concentrates'],
  },
  {
    id: 'fix-low', group: 'component', label: 'Factor IX low (hemophilia B)', short: 'Factor IX (hemophilia B)',
    effects: { fix: 'reduced' },
    results: row(N, 'up'),
    explanation: 'Factor IX sits in the intrinsic pathway, so the [[lab.aptt|aPTT]] is prolonged and the [[lab.pt-inr|PT]] is normal. The routine tests look exactly like factor VIII deficiency: [[cond.hemophilia|hemophilia B]] and hemophilia A cannot be told apart without measuring the factors.',
    notDetected: 'Which factor is missing. Only [[lab.factor-assays|factor assays]] separate factor IX from factor VIII or XI deficiency.',
    related: ['cond.hemophilia', 'lab.factor-assays', 'drug.clotting-factor-concentrates'],
  },
  {
    id: 'fxi-low', group: 'component', label: 'Factor XI low', short: 'Factor XI',
    effects: { fxi: 'reduced' },
    results: row(N, 'up'),
    explanation: 'Factor XI is an intrinsic pathway factor: the [[lab.aptt|aPTT]] is prolonged and the [[lab.pt-inr|PT]] is normal. Bleeding in factor XI deficiency is usually milder than in hemophilia and matches the factor level poorly.',
    notDetected: 'How likely the person is to bleed. The length of the aPTT does not predict it; the bleeding history matters more.',
    related: ['find.prolonged-clotting-times', 'lab.factor-assays', 'find.abnormal-bleeding'],
  },
  {
    id: 'fxii-low', group: 'component', label: 'Factor XII low', short: 'Factor XII',
    effects: { fxii: 'reduced' },
    results: row(N, 'up'),
    explanation: 'Factor XII starts the contact pathway in the test tube, so without it the [[lab.aptt|aPTT]] can be very long. In the body clotting starts from tissue factor instead, so people with factor XII deficiency do not bleed abnormally.',
    notDetected: 'Bleeding risk. This is the standard example of a [[find.prolonged-clotting-times|prolonged clotting time]] that does not mean the patient will bleed: a test result is not the same as a clinical problem.',
    related: ['find.prolonged-clotting-times', 'lab.aptt', 'phys.coagulation-cascade'],
  },
  {
    id: 'fvii-low', group: 'component', label: 'Factor VII low', short: 'Factor VII',
    effects: { 'tf-fvii': 'reduced' },
    results: row('up', N),
    explanation: 'Factor VII is the only factor that belongs to the extrinsic pathway alone, so the [[lab.pt-inr|PT]] is prolonged and the [[lab.aptt|aPTT]] is normal. Factor VII also has the shortest life in the blood of the vitamin K dependent factors, which is why the PT is the first test to change when the liver fails or vitamin K runs short.',
    notDetected: 'The cause. An isolated long PT is more often early vitamin K deficiency, a vitamin K antagonist or liver disease than an inherited lack of factor VII.',
    related: ['lab.pt-inr', 'find.prolonged-clotting-times', 'drug.vitamin-k'],
  },
  {
    id: 'fx-low', group: 'component', label: 'Factor X low', short: 'Factor X',
    effects: { fx: 'reduced' },
    results: row('up', 'up'),
    explanation: 'Factor X is where the intrinsic and extrinsic pathways meet. Both tests have to pass through it, so both the [[lab.pt-inr|PT]] and the [[lab.aptt|aPTT]] are prolonged.',
    notDetected: 'Which common pathway factor is low: factor X, factor V, prothrombin and a severe lack of fibrinogen all prolong both tests.',
    related: ['find.prolonged-clotting-times', 'lab.factor-assays', 'anat.coagulation-factors'],
  },
  {
    id: 'fv-low', group: 'component', label: 'Factor V low', short: 'Factor V',
    effects: { fv: 'reduced' },
    results: row('up', 'up'),
    explanation: 'Factor V is the helper for factor Xa in the common pathway, so both the [[lab.pt-inr|PT]] and the [[lab.aptt|aPTT]] are prolonged. Factor V is made in the liver and does not need vitamin K, which makes it useful for telling liver disease (factor V low) from vitamin K deficiency (factor V normal).',
    notDetected: 'Factor V Leiden. That is a different problem: a factor V that resists being switched off by protein C and raises the risk of clots. It does not prolong these tests. See [[cond.thrombophilia]].',
    related: ['anat.coagulation-factors', 'lab.factor-assays', 'cond.thrombophilia'],
  },
  {
    id: 'prothrombin-low', group: 'component', label: 'Prothrombin (factor II) low', short: 'Prothrombin (II)',
    effects: { thrombin: 'reduced' },
    results: row('up', 'up'),
    explanation: 'Prothrombin is the source of thrombin, the enzyme at the centre of the common pathway. With less of it both the [[lab.pt-inr|PT]] and the [[lab.aptt|aPTT]] are prolonged.',
    notDetected: 'Thrombin does far more than clot fibrinogen (it activates platelets and factors V, VIII, XI and XIII); the clotting times only time the first strands of fibrin.',
    related: ['phys.coagulation-cascade', 'anat.coagulation-factors', 'lab.factor-assays'],
  },
  {
    id: 'fibrinogen-low', group: 'component', label: 'Fibrinogen low', short: 'Fibrinogen',
    effects: { fibrinogen: 'reduced' },
    results: row('up-or-normal', 'up-or-normal', 'down'),
    explanation: 'Fibrinogen is the last step both clotting times depend on, but they only lengthen once it is markedly low. A moderate fall shows on the [[lab.fibrinogen|fibrinogen]] measurement while the [[lab.pt-inr|PT]] and [[lab.aptt|aPTT]] are still normal, which is why fibrinogen is measured directly in major bleeding.',
    notDetected: 'A normal PT and aPTT do not show that fibrinogen is adequate. In major hemorrhage it is often the first clotting protein to fall to a critical level. See [[proc.massive-transfusion]].',
    testNotes: { pt: 'Prolonged only when fibrinogen is very low.', aptt: 'Prolonged only when fibrinogen is very low.' },
    related: ['lab.fibrinogen', 'drug.plasma-and-cryoprecipitate', 'cond.trauma-induced-coagulopathy'],
  },
  {
    id: 'fxiii-low', group: 'component', label: 'Factor XIII low', short: 'Factor XIII',
    effects: { fxiii: 'reduced' },
    results: row(N, N),
    explanation: 'The clotting times stop the moment the first fibrin strands appear. Factor XIII acts after that, cross-linking the strands, so every routine test is normal even though the clot that forms is weak and breaks down early.',
    notDetected: 'Everything about this problem. Serious [[find.abnormal-bleeding|bleeding]] with normal PT, aPTT, fibrinogen and platelet count is the clue to ask for a specific factor XIII test.',
    related: ['find.abnormal-bleeding', 'lab.factor-assays', 'anat.coagulation-factors'],
  },
  {
    id: 'platelets-low', group: 'component', label: 'Platelets low (thrombocytopenia)', short: 'Platelets',
    effects: { 'platelet-plug': 'reduced' },
    results: row(N, N, N, 'down'),
    explanation: 'The [[lab.pt-inr|PT]] and [[lab.aptt|aPTT]] are run on plasma with the platelets removed and a substitute surface added, so a low [[lab.platelet-count|platelet count]] does not change them. The count itself is the only one of the five tests that moves. See [[find.thrombocytopenia]].',
    notDetected: 'Why the count is low, and whether it is real: platelets clumping in the sample tube give a falsely low count, so an unexpected result is checked on a [[lab.blood-smear|blood film]]. See [[find.spurious-results]].',
    related: ['find.thrombocytopenia', 'cond.immune-thrombocytopenia', 'find.petechiae-and-purpura'],
  },
  {
    id: 'vwf-low', group: 'component', label: 'von Willebrand factor low', short: 'von Willebrand factor',
    effects: { vwf: 'reduced', 'platelet-plug': 'reduced', fviii: 'reduced' },
    results: row(N, 'up-or-normal'),
    explanation: 'Without von Willebrand factor platelets cannot grip the injured vessel wall, so the platelet plug forms poorly although the platelet count is normal. Von Willebrand factor also carries factor VIII; when it is low enough, factor VIII falls with it and the [[lab.aptt|aPTT]] lengthens. In many people with [[cond.von-willebrand-disease]] all five tests are normal.',
    notDetected: 'The disease itself. Normal screening tests do not exclude von Willebrand disease; the diagnosis needs specific tests of the amount and function of von Willebrand factor, chosen from the bleeding history.',
    testNotes: { aptt: 'Prolonged only when factor VIII has fallen far enough.', platelets: 'Normal in most types; one uncommon subtype lowers the count.' },
    related: ['cond.von-willebrand-disease', 'phys.primary-hemostasis', 'drug.desmopressin'],
  },

  // ── drug classes ──
  {
    id: 'unfractionated-heparin', group: 'drug', label: 'Unfractionated heparin', short: 'Unfractionated heparin',
    effects: { antithrombin: 'increased', thrombin: 'blocked', fx: 'blocked' },
    results: row(N, 'up'),
    explanation: 'Heparin makes antithrombin work much faster, switching off thrombin and factor Xa (and the intrinsic factors above them). The [[lab.aptt|aPTT]] is sensitive to this and lengthens. The [[lab.pt-inr|PT]] usually stays normal because PT reagents contain a heparin neutralizer.',
    notDetected: 'The platelet count is not changed by the drug effect itself, but a count that falls some days into treatment raises the question of [[cond.heparin-induced-thrombocytopenia]], a clotting (not bleeding) complication. Heparin in a sample drawn from a flushed line is a classic cause of a [[find.spurious-results|spurious]] long aPTT.',
    testNotes: { pt: 'Can lengthen at very high heparin levels.', aptt: 'Some services monitor with an anti-Xa level instead.' },
    related: ['lab.aptt', 'lab.anti-xa', 'cond.heparin-induced-thrombocytopenia'],
  },
  {
    id: 'lmw-heparin', group: 'drug', label: 'Low molecular weight heparin', short: 'Low molecular weight heparin',
    effects: { antithrombin: 'increased', fx: 'blocked' },
    results: row(N, 'up-or-normal'),
    explanation: 'The shorter heparin chains still speed up antithrombin but act mainly against factor Xa and much less against thrombin. The [[lab.aptt|aPTT]] is changed little or not at all, and the [[lab.pt-inr|PT]] is normal.',
    notDetected: 'Whether the drug is present. Normal clotting times do not exclude a full anticoagulant effect; when a measurement is needed it is an [[lab.anti-xa|anti-Xa level]].',
    related: ['lab.anti-xa', 'proc.vte-prophylaxis', 'cond.anticoagulant-associated-bleeding'],
  },
  {
    id: 'vitamin-k-antagonist', group: 'drug', label: 'Vitamin K antagonist (for example warfarin)', short: 'Vitamin K antagonist',
    effects: { 'tf-fvii': 'reduced', fix: 'reduced', fx: 'reduced', thrombin: 'reduced', 'protein-c-s': 'reduced' },
    results: row('up', 'up-or-normal'),
    explanation: 'The liver needs vitamin K to finish factors II, VII, IX and X. A vitamin K antagonist blocks the recycling of vitamin K, so working levels of all four fall. Factor VII falls first, so the [[lab.pt-inr|PT]] (reported as the INR) is the test used to monitor it; the [[lab.aptt|aPTT]] lengthens as the effect deepens.',
    notDetected: 'The INR measures the drug effect on a test tube, not the bleeding risk of the person. Proteins C and S also fall, and protein C falls early, so the first days of treatment are not simply "thinner blood".',
    testNotes: { aptt: 'Prolonged when the effect is strong.' },
    related: ['lab.pt-inr', 'cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal'],
  },
  {
    id: 'direct-xa-inhibitor', group: 'drug', label: 'Direct factor Xa inhibitor', short: 'Direct factor Xa inhibitor',
    effects: { fx: 'blocked' },
    results: row('up-or-normal', 'up-or-normal'),
    explanation: 'These drugs bind factor Xa directly, with no need for antithrombin. Factor X sits in the common pathway, so the [[lab.pt-inr|PT]] and [[lab.aptt|aPTT]] may lengthen, but how much depends on the drug, its level and the laboratory reagent.',
    notDetected: 'Whether the drug is on board. A normal PT and aPTT do not exclude a clinically important level, and the INR is not a measure of these drugs. A drug-calibrated [[lab.anti-xa|anti-Xa assay]] is the test that does; the time of the last dose and kidney function are the practical guides.',
    related: ['lab.anti-xa', 'cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal'],
  },
  {
    id: 'direct-thrombin-inhibitor', group: 'drug', label: 'Direct thrombin inhibitor', short: 'Direct thrombin inhibitor',
    effects: { thrombin: 'blocked' },
    results: row('up-or-normal', 'up-or-normal'),
    explanation: 'These drugs block thrombin itself, the last enzyme of the common pathway. The [[lab.aptt|aPTT]] is usually prolonged and the [[lab.pt-inr|PT]] less so, but neither changes in step with the drug level.',
    notDetected: 'The amount of drug. A normal aPTT does not reliably exclude it. The thrombin time (not one of the five tests here) is very sensitive: a normal thrombin time makes an important level unlikely.',
    testNotes: { aptt: 'Usually prolonged at treatment levels.' },
    related: ['cond.anticoagulant-associated-bleeding', 'proc.anticoagulant-reversal', 'lab.aptt'],
  },
  {
    id: 'antiplatelet', group: 'drug', label: 'Antiplatelet drug', short: 'Antiplatelet drug',
    effects: { 'platelet-plug': 'blocked' },
    results: row(N, N),
    explanation: 'Antiplatelet drugs stop platelets activating or clumping, so the platelet plug is weaker. The platelets are still there to be counted, and the clotting factors are untouched, so all five tests are normal.',
    notDetected: 'The whole drug effect. The [[lab.platelet-count|platelet count]] counts platelets and says nothing about whether they work; the medication history is what reveals an antiplatelet drug. Many [[drug.nsaids|NSAIDs]] have a weaker, shorter effect of the same kind.',
    related: ['phys.primary-hemostasis', 'anat.platelets', 'find.abnormal-bleeding'],
  },
  {
    id: 'tranexamic-acid', group: 'drug', label: 'Tranexamic acid', short: 'Tranexamic acid',
    effects: { plasmin: 'blocked' },
    results: row(N, N),
    explanation: '[[drug.tranexamic-acid|Tranexamic acid]] stops plasminogen binding to fibrin, so less plasmin forms and the clot is broken down more slowly. It does not make clot form faster, and the clotting times, fibrinogen and platelet count do not change.',
    notDetected: 'Fibrinolysis is not measured by any of the five tests; D-dimer is only a by-product. Where it is available, [[lab.viscoelastic-testing|viscoelastic testing]] can show a clot breaking down too fast.',
    testNotes: { ddimer: 'May be lower than it would otherwise be.' },
    related: ['drug.tranexamic-acid', 'phys.fibrinolysis', 'cond.hemorrhagic-shock'],
  },

  // ── clinical states ──
  {
    id: 'liver-disease', group: 'state', label: 'Advanced liver disease', short: 'Liver disease',
    effects: {
      'tf-fvii': 'reduced', fix: 'reduced', fxi: 'reduced', fxii: 'reduced', fx: 'reduced', fv: 'reduced', thrombin: 'reduced', fibrinogen: 'reduced',
      antithrombin: 'reduced', 'protein-c-s': 'reduced', 'platelet-plug': 'reduced',
    },
    results: row('up', 'up-or-normal', 'down-or-normal', 'down-or-normal', 'up-or-normal'),
    explanation: 'The liver makes most clotting factors, so the [[lab.pt-inr|PT]] lengthens early (factor VII has the shortest life) and the [[lab.aptt|aPTT]] later. Fibrinogen falls in advanced disease, and the platelet count is often low because of an enlarged spleen and less thrombopoietin. Factor VIII is not made by liver cells and stays normal or high. See [[cond.cirrhosis]].',
    notDetected: 'The balance. The liver also makes the natural anticoagulants, so clotting and anti-clotting forces fall together: a long PT in liver disease does not mean the person is "auto-anticoagulated", and it predicts bleeding poorly. These people can clot as well as bleed.',
    testNotes: { fibrinogen: 'Low in advanced disease.', platelets: 'Often low when the spleen is enlarged.', ddimer: 'Often raised: the liver clears it more slowly.' },
    related: ['cond.cirrhosis', 'cond.acute-liver-failure', 'panel.liver'],
  },
  {
    id: 'vitamin-k-deficiency', group: 'state', label: 'Vitamin K deficiency', short: 'Vitamin K deficiency',
    effects: { 'tf-fvii': 'reduced', fix: 'reduced', fx: 'reduced', thrombin: 'reduced', 'protein-c-s': 'reduced' },
    results: row('up', 'up-or-normal'),
    explanation: 'Without vitamin K the liver releases factors II, VII, IX and X in a form that does not work. The pattern is the same as a vitamin K antagonist: the [[lab.pt-inr|PT]] lengthens first, the [[lab.aptt|aPTT]] later. Fibrinogen, factor V and the platelet count are normal, which helps to separate it from liver disease and from DIC.',
    notDetected: 'The cause: poor intake, fat malabsorption, blocked bile flow, long courses of antibiotics, or a vitamin K antagonist taken knowingly or not. See [[drug.vitamin-k]].',
    testNotes: { aptt: 'Prolonged when the deficiency is severe.' },
    related: ['drug.vitamin-k', 'lab.pt-inr', 'find.prolonged-clotting-times'],
  },
  {
    id: 'dic', group: 'state', label: 'Disseminated intravascular coagulation (DIC)', short: 'DIC',
    effects: {
      'tf-fvii': 'increased', 'platelet-plug': 'consumed', fx: 'consumed', fv: 'consumed', fviii: 'consumed', thrombin: 'consumed', fibrinogen: 'consumed',
      antithrombin: 'consumed', 'protein-c-s': 'consumed', plasmin: 'increased',
    },
    results: row('up', 'up', 'down', 'down', 'up'),
    explanation: 'A severe illness such as sepsis or major trauma switches clotting on throughout the circulation. Platelets, fibrinogen and factors are used up faster than they are made, so the [[lab.pt-inr|PT]] and [[lab.aptt|aPTT]] lengthen while fibrinogen and the platelet count fall; plasmin breaks down the widespread fibrin, so [[lab.d-dimer|D-dimer]] is high. This is the full-blown pattern of [[cond.disseminated-intravascular-coagulation]].',
    notDetected: 'Early DIC. Fibrinogen rises with inflammation, so it can still be in the usual range while it is falling: the trend over repeated samples matters more than one result. No single test makes the diagnosis, and the tests do not show the small-vessel clots that damage organs.',
    testNotes: { fibrinogen: 'May still be in the usual range early on; watch the trend.', platelets: 'A falling count is often the first sign.' },
    related: ['cond.disseminated-intravascular-coagulation', 'lab.d-dimer', 'panel.coagulation'],
  },
];

export const INTERVENTION_BY_ID: Record<InterventionId, Intervention> =
  INTERVENTIONS.reduce((m, i) => { m[i.id] = i; return m; }, {} as Record<InterventionId, Intervention>);

export const GROUPS: InterventionGroup[] = ['component', 'drug', 'state'];

export const interventionsInGroup = (group: InterventionGroup): Intervention[] => INTERVENTIONS.filter((i) => i.group === group);

/** Expected pattern for a selection; nothing selected is the normal baseline. */
export const resultsFor = (id: InterventionId | null): Pattern => (id ? INTERVENTION_BY_ID[id].results : NORMAL_PATTERN);

/** The effect on every step of the diagram ('normal' when untouched). */
export function stepStatus(id: InterventionId | null): Record<StepId, StepEffect | 'normal'> {
  const effects = id ? INTERVENTION_BY_ID[id].effects : {};
  return STEPS.reduce((m, s) => { m[s.id] = effects[s.id] ?? 'normal'; return m; }, {} as Record<StepId, StepEffect | 'normal'>);
}

/** Pathways with at least one affected step, in diagram order. */
export function affectedPathways(id: InterventionId | null): PathwayId[] {
  const status = stepStatus(id);
  const order: PathwayId[] = ['primary', 'intrinsic', 'extrinsic', 'common', 'anticoagulant', 'fibrinolysis'];
  return order.filter((p) => STEPS.some((s) => s.pathway === p && status[s.id] !== 'normal'));
}

/** Text alternative for the diagram: what is drawn, and what the current selection changes. */
export function describeDiagram(id: InterventionId | null): string {
  const base = 'Diagram of hemostasis. Primary hemostasis: von Willebrand factor, then the platelet plug. Intrinsic pathway, read by the aPTT: factors XII, XI and IX with factor VIII. Extrinsic pathway, read by the PT: tissue factor with factor VII. Both activate factor X; with factor V it makes thrombin, which turns fibrinogen into fibrin; factor XIII cross-links it into a stable clot with the platelet plug. Antithrombin and proteins C and S are the brakes. Plasmin breaks the clot down, releasing D-dimer.';
  if (!id) return `${base} Nothing is changed: every step is working.`;
  const item = INTERVENTION_BY_ID[id];
  const status = stepStatus(id);
  const changed = STEPS.filter((s) => status[s.id] !== 'normal').map((s) => `${s.name}: ${EFFECT_LABEL[status[s.id] as StepEffect]}`);
  return `${base} With ${item.label}: ${changed.join('; ')}.`;
}

/** Every intervention whose expected pattern could produce the same set of results. */
export function interventionsFitting(pattern: Pattern): Intervention[] {
  return INTERVENTIONS.filter((i) => patternsOverlap(i.results, pattern));
}

// ── Quiz ─────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface QuizItem {
  id: string;
  /** a short synthetic setting; the pattern shown is the answer's row of the table */
  stem: string;
  answer: InterventionId;
  /** linked text: the reasoning step that gets to the answer */
  reasoning: string;
}

export const QUIZ_OPTION_COUNT = 4;

export const QUIZ_ITEMS: QuizItem[] = [
  { id: 'q-hemophilia-a', answer: 'fviii-low', stem: 'A boy has had swollen, painful knees after minor knocks since he started walking. His maternal uncle had the same problem.', reasoning: 'An isolated long aPTT points to the intrinsic pathway. Bleeding into joints in a boy with an affected maternal uncle fits an X-linked factor deficiency.' },
  { id: 'q-warfarin', answer: 'vitamin-k-antagonist', stem: 'An older adult who takes a tablet "to stop clots from my heart rhythm" and has regular blood tests to adjust it has started a course of antibiotics and now has nosebleeds.', reasoning: 'The PT is the most affected test, with fibrinogen and platelets normal: the vitamin K dependent factors. Regular blood tests to adjust a tablet describe INR monitoring.' },
  { id: 'q-dic', answer: 'dic', stem: 'A patient in intensive care with septic shock starts to ooze from line sites and has new bruising.', reasoning: 'Everything is abnormal at once: clotting times long, fibrinogen and platelets low, D-dimer high. Factors and platelets are being used up.' },
  { id: 'q-platelets', answer: 'platelets-low', stem: 'A previously well young adult has a new rash of pinpoint red spots on the lower legs and bleeding gums.', reasoning: 'Clotting times and fibrinogen are normal, so the factors work. The only abnormal result is the platelet count, and pinpoint skin bleeding is typical of a platelet problem.' },
  { id: 'q-heparin', answer: 'unfractionated-heparin', stem: 'A patient in hospital is on a continuous intravenous anticoagulant infusion whose rate is adjusted from blood tests every few hours.', reasoning: 'An isolated long aPTT in someone on a monitored infusion: the drug speeds up antithrombin, and the PT reagent neutralizes it.' },
  { id: 'q-factor-vii', answer: 'fvii-low', stem: 'A routine screen before surgery in a well person with no medicines and normal liver tests shows one abnormal result, confirmed on a repeat sample.', reasoning: 'An isolated long PT with a normal aPTT points to the one factor that only the extrinsic pathway uses.' },
  { id: 'q-antiplatelet', answer: 'antiplatelet', stem: 'A person who had a coronary stent placed two months ago bruises easily and bleeds for a long time after shaving cuts.', reasoning: 'Every test is normal, yet the history is of easy bleeding from small vessels. The count does not test platelet function, and a recent stent means antiplatelet drugs.' },
  { id: 'q-liver', answer: 'liver-disease', stem: 'A person with jaundice, a swollen abdomen and a long history of heavy alcohol use has blood taken before a procedure.', reasoning: 'Factors, fibrinogen and platelets are all tending low together in someone with signs of chronic liver disease. Factor VIII would be normal or high, unlike in DIC.' },
  { id: 'q-common', answer: 'fx-low', stem: 'A person with lifelong easy bruising takes no medicines and has normal liver tests. Mixing the plasma with normal plasma corrects both abnormal results.', reasoning: 'Both clotting times are long with normal fibrinogen and platelets, so the fault is in the common pathway; correction on mixing means a factor is missing, not blocked.' },
  { id: 'q-fibrinogen', answer: 'fibrinogen-low', stem: 'During a major hemorrhage after childbirth, blood is sent early while the first products are being given.', reasoning: 'The measured fibrinogen is clearly low while the clotting times have barely moved: they lengthen only when fibrinogen is very low, so it has to be measured directly.' },
];

/** Small deterministic generator so option order can be tested (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
  }
  return out;
}

/**
 * The answer plus distractors whose expected pattern could NOT give the same results (so there is one defensible
 * answer), in an order fixed by the seed.
 */
export function quizOptions(item: QuizItem, seed: number): InterventionId[] {
  const random = seededRandom(seed);
  const answer = INTERVENTION_BY_ID[item.answer];
  const pool = shuffled(INTERVENTIONS.filter((i) => !patternsOverlap(i.results, answer.results)), random);
  // prefer distractors with different patterns from each other, so the options are spread across the diagram
  const picked: Intervention[] = [];
  for (const candidate of pool) {
    if (picked.length >= QUIZ_OPTION_COUNT - 1) break;
    if (!picked.some((p) => patternKey(p.results) === patternKey(candidate.results))) picked.push(candidate);
  }
  for (const candidate of pool) {
    if (picked.length >= QUIZ_OPTION_COUNT - 1) break;
    if (picked.indexOf(candidate) < 0) picked.push(candidate);
  }
  return shuffled([answer].concat(picked), random).map((i) => i.id);
}

export interface QuizGrade {
  correct: boolean;
  answer: InterventionId;
  /** other causes in the table that could give the same results: the pattern narrows the list, the history picks */
  alsoFits: InterventionId[];
}

export function gradeQuiz(item: QuizItem, chosen: InterventionId): QuizGrade {
  const pattern = INTERVENTION_BY_ID[item.answer].results;
  return {
    correct: chosen === item.answer,
    answer: item.answer,
    alsoFits: interventionsFitting(pattern).map((i) => i.id).filter((id) => id !== item.answer),
  };
}

/** Pages the tool links as background. */
export const RELATED_PAGES: string[] = [
  'phys.primary-hemostasis', 'phys.coagulation-cascade', 'phys.natural-anticoagulants', 'phys.fibrinolysis',
  'find.prolonged-clotting-times', 'find.abnormal-bleeding', 'panel.coagulation', 'anat.coagulation-factors',
];

/** What the model leaves out, shown in the tool. */
export const MODEL_LIMITS: string[] = [
  'Directions only: no numbers, reference intervals, thresholds, doses or reversal advice.',
  'One change at a time. Real patients often have several (for example liver disease with a low platelet count and an anticoagulant).',
  'The waterfall diagram describes the test tube. In the body clotting starts from tissue factor on cell surfaces and the "intrinsic" factors amplify it.',
  'Whether a clotting time changes depends on how low the factor is, the drug level and the laboratory reagent.',
  'Not modelled: mixing studies, thrombin time, anti-Xa and factor assays, inhibitors and lupus anticoagulant, platelet function tests, sample problems.',
  'A test pattern narrows the causes; the history, the medicines and the examination choose between them.',
];

export const SOURCES: string[] = ['src.openstax-ap2e', 'src.tietz'];

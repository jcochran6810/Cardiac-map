/**
 * Blood typing and crossmatch trainer: grouping reactions, compatibility rules, scenarios and the bedside check.
 *
 * EDUCATION ONLY. This file can never be used to select or check blood for a real transfusion. Real compatibility is
 * decided by a transfusion laboratory using validated systems, a properly labelled sample and local policy.
 *
 * THE MODEL (deliberately small):
 *   Red cells carry A and/or B antigen (ABO) and D antigen or not (RhD). Plasma contains the ABO antibodies against
 *   whichever of A and B the person's own cells LACK. Anti-D is NOT naturally present: an RhD negative person only makes
 *   it after exposure to RhD positive red cells, so it never appears in the grouping wells of this model.
 *     Forward group  = patient red cells + reagent anti-A / anti-B / anti-D  (agglutination = antigen present)
 *     Reverse group  = patient plasma + reagent A cells / B cells            (agglutination = antibody present)
 *   Red cells:  the DONOR's antigens must not meet the RECIPIENT's antibodies. RhD positive cells are avoided in RhD
 *               negative recipients (status "rhd-mismatch": not ABO incompatible, but not a routine choice).
 *   Plasma:     the mirror image, the DONOR's antibodies must not meet the RECIPIENT's antigens. RhD is ignored.
 *   Platelets:  suspended in donor plasma. Tier 1 same ABO group; tier 2 donor plasma compatible with the recipient;
 *               tier 3 plasma-incompatible (used in many services under local safeguards). Practice varies.
 */

export const STORAGE_KEY = 'cardiosim.hematology-labs.blood-typing';
export const TEACHING_BANNER = 'Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.';
export const NEVER_USE_NOTICE =
  'This is a teaching exercise. It can never be used to select or check blood for a real transfusion: that is done only by a transfusion laboratory and the bedside identity check, under local policy.';

/* ───────────────────────────── groups ───────────────────────────── */

export type Abo = 'O' | 'A' | 'B' | 'AB';
export type RhD = 'pos' | 'neg';
export type GroupId = 'O-' | 'O+' | 'A-' | 'A+' | 'B-' | 'B+' | 'AB-' | 'AB+';
export interface BloodGroup { abo: Abo; rhd: RhD }

export const ABO_GROUPS: Abo[] = ['O', 'A', 'B', 'AB'];
export const RHD_TYPES: RhD[] = ['neg', 'pos'];
/** all eight ABO and RhD groups, in the order the matrix uses */
export const ALL_GROUPS: GroupId[] = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

export const groupId = (g: BloodGroup): GroupId => `${g.abo}${g.rhd === 'pos' ? '+' : '-'}` as GroupId;
export function parseGroup(id: GroupId): BloodGroup {
  return { abo: id.slice(0, -1) as Abo, rhd: id.charAt(id.length - 1) === '+' ? 'pos' : 'neg' };
}
export const RHD_LABEL: Record<RhD, string> = { pos: 'RhD positive', neg: 'RhD negative' };
/** "A RhD positive" */
export const groupLabel = (id: GroupId): string => { const g = parseGroup(id); return `${g.abo} ${RHD_LABEL[g.rhd]}`; };
/** "A pos" */
export const groupShort = (id: GroupId): string => { const g = parseGroup(id); return `${g.abo} ${g.rhd}`; };

export type Antigen = 'A' | 'B' | 'D';
export type AboAntibody = 'anti-A' | 'anti-B';
export const ANTIGENS: Antigen[] = ['A', 'B', 'D'];
export const ABO_ANTIBODIES: AboAntibody[] = ['anti-A', 'anti-B'];

/** which of the A and B antigens each ABO group carries on its red cells */
export const ABO_ANTIGENS: Record<Abo, { A: boolean; B: boolean }> = {
  O: { A: false, B: false },
  A: { A: true, B: false },
  B: { A: false, B: true },
  AB: { A: true, B: true },
};

/** antigens on the red cells of a group */
export function antigensOf(id: GroupId): Antigen[] {
  const g = parseGroup(id);
  const out: Antigen[] = [];
  if (ABO_ANTIGENS[g.abo].A) out.push('A');
  if (ABO_ANTIGENS[g.abo].B) out.push('B');
  if (g.rhd === 'pos') out.push('D');
  return out;
}

/** ABO antibodies expected in the plasma: against each of A and B that the person's own red cells lack */
export function antibodiesOf(abo: Abo): AboAntibody[] {
  const out: AboAntibody[] = [];
  if (!ABO_ANTIGENS[abo].A) out.push('anti-A');
  if (!ABO_ANTIGENS[abo].B) out.push('anti-B');
  return out;
}

/* ───────────────────────────── grouping reactions ───────────────────────────── */

export type WellId = 'antiA' | 'antiB' | 'antiD' | 'aCells' | 'bCells';
/** true = agglutination (clumping) seen in that well */
export type Reactions = Record<WellId, boolean>;

export interface Well { id: WellId; label: string; phase: 'forward' | 'reverse'; mixes: string; positiveMeans: string }
export const WELLS: Well[] = [
  { id: 'antiA', label: 'Anti-A', phase: 'forward', mixes: 'patient red cells with reagent anti-A', positiveMeans: 'A antigen on the red cells' },
  { id: 'antiB', label: 'Anti-B', phase: 'forward', mixes: 'patient red cells with reagent anti-B', positiveMeans: 'B antigen on the red cells' },
  { id: 'antiD', label: 'Anti-D', phase: 'forward', mixes: 'patient red cells with reagent anti-D', positiveMeans: 'D antigen on the red cells (RhD positive)' },
  { id: 'aCells', label: 'A cells', phase: 'reverse', mixes: 'patient plasma with reagent group A red cells', positiveMeans: 'anti-A in the plasma' },
  { id: 'bCells', label: 'B cells', phase: 'reverse', mixes: 'patient plasma with reagent group B red cells', positiveMeans: 'anti-B in the plasma' },
];

/** the reactions an uncomplicated sample of this group gives */
export function groupingReactions(id: GroupId): Reactions {
  const g = parseGroup(id);
  const ag = ABO_ANTIGENS[g.abo];
  return { antiA: ag.A, antiB: ag.B, antiD: g.rhd === 'pos', aCells: !ag.A, bCells: !ag.B };
}

const aboFromAntigens = (a: boolean, b: boolean): Abo => (a && b ? 'AB' : a ? 'A' : b ? 'B' : 'O');

export interface GroupingInterpretation {
  forwardAbo: Abo;
  reverseAbo: Abo;
  rhd: RhD;
  /** forward and reverse agree. When they do not, no group is reported until the laboratory has resolved it */
  consistent: boolean;
  group: GroupId | null;
}

/** read a set of wells. A forward and reverse group that disagree give no group (a "grouping discrepancy") */
export function interpretGrouping(r: Reactions): GroupingInterpretation {
  const forwardAbo = aboFromAntigens(r.antiA, r.antiB);
  // plasma that clumps A cells contains anti-A, so the person's own cells lack A (and the same for B)
  const reverseAbo = aboFromAntigens(!r.aCells, !r.bCells);
  const rhd: RhD = r.antiD ? 'pos' : 'neg';
  const consistent = forwardAbo === reverseAbo;
  return { forwardAbo, reverseAbo, rhd, consistent, group: consistent ? groupId({ abo: forwardAbo, rhd }) : null };
}

const list = (items: string[], none: string) => (items.length === 0 ? none : items.length === 1 ? items[0] : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

/** the worked explanation shown after an attempt */
export function explainGrouping(id: GroupId): string[] {
  const g = parseGroup(id);
  const r = groupingReactions(id);
  const ag = antigensOf(id).filter((a) => a !== 'D');
  const ab = antibodiesOf(g.abo);
  const word = (on: boolean) => (on ? 'clumps' : 'stays smooth');
  return [
    `Forward group: anti-A ${word(r.antiA)} and anti-B ${word(r.antiB)}, so the red cells carry ${list(ag.map((a) => `${a} antigen`), 'neither A nor B antigen')}: group ${g.abo}.`,
    `Reverse group: A cells ${r.aCells ? 'clump' : 'stay smooth'} and B cells ${r.bCells ? 'clump' : 'stay smooth'}, so the plasma contains ${list(ab, 'neither anti-A nor anti-B')}. That is what group ${g.abo} plasma should contain, so the two halves agree.`,
    `Anti-D ${word(r.antiD)}, so the red cells ${r.antiD ? 'carry' : 'lack'} the D antigen: ${RHD_LABEL[g.rhd]}.`,
    g.rhd === 'neg'
      ? 'An RhD negative person has no anti-D unless a past transfusion or pregnancy exposed them to RhD positive red cells. Grouping does not look for it; the antibody screen does.'
      : 'ABO antibodies are present without any earlier exposure, which is why an ABO mismatch can cause a reaction at the very first transfusion.',
  ];
}

export interface GroupingAnswer { abo: Abo | null; rhd: RhD | null; antigens: Antigen[]; antibodies: AboAntibody[] }
export interface GroupingMark { aboCorrect: boolean; rhdCorrect: boolean; antigensCorrect: boolean; antibodiesCorrect: boolean; allCorrect: boolean }

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.indexOf(x) >= 0);

export function markGrouping(id: GroupId, answer: GroupingAnswer): GroupingMark {
  const g = parseGroup(id);
  const aboCorrect = answer.abo === g.abo;
  const rhdCorrect = answer.rhd === g.rhd;
  const antigensCorrect = sameSet(answer.antigens, antigensOf(id));
  const antibodiesCorrect = sameSet(answer.antibodies, antibodiesOf(g.abo));
  return { aboCorrect, rhdCorrect, antigensCorrect, antibodiesCorrect, allCorrect: aboCorrect && rhdCorrect && antigensCorrect && antibodiesCorrect };
}

/** the order the eight practice samples are offered in (fixed, so that the sample numbers mean the same every visit) */
export const SAMPLE_ORDER: GroupId[] = ['A+', 'O-', 'B+', 'AB+', 'O+', 'A-', 'AB-', 'B-'];

/* ───────────────────────────── compatibility ───────────────────────────── */

/** ABO only: donor red cells carry no antigen that the recipient's plasma has an antibody against */
export function aboRedCellCompatible(donor: Abo, recipient: Abo): boolean {
  const d = ABO_ANTIGENS[donor], r = ABO_ANTIGENS[recipient];
  return (!d.A || r.A) && (!d.B || r.B);
}

export type RedCellStatus = 'compatible' | 'rhd-mismatch' | 'abo-incompatible';

/**
 * Red cells from this donor group for this recipient group.
 * "rhd-mismatch" = ABO compatible, but RhD positive cells for an RhD negative recipient: avoided in routine practice.
 */
export function redCellStatus(donor: GroupId, recipient: GroupId): RedCellStatus {
  const d = parseGroup(donor), r = parseGroup(recipient);
  if (!aboRedCellCompatible(d.abo, r.abo)) return 'abo-incompatible';
  return d.rhd === 'pos' && r.rhd === 'neg' ? 'rhd-mismatch' : 'compatible';
}

/** ABO only (RhD is ignored for plasma): donor plasma carries no antibody against the recipient's red cells */
export const plasmaCompatible = (donor: Abo, recipient: Abo): boolean => aboRedCellCompatible(recipient, donor);

export type PlateletTier = 'identical' | 'plasma-compatible' | 'plasma-incompatible';
export function plateletTier(donor: Abo, recipient: Abo): PlateletTier {
  return donor === recipient ? 'identical' : plasmaCompatible(donor, recipient) ? 'plasma-compatible' : 'plasma-incompatible';
}

export const redCellDonorsFor = (recipient: GroupId): GroupId[] => ALL_GROUPS.filter((d) => redCellStatus(d, recipient) === 'compatible');
export const plasmaDonorsFor = (recipient: Abo): Abo[] => ABO_GROUPS.filter((d) => plasmaCompatible(d, recipient));
/** tiers 1 and 2: the same group, or a group whose plasma is compatible */
export const plateletDonorsFor = (recipient: Abo): Abo[] => ABO_GROUPS.filter((d) => plateletTier(d, recipient) !== 'plasma-incompatible');

export type Product = 'red-cells' | 'plasma' | 'platelets';
export interface ProductInfo {
  id: Product; label: string; linkId: string;
  /** whether the learner chooses among the eight ABO and RhD groups, or the four ABO groups */
  choices: 'abo-rhd' | 'abo';
  ask: string;
  rule: string;
  /** linked text */
  notes: string[];
}
export const PRODUCTS: ProductInfo[] = [
  {
    id: 'red-cells', label: 'Red cells', linkId: 'drug.packed-red-blood-cells', choices: 'abo-rhd',
    ask: 'Tick every donor group whose red cells would be a routine choice for this recipient.',
    rule: 'The donor’s red cell antigens must not meet the recipient’s antibodies. Group O cells carry neither A nor B; RhD positive cells are avoided in RhD negative recipients.',
    notes: [
      'An ABO-incompatible red cell transfusion can destroy the donor cells inside the vessels within minutes: see [[cond.transfusion-reactions]].',
      'RhD positive cells given to an RhD negative person do not usually cause an immediate reaction, but can make them form anti-D. That matters most for anyone who could become pregnant, because anti-D can cross the placenta and harm an RhD positive fetus.',
      'Being on this list is not enough. The laboratory also needs a valid [[lab.type-and-screen|group and antibody screen]] and a [[lab.crossmatch|crossmatch]].',
    ],
  },
  {
    id: 'plasma', label: 'Plasma', linkId: 'drug.plasma-and-cryoprecipitate', choices: 'abo',
    ask: 'Tick every donor ABO group whose plasma could be given to this recipient.',
    rule: 'The mirror image of red cells: the donor’s antibodies must not meet the recipient’s red cell antigens. Group AB plasma has neither anti-A nor anti-B.',
    notes: [
      'Plasma contains almost no red cells, so this model ignores RhD for plasma.',
      'Group O is the universal red cell donor but its plasma carries both anti-A and anti-B, so group O plasma suits only group O recipients.',
    ],
  },
  {
    id: 'platelets', label: 'Platelets', linkId: 'drug.platelet-concentrate', choices: 'abo',
    ask: 'Tick every donor ABO group that is a first or second choice for this recipient: the same group, or a group whose plasma is compatible.',
    rule: 'Platelets are suspended in donor plasma. First choice is the same ABO group; second choice is a group whose plasma is compatible with the recipient.',
    notes: [
      'Practice varies. Platelets are scarce and short-lived, so many services give plasma-incompatible platelets under their own safeguards. Local policy decides, not this table.',
      'Platelet packs contain a few red cells. RhD negative platelets are preferred for RhD negative people who could become pregnant; if RhD positive platelets have to be given, [[drug.anti-d-immunoglobulin]] may be considered.',
    ],
  },
];
export const PRODUCT_BY_ID: Record<Product, ProductInfo> = { 'red-cells': PRODUCTS[0], plasma: PRODUCTS[1], platelets: PRODUCTS[2] };

/** the correct ticks for a product and recipient, as plain strings (group ids for red cells, ABO groups otherwise) */
export function expectedDonors(product: Product, recipient: GroupId): string[] {
  const abo = parseGroup(recipient).abo;
  return product === 'red-cells' ? redCellDonorsFor(recipient) : product === 'plasma' ? plasmaDonorsFor(abo) : plateletDonorsFor(abo);
}
export const donorChoices = (product: Product): string[] => (PRODUCT_BY_ID[product].choices === 'abo-rhd' ? ALL_GROUPS.slice() : ABO_GROUPS.slice());

export interface SelectionMark { correct: boolean; missed: string[]; wrong: string[] }
export function markSelection(expected: string[], chosen: string[]): SelectionMark {
  const missed = expected.filter((x) => chosen.indexOf(x) < 0);
  const wrong = chosen.filter((x) => expected.indexOf(x) < 0);
  return { correct: missed.length === 0 && wrong.length === 0, missed, wrong };
}

/** why one donor choice is right or wrong for a recipient: one sentence */
export function explainChoice(product: Product, donor: string, recipient: GroupId): string {
  const r = parseGroup(recipient);
  if (product === 'red-cells') {
    const d = parseGroup(donor as GroupId);
    const status = redCellStatus(donor as GroupId, recipient);
    if (status === 'abo-incompatible') {
      const clash = (['A', 'B'] as const).filter((x) => ABO_ANTIGENS[d.abo][x] && !ABO_ANTIGENS[r.abo][x]);
      return `${groupShort(donor as GroupId)} red cells: ABO incompatible. The recipient’s plasma has ${list(clash.map((x) => `anti-${x}`), '')}, which would attack the donor’s ${list(clash.map((x) => x), '')} antigen.`;
    }
    if (status === 'rhd-mismatch') return `${groupShort(donor as GroupId)} red cells: ABO compatible, but RhD positive cells are avoided in an RhD negative recipient because they can provoke anti-D.`;
    return `${groupShort(donor as GroupId)} red cells: compatible. They carry no A, B or D antigen that this recipient lacks.`;
  }
  const d = donor as Abo;
  const ab = antibodiesOf(d);
  const clash = ab.filter((x) => (x === 'anti-A' ? ABO_ANTIGENS[r.abo].A : ABO_ANTIGENS[r.abo].B));
  const what = product === 'plasma' ? 'plasma' : 'platelets';
  if (product === 'platelets' && d === r.abo) return `Group ${d} platelets: the same ABO group, the first choice.`;
  if (clash.length === 0) return `Group ${d} ${what}: compatible. The donor plasma has ${list(ab, 'no ABO antibodies')}, and the recipient’s cells carry no matching antigen.`;
  return product === 'plasma'
    ? `Group ${d} plasma: incompatible. It contains ${list(clash, '')}, which would attack the recipient’s red cells.`
    : `Group ${d} platelets: plasma-incompatible (the donor plasma contains ${list(clash, '')}). Not a first or second choice in this model; some services use them under local safeguards.`;
}

/** synthetic recipients: one per group. Invented people; any resemblance to a real person is coincidence */
export interface Recipient { id: string; group: GroupId; label: string; couldBecomePregnant: boolean; context: string }
export const RECIPIENTS: Recipient[] = [
  { id: 'r1', group: 'A+', label: 'Recipient 1', couldBecomePregnant: false, context: '68-year-old man booked for a hip replacement. Group and antibody screen done; screen negative.' },
  { id: 'r2', group: 'O-', label: 'Recipient 2', couldBecomePregnant: true, context: '24-year-old woman with heavy bleeding after a miscarriage. Screen negative.' },
  { id: 'r3', group: 'B+', label: 'Recipient 3', couldBecomePregnant: false, context: '57-year-old man with a bleeding stomach ulcer. Screen negative.' },
  { id: 'r4', group: 'AB+', label: 'Recipient 4', couldBecomePregnant: false, context: '73-year-old woman with anemia from chronic kidney disease. Screen negative.' },
  { id: 'r5', group: 'O+', label: 'Recipient 5', couldBecomePregnant: false, context: '45-year-old man on chemotherapy with a low platelet count. Screen negative.' },
  { id: 'r6', group: 'A-', label: 'Recipient 6', couldBecomePregnant: true, context: '31-year-old woman, 30 weeks pregnant, with a low hemoglobin. Screen negative.' },
  { id: 'r7', group: 'AB-', label: 'Recipient 7', couldBecomePregnant: true, context: '19-year-old woman injured in a road collision. Screen negative.' },
  { id: 'r8', group: 'B-', label: 'Recipient 8', couldBecomePregnant: false, context: '80-year-old man with a bleeding bowel. Screen negative.' },
];

/* ───────────────────────────── emergency release (teaching rule) ───────────────────────────── */

/** plasma group commonly taught as the universal plasma donor */
export const UNIVERSAL_PLASMA_ABO: Abo = 'AB';
/** red cell group commonly taught as the universal red cell donor */
export const UNIVERSAL_RED_CELL_GROUP: GroupId = 'O-';

export interface EmergencyRedCells { firstChoice: GroupId; oPositiveMayBeUsed: boolean; note: string }
/**
 * Emergency red cells before the group is known, as commonly taught: group O; RhD negative for anyone who could
 * become pregnant. Many services issue O RhD positive to adult men and to women past childbearing age to protect
 * a scarce O RhD negative stock. Local policy decides.
 */
export function emergencyRedCells(couldBecomePregnant: boolean): EmergencyRedCells {
  return couldBecomePregnant
    ? { firstChoice: 'O-', oPositiveMayBeUsed: false, note: 'Group O RhD negative: RhD positive cells could make her form anti-D, which can harm a future RhD positive pregnancy.' }
    : { firstChoice: 'O-', oPositiveMayBeUsed: true, note: 'Group O. Many services issue O RhD positive to adult men and to women past childbearing age to protect a scarce O RhD negative stock; local policy decides.' };
}

/* ───────────────────────────── scenarios ───────────────────────────── */

export interface ScenarioOption { label: string; correct: boolean; feedback: string }
export interface Scenario { id: string; title: string; stem: string; question: string; options: ScenarioOption[]; takeaway: string }

export const SCENARIOS: Scenario[] = [
  {
    id: 'antibody-screen',
    title: 'A positive antibody screen',
    stem: 'A 62-year-old woman who has had three children and a past transfusion is booked for surgery. Her group is A RhD positive. The laboratory phones: the antibody screen is positive.',
    question: 'What does a positive antibody screen mean?',
    options: [
      { label: 'Her plasma reacted with reagent screening cells, so she has an unexpected red cell antibody that must be identified before blood is chosen', correct: true, feedback: 'Right. The screen mixes her plasma with reagent group O cells that carry the important non-ABO antigens. A reaction means an antibody other than anti-A or anti-B is present.' },
      { label: 'Her ABO group was read wrongly and must be repeated', correct: false, feedback: 'The screen is not an ABO test. It uses group O reagent cells precisely so that anti-A and anti-B cannot react.' },
      { label: 'She has an infection that can be passed on by transfusion', correct: false, feedback: 'The antibody screen looks for red cell antibodies in the recipient. Testing for infections is done on donated blood.' },
      { label: 'She can never be transfused', correct: false, feedback: 'She can, with red cells that lack the matching antigen. Finding them takes extra time, which is why the laboratory needs early warning.' },
    ],
    takeaway: 'A [[lab.type-and-screen|group and screen]] finds the ABO and RhD group and looks for unexpected antibodies, most often formed after pregnancy or transfusion. A positive screen means delay: tell the team and send samples early.',
  },
  {
    id: 'crossmatch',
    title: 'What the crossmatch adds',
    stem: 'A unit of group A RhD positive red cells has been selected for a group A RhD positive man with a negative antibody screen.',
    question: 'What does a serological crossmatch test directly?',
    options: [
      { label: 'The recipient’s plasma against red cells from the unit that will be given', correct: true, feedback: 'Right. It is a final check that this recipient’s plasma does not react with this donor’s cells.' },
      { label: 'The donor’s plasma against the recipient’s red cells', correct: false, feedback: 'That older "minor crossmatch" is not part of routine practice. The standard crossmatch tests recipient plasma against donor cells.' },
      { label: 'The donor unit for infections', correct: false, feedback: 'Infection testing is done by the blood service on every donation, long before a unit is selected.' },
      { label: 'The recipient’s hemoglobin, to confirm the transfusion is needed', correct: false, feedback: 'The decision to transfuse is clinical and uses the [[lab.hemoglobin]]; the crossmatch is about compatibility only.' },
    ],
    takeaway: 'The [[lab.crossmatch]] checks one recipient against one unit. Where the group has been confirmed and the screen is negative, many laboratories release blood by a validated computer check ("electronic issue") instead of mixing the samples. Neither replaces the bedside identity check.',
  },
  {
    id: 'emergency-unknown-group',
    title: 'Bleeding, group unknown',
    stem: 'A 28-year-old woman arrives in shock after a road collision. She is bleeding heavily and needs red cells now. Her blood group is not known.',
    question: 'Which red cells are the usual emergency choice, and what else must happen?',
    options: [
      { label: 'Group O RhD negative red cells, after a correctly labelled group and screen sample has been taken', correct: true, feedback: 'Right. Group O cells carry neither A nor B antigen, and RhD negative cells protect a future pregnancy. The sample taken first lets the laboratory switch to her own group quickly.' },
      { label: 'Group AB RhD positive red cells, because AB is the universal group', correct: false, feedback: 'Group AB is the universal recipient of red cells and the universal donor of plasma. AB red cells carry both antigens and are the least widely compatible.' },
      { label: 'Wait for a full crossmatch before giving any red cells', correct: false, feedback: 'In life-threatening bleeding the delay is more dangerous than emergency group O blood. See [[cond.hemorrhagic-shock]].' },
      { label: 'Ask a relative for her blood group and give that group', correct: false, feedback: 'A reported group is never used. Only a group tested on a correctly labelled sample counts.' },
    ],
    takeaway: 'Emergency group O red cells are a bridge, not a plan: take the sample before the first unit if at all possible, and move to group-specific blood as soon as the laboratory can provide it. See [[proc.massive-transfusion]].',
  },
  {
    id: 'o-negative-stock',
    title: 'A scarce group',
    stem: 'A 71-year-old man is bleeding heavily from a ruptured aneurysm. His group is unknown. The hospital holds only a few units of group O RhD negative red cells.',
    question: 'Which statement best matches common practice?',
    options: [
      { label: 'Many services would issue group O RhD positive red cells to him, keeping O RhD negative for people who could become pregnant', correct: true, feedback: 'Right. The main harm of RhD positive cells in an RhD negative person is forming anti-D, which matters most for future pregnancies. Policies differ in detail between services.' },
      { label: 'RhD positive red cells cause an immediate fatal reaction in any RhD negative person', correct: false, feedback: 'Anti-D is not naturally present. Without earlier exposure there is usually no immediate reaction; the concern is forming anti-D afterwards.' },
      { label: 'Group AB plasma should be given instead of red cells', correct: false, feedback: 'Plasma replaces clotting factors, not the oxygen-carrying red cells he is losing. In major bleeding both are needed.' },
      { label: 'His group can be assumed to be O RhD positive because it is the most common', correct: false, feedback: 'A group is never assumed. Emergency group O cells are used because they suit any ABO group, not because he is likely to be group O.' },
    ],
    takeaway: 'Group O RhD negative donors are few, so the stock is protected for those who need it most. Which patients receive O RhD positive in an emergency is set by local policy.',
  },
  {
    id: 'rhd-pregnancy',
    title: 'RhD and pregnancy',
    stem: 'A 26-year-old woman who is A RhD negative needs a planned red cell transfusion. A colleague suggests that an A RhD positive unit would do, "because ABO is what matters".',
    question: 'Why is that a poor choice for her?',
    options: [
      { label: 'She could form anti-D, which can cross the placenta in a later pregnancy and destroy the red cells of an RhD positive fetus', correct: true, feedback: 'Right. This is hemolytic disease of the fetus and newborn, and it is the reason RhD negative red cells are chosen for RhD negative people who could become pregnant.' },
      { label: 'Her plasma already contains anti-D, as it contains anti-B', correct: false, feedback: 'Anti-A and anti-B are present without exposure. Anti-D only appears after exposure to RhD positive red cells.' },
      { label: 'RhD positive red cells carry less oxygen', correct: false, feedback: 'The D antigen has no effect on oxygen carriage.' },
      { label: 'It is not a poor choice: RhD only matters for plasma', correct: false, feedback: 'The reverse: RhD is a red cell antigen, so it matters for red cells and is ignored for plasma.' },
    ],
    takeaway: 'RhD negative people who could become pregnant receive RhD negative red cells. The same idea lies behind [[drug.anti-d-immunoglobulin]] in pregnancy: preventing the mother from forming anti-D. See [[phys.blood-groups]].',
  },
  {
    id: 'grouping-discrepancy',
    title: 'Forward and reverse disagree',
    stem: 'A sample’s forward group reads as group A: anti-A clumps, anti-B stays smooth. In the reverse group, the A cells and the B cells both clump.',
    question: 'What should happen next?',
    options: [
      { label: 'No group is reported until the laboratory has resolved the discrepancy; if blood is needed urgently, group O red cells are used', correct: true, feedback: 'Right. The two halves must agree. Causes include an extra antibody, a weak subgroup, a recent transfusion or transplant, or a sample from the wrong patient.' },
      { label: 'Report group A, because the forward group is the more reliable half', correct: false, feedback: 'Neither half overrules the other. A disagreement is a warning that something about the sample or the patient is unusual.' },
      { label: 'Report group O, because both reverse cells clumped', correct: false, feedback: 'The forward group says A antigen is present, which group O cells do not have. The disagreement has to be investigated, not settled by choosing a side.' },
      { label: 'Average the two results and report group AB', correct: false, feedback: 'Groups cannot be averaged. Group AB would need anti-B to clump too and neither reverse cell to clump.' },
    ],
    takeaway: 'The reverse group is a built-in cross-check of the forward group. This trainer only draws samples in which the two agree; real laboratories meet and resolve discrepancies routinely.',
  },
  {
    id: 'sample-labelling',
    title: 'The sample itself',
    stem: 'Two patients in neighbouring beds need group and screen samples. A busy colleague offers to take both, then label the tubes at the desk from the request forms.',
    question: 'What is the main danger?',
    options: [
      { label: 'A tube could carry the wrong patient’s details, so a correct test on it would give the wrong person’s blood group', correct: true, feedback: 'Right. "Wrong blood in tube" cannot be detected by the test itself. Tubes are labelled by hand at the bedside, from the wristband, straight after the blood is taken.' },
      { label: 'The blood will clot before it is labelled', correct: false, feedback: 'Clotting depends on the tube and mixing, not on when it is labelled. The danger here is identity.' },
      { label: 'The antibody screen will be falsely positive', correct: false, feedback: 'Labelling does not change the reaction. It changes whose result it appears to be.' },
      { label: 'None, as long as the forms are correct', correct: false, feedback: 'The form being correct does not make the tube correct. The link between patient and tube is only made at the bedside.' },
    ],
    takeaway: 'Most serious ABO errors come from identity mistakes, not from laboratory technique. Many services ask for two samples taken at different times before issuing group-specific blood. See [[proc.venipuncture]] and [[proc.order-of-draw]].',
  },
];
export const SCENARIO_BY_ID: Record<string, Scenario> = {};
SCENARIOS.forEach((s) => { SCENARIO_BY_ID[s.id] = s; });

/* ───────────────────────────── bedside identity check ───────────────────────────── */

export interface BedsideStep { id: string; title: string; why: string }
/** the bedside check, in the order this trainer teaches it. Local policy sets the exact steps and who performs them */
export const BEDSIDE_STEPS: BedsideStep[] = [
  { id: 'prescription', title: 'Confirm the prescription and reason, and record baseline observations', why: 'The right product, for a reason, with a baseline to compare against if the patient becomes unwell.' },
  { id: 'ask-identity', title: 'Ask the patient to state their full name and date of birth', why: 'An open question. "Are you Mr Smith?" invites a yes from the wrong person.' },
  { id: 'wristband', title: 'Check what they said against the identity band they are wearing', why: 'The band is the identity used for a patient who cannot answer, so it must be on the patient and correct.' },
  { id: 'compatibility-label', title: 'Check the identity band against the compatibility label attached to the unit, and against the prescription', why: 'This is the step that links this unit to this patient. Every detail must match exactly.' },
  { id: 'unit', title: 'Check the unit: blood group and donation number on the pack match the label, expiry date, special requirements, and no leaks, clots or odd color', why: 'The pack must be the one the laboratory issued, in date and intact.' },
  { id: 'start-observe', title: 'Start the transfusion, stay nearby and repeat observations early', why: 'Serious reactions usually show in the first minutes. See the transfusion reactions page.' },
];
export const BEDSIDE_BY_ID: Record<string, BedsideStep> = {};
BEDSIDE_STEPS.forEach((s) => { BEDSIDE_BY_ID[s.id] = s; });
export const BEDSIDE_ORDER: string[] = BEDSIDE_STEPS.map((s) => s.id);
/** the jumbled order the exercise starts in */
export const BEDSIDE_START_ORDER: string[] = ['unit', 'compatibility-label', 'start-observe', 'ask-identity', 'prescription', 'wristband'];
export const BEDSIDE_RULES: string[] = [
  'The check is done at the patient’s side, immediately before connecting each unit, never at the desk or the fridge.',
  'Any discrepancy at any step, however small: do not transfuse. Contact the transfusion laboratory.',
  'Local policy sets who checks (one or two people, or an electronic system) and the exact wording. This list is the common core.',
];

/** move the item at index one place up (-1) or down (+1); out-of-range moves return the same order */
export function moveStep(order: string[], index: number, direction: -1 | 1): string[] {
  const to = index + direction;
  if (index < 0 || index >= order.length || to < 0 || to >= order.length) return order;
  const next = order.slice();
  const item = next[index];
  next[index] = next[to];
  next[to] = item;
  return next;
}

export interface OrderMark { inPlace: boolean[]; correctCount: number; allCorrect: boolean }
export function markOrder(order: string[]): OrderMark {
  const inPlace = BEDSIDE_ORDER.map((id, i) => order[i] === id);
  const correctCount = inPlace.filter(Boolean).length;
  return { inPlace, correctCount, allCorrect: order.length === BEDSIDE_ORDER.length && correctCount === BEDSIDE_ORDER.length };
}

/* ───────────────────────────── practice record (localStorage) ───────────────────────────── */

export interface PracticeRecord {
  /** samples whose group, antigens and antibodies were all named correctly */
  grouped: GroupId[];
  /** recipients answered correctly, per product: these rows of the matrix are filled in */
  matrix: Record<Product, GroupId[]>;
  /** scenario id → whether the first answer was right */
  scenarios: Record<string, boolean>;
  bedsideDone: boolean;
}
export const emptyRecord = (): PracticeRecord => ({ grouped: [], matrix: { 'red-cells': [], plasma: [], platelets: [] }, scenarios: {}, bedsideDone: false });

const groupsIn = (v: unknown): GroupId[] => {
  if (!Array.isArray(v)) return [];
  return ALL_GROUPS.filter((g) => v.indexOf(g) >= 0);
};

/** read a stored record, keeping only what is recognised; anything malformed gives an empty record */
export function parseRecord(raw: string | null): PracticeRecord {
  const out = emptyRecord();
  if (!raw) return out;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return out;
    const d = data as Record<string, unknown>;
    out.grouped = groupsIn(d.grouped);
    if (d.matrix && typeof d.matrix === 'object' && !Array.isArray(d.matrix)) {
      const m = d.matrix as Record<string, unknown>;
      PRODUCTS.forEach((p) => { out.matrix[p.id] = groupsIn(m[p.id]); });
    }
    if (d.scenarios && typeof d.scenarios === 'object' && !Array.isArray(d.scenarios)) {
      const s = d.scenarios as Record<string, unknown>;
      Object.keys(s).forEach((k) => { if (SCENARIO_BY_ID[k] && typeof s[k] === 'boolean') out.scenarios[k] = s[k] as boolean; });
    }
    out.bedsideDone = d.bedsideDone === true;
    return out;
  } catch {
    return emptyRecord();
  }
}

/** a matrix row is revealed once any recipient whose answer fixes that row has been answered correctly */
export function rowRevealed(product: Product, row: string, answered: GroupId[]): boolean {
  if (product === 'red-cells') return answered.indexOf(row as GroupId) >= 0;
  return answered.some((g) => parseGroup(g).abo === row);
}

/** background reading */
export const RELATED_IDS: string[] = [
  'phys.blood-groups', 'lab.type-and-screen', 'lab.crossmatch', 'proc.blood-transfusion', 'cond.transfusion-reactions',
  'drug.packed-red-blood-cells', 'drug.plasma-and-cryoprecipitate', 'drug.platelet-concentrate', 'proc.massive-transfusion',
  'drug.anti-d-immunoglobulin', 'cond.hemorrhagic-shock',
];
export const INTRO =
  'Read forward and reverse grouping wells, name the group, then work out which products fit a synthetic recipient. Background: [[phys.blood-groups]], [[lab.type-and-screen]], [[lab.crossmatch]] and [[proc.blood-transfusion]].';
/** general anatomy and physiology textbook: covers ABO and Rh antigens, antibodies and typing. Nothing in the register covers bedside checks or platelet policy */
export const SOURCE_IDS: string[] = ['src.openstax-ap2e'];

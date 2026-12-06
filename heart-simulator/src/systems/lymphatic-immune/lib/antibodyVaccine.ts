/**
 * Antibody and vaccine lab: a QUALITATIVE teaching model of priming, boosting, waning, passive antibody and
 * herd protection. Pure functions and plain data; no React, no network, no patient data.
 *
 * Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.
 *
 * What the model is
 *   Time runs in arbitrary "model time units" (0 to T_MAX). They are NOT days, weeks or months, and nothing here
 *   is an immunisation schedule, an interval or eligibility advice. Antibody levels are in arbitrary units scaled
 *   so that 1.0 is the lower edge of an ILLUSTRATIVE "protective band" (PROTECTIVE_LOW to PROTECTIVE_HIGH).
 *   Each antigen exposure (a vaccine dose, a booster or a natural infection) is a pulse of antigen. The pulse
 *   drives three things: an IgM response of roughly fixed size, an IgG response that is faster and larger the more
 *   memory already exists, and the laying down of memory cells and long-lived plasma cells. Passive antibody
 *   (immunoglobulin given ready-made) appears at once, decays with the IgG half-life and leaves no memory.
 *
 * What it leaves out (on purpose)
 *   Real schedules and intervals; age, pregnancy, immune suppression and every other host factor; differences
 *   between pathogens and products; affinity maturation, T cells and mucosal IgA as separate variables; antigenic
 *   drift and variants; adjuvants; adverse effects; the fact that for most infections no single antibody level
 *   defines protection. Herd protection uses the simplest textbook formula (everyone mixes evenly, the vaccine
 *   protects all-or-nothing, immunity does not wane).
 */

/** length of the timeline, model time units */
export const T_MAX = 100;
/** integration step, model time units */
export const DT = 0.25;
/** the learner may place at most this many events */
export const MAX_EVENTS = 8;

/** illustrative protective band, arbitrary antibody units: below = unprotected in the model, above = protected */
export const PROTECTIVE_LOW = 1;
export const PROTECTIVE_HIGH = 2;

/** half-lives, model time units. Only the RATIO IgG : IgM (IgG lasts several times longer) is meant to be realistic. */
export const IGM_HALF_LIFE = 0.8;
export const IGG_HALF_LIFE = 3;
/** passive antibody is IgG made by someone else: same half-life, nothing to replace it */
export const PASSIVE_HALF_LIFE = IGG_HALF_LIFE;
export const LONG_LIVED_PLASMA_HALF_LIFE = 150;
export const MEMORY_HALF_LIFE = 500;

/** lag of the response behind the antigen: slow with no memory, fast with full memory */
export const TAU_NAIVE = 4;
export const TAU_MEMORY = 0.6;
export const TAU_IGM = 1;

/** production gains (chosen for shape, not measured) */
export const IGM_GAIN = 0.9;
export const IGG_GAIN = 0.34;
/** how much existing memory multiplies the IgG response (at full memory: 1 + MEMORY_BOOST times) */
export const MEMORY_BOOST = 6;
/** how fast an antigen pulse fills the memory pool (0 to 1) */
export const MEMORY_SEED = 0.2;
/** long-lived plasma cells laid down per unit of response, and the IgG each makes */
export const LONG_LIVED_SEED = 0.016;
export const LONG_LIVED_OUTPUT = 0.5;

/** level of passive antibody straight after it is given */
export const PASSIVE_PEAK = 2.4;
/** how far antibody at the level PROTECTIVE_HIGH (or more) shrinks a natural infection in the model */
export const INFECTION_NEUTRALISATION = 0.85;
/** how far passive antibody at PASSIVE_PEAK shrinks the response to a LIVE vaccine (it neutralises the vaccine organism) */
export const PASSIVE_INTERFERENCE = 0.8;

export type VaccineTypeId = 'live-attenuated' | 'inactivated' | 'subunit-conjugate' | 'mrna' | 'toxoid';
export type EventKind = 'primary-dose' | 'booster' | 'infection' | 'passive-antibody';

export interface AntigenProfile {
  /** size of the antigen pulse */
  strength: number;
  /** time to the peak of the pulse, model time units (longer if the antigen replicates) */
  duration: number;
  /** how well the pulse seeds memory (0 to 1) */
  memoryGain: number;
  /** how well it seeds long-lived plasma cells (0 to 1) */
  durability: number;
}

export interface VaccineType {
  id: VaccineTypeId;
  title: string;
  short: string;
  /** linked text */
  contains: string;
  /** linked text: how the antigen reaches the immune system */
  presentation: string;
  /** linked text: what kind of response follows */
  response: string[];
  /** linked text: general teaching points and cautions (never eligibility advice) */
  teachingPoints: string[];
  /** well-known examples of the type, named for orientation only */
  examples: string;
  /** true when the vaccine organism replicates in the host */
  replicates: boolean;
  /** model constants for one dose */
  model: AntigenProfile;
  sources: string[];
}

export const VACCINE_TYPES: VaccineType[] = [
  {
    id: 'live-attenuated',
    title: 'Live attenuated',
    short: 'A weakened organism that still replicates',
    contains: 'A living virus or bacterium weakened (attenuated) so that it multiplies a little in the host but does not normally cause the disease. See [[drug.vaccines]].',
    presentation: 'Because the organism replicates inside host cells, its proteins are shown on MHC class I as well as class II ([[phys.antigen-presentation]]). That recruits cytotoxic [[phys.t-cell-responses|T cells]] as well as helper T cells and B cells, much as a mild natural infection would.',
    response: [
      'Antibody and cell-mediated immunity, with strong [[phys.immune-memory|memory]]. The antigen pulse lasts longer because the organism multiplies.',
      'Often a durable response after few doses. In this model one dose seeds more memory and more long-lived plasma cells than a dose of the other types.',
    ],
    teachingPoints: [
      'Because the organism is alive, live vaccines are in general avoided in pregnancy and in significant immune suppression ([[cond.secondary-immunodeficiency]], [[cond.primary-immunodeficiency]]). Who may receive which vaccine is decided by national guidance, not by this tool.',
      'Antibody already in the blood (passive [[drug.intravenous-immunoglobulin|immunoglobulin]], or antibody a baby received across the placenta) can neutralise the vaccine organism before it replicates and blunt the response. The model shows this: place passive antibody just before a live dose.',
    ],
    examples: 'Examples of the type: measles, mumps and rubella, varicella, yellow fever, BCG.',
    replicates: true,
    model: { strength: 0.9, duration: 3, memoryGain: 1, durability: 1 },
    sources: ['src.janeway-immunobiology', 'src.openstax-microbiology'],
  },
  {
    id: 'inactivated',
    title: 'Inactivated (killed)',
    short: 'The whole organism, killed',
    contains: 'The whole virus or bacterium, killed by heat or chemicals so that it cannot replicate, often given with an adjuvant (a substance that strengthens the response).',
    presentation: 'It cannot enter cells and replicate, so it is taken up from outside by [[anat.dendritic-cells|antigen-presenting cells]] and shown mainly on MHC class II to helper T cells ([[phys.antigen-presentation]]). The response is mostly antibody, with less cytotoxic T-cell activity than a live vaccine.',
    response: [
      'A smaller, shorter antigen pulse: nothing multiplies. One dose mainly primes; repeated doses build the [[phys.antibody-response|antibody response]].',
      'Antibody tends to wane, which is why later boosters are common for this type.',
    ],
    teachingPoints: [
      'It cannot cause the infection, because nothing in it is alive.',
      'In the model a single dose usually stays below the illustrative protective band; a second and a third exposure lift it into the band. Real products differ.',
    ],
    examples: 'Examples of the type: inactivated polio vaccine, hepatitis A, most injected influenza vaccines.',
    replicates: false,
    model: { strength: 0.6, duration: 1.5, memoryGain: 0.8, durability: 0.5 },
    sources: ['src.janeway-immunobiology', 'src.openstax-microbiology'],
  },
  {
    id: 'subunit-conjugate',
    title: 'Subunit or conjugate',
    short: 'Selected parts of the organism',
    contains: 'Only chosen pieces of the organism: a purified or recombinant protein, or a capsule polysaccharide (sugar). In a conjugate vaccine the polysaccharide is chemically joined to a carrier protein.',
    presentation: 'Protein subunits are taken up and shown on MHC class II to helper T cells. A plain polysaccharide cannot be shown to T cells at all: B cells respond without T-cell help, with mostly IgM, little class switching and poor memory, and young children respond weakly. Joining the sugar to a protein lets a B cell that recognises the sugar present the protein and receive T-cell help, giving IgG and [[phys.immune-memory|memory]].',
    response: [
      'Mostly antibody. Several doses are usually needed, and an adjuvant is common.',
      'Conjugate vaccines against encapsulated bacteria matter most for people without a working spleen ([[cond.asplenia]]), who clear those bacteria poorly.',
    ],
    teachingPoints: [
      'It cannot cause the infection: it contains no whole organism.',
      'The model does not separate a plain polysaccharide from a conjugate; it draws the conjugate or protein case.',
    ],
    examples: 'Examples of the type: hepatitis B and human papillomavirus (recombinant protein), pneumococcal, meningococcal and Hib conjugates, acellular pertussis.',
    replicates: false,
    model: { strength: 0.55, duration: 1.5, memoryGain: 0.8, durability: 0.6 },
    sources: ['src.janeway-immunobiology', 'src.openstax-microbiology'],
  },
  {
    id: 'mrna',
    title: 'mRNA',
    short: 'Instructions; the host cell makes the antigen',
    contains: 'Messenger RNA that codes for one protein of the pathogen, wrapped in a lipid nanoparticle that carries it into cells. It contains no organism.',
    presentation: 'Host cells near the injection site and in the draining [[anat.lymph-nodes|lymph nodes]] read the mRNA and make the protein for a short time. Because the protein is made inside cells it is shown on MHC class I as well as class II ([[phys.antigen-presentation]]), so cytotoxic and helper [[phys.t-cell-responses|T cells]] and B cells all respond.',
    response: [
      'Antibody and T-cell responses, usually built with more than one dose.',
      'The mRNA stays in the cytoplasm, does not enter the nucleus and is broken down by the cell within days.',
    ],
    teachingPoints: [
      'It cannot cause the infection: one protein is made, not the organism.',
      'In the model its pulse sits between a killed and a live vaccine. That is an illustration, not a comparison of real products.',
    ],
    examples: 'Examples of the type: mRNA vaccines against COVID-19 ([[cond.covid-19]]).',
    replicates: false,
    model: { strength: 0.8, duration: 2, memoryGain: 0.8, durability: 0.6 },
    sources: ['src.janeway-immunobiology'],
  },
  {
    id: 'toxoid',
    title: 'Toxoid',
    short: 'An inactivated toxin',
    contains: 'A bacterial toxin that has been chemically inactivated: it keeps its shape, so the immune system recognises it, but it is no longer harmful. Usually given with an adjuvant.',
    presentation: 'Taken up by [[anat.dendritic-cells|antigen-presenting cells]] and shown on MHC class II to helper T cells, which help B cells make IgG against the toxin (antitoxin).',
    response: [
      'Antibody that neutralises the TOXIN, not the bacterium. The person is protected from the disease the toxin causes, but can still carry the organism.',
      'Antitoxin wanes over the years, so boosters are part of the teaching for this type.',
    ],
    teachingPoints: [
      'After a possible exposure in someone with no reliable protection, ready-made antitoxin (passive antibody) and the toxoid (active immunisation) can be used together: see [[proc.post-exposure-prophylaxis]]. Local protocol decides.',
      'The model treats it like other non-living vaccines: a short pulse, several exposures needed.',
    ],
    examples: 'Examples of the type: tetanus and diphtheria toxoids.',
    replicates: false,
    model: { strength: 0.55, duration: 1.5, memoryGain: 0.8, durability: 0.6 },
    sources: ['src.janeway-immunobiology', 'src.openstax-microbiology'],
  },
];

export const VACCINE_BY_ID: Record<VaccineTypeId, VaccineType> = VACCINE_TYPES.reduce((acc, v) => {
  acc[v.id] = v;
  return acc;
}, {} as Record<VaccineTypeId, VaccineType>);

/** the antigen pulse of a natural infection: the organism replicates freely until the response controls it */
export const INFECTION_PROFILE: AntigenProfile = { strength: 1.3, duration: 3.5, memoryGain: 1, durability: 1 };

export interface EventKindInfo {
  kind: EventKind;
  label: string;
  /** one letter drawn on the chart marker */
  letter: string;
  /** active = the person's own immune system responds; passive = antibody made elsewhere */
  immunity: 'active' | 'passive';
  /** linked text */
  explains: string;
}

export const EVENT_KINDS: EventKindInfo[] = [
  {
    kind: 'primary-dose', label: 'Primary dose', letter: 'D', immunity: 'active',
    explains: 'A dose of the chosen vaccine type. With no memory yet, the response is slow: IgM first, then a modest rise in IgG, and the first memory cells ([[phys.antibody-response]]).',
  },
  {
    kind: 'booster', label: 'Booster', letter: 'B', immunity: 'active',
    explains: 'A later dose of the same vaccine. The model treats it exactly like any other dose: what makes it a boost is the [[phys.immune-memory|memory]] already there, which makes the IgG response faster and larger.',
  },
  {
    kind: 'infection', label: 'Natural infection', letter: 'I', immunity: 'active',
    explains: 'Exposure to the real organism. It also leaves active immunity, but at the cost of the illness and its risks. Antibody already present (active or passive) shrinks the infection in the model.',
  },
  {
    kind: 'passive-antibody', label: 'Passive antibody', letter: 'P', immunity: 'passive',
    explains: 'Ready-made antibody such as [[drug.intravenous-immunoglobulin|immunoglobulin]], or the IgG a baby receives across the placenta. Protection is immediate but temporary: it decays and leaves no memory.',
  },
];

export const EVENT_KIND_BY_ID: Record<EventKind, EventKindInfo> = EVENT_KINDS.reduce((acc, k) => {
  acc[k.kind] = k;
  return acc;
}, {} as Record<EventKind, EventKindInfo>);

export interface TimelineEvent {
  id: string;
  kind: EventKind;
  /** model time units, 0 to T_MAX */
  time: number;
}

export interface TimelinePreset {
  id: string;
  title: string;
  /** what to look for */
  lookFor: string;
  events: { kind: EventKind; time: number }[];
}

/** Starting arrangements. The spacings are arbitrary model units picked to make the curves readable, not intervals. */
export const PRESETS: TimelinePreset[] = [
  {
    id: 'priming', title: 'One dose (priming)',
    lookFor: 'IgM rises first and fades; IgG follows more slowly. Memory appears even if antibody stays low.',
    events: [{ kind: 'primary-dose', time: 5 }],
  },
  {
    id: 'prime-boost', title: 'Prime, then boost',
    lookFor: 'The second and third responses are faster and far larger than the first, although the dose is the same.',
    events: [{ kind: 'primary-dose', time: 5 }, { kind: 'primary-dose', time: 20 }, { kind: 'booster', time: 60 }],
  },
  {
    id: 'infection-twice', title: 'Infection, then re-exposure',
    lookFor: 'The first infection is full size. At re-exposure existing antibody and memory shrink the infection.',
    events: [{ kind: 'infection', time: 5 }, { kind: 'infection', time: 55 }],
  },
  {
    id: 'passive', title: 'Passive antibody only',
    lookFor: 'Antibody is high at once, then halves again and again. No IgM, no memory: nothing was learned.',
    events: [{ kind: 'passive-antibody', time: 5 }],
  },
  {
    id: 'vaccinated-exposed', title: 'Vaccinated, then exposed',
    lookFor: 'Compare the exposure with "Unvaccinated, then exposed": the infection is smaller and the IgG response is immediate.',
    events: [{ kind: 'primary-dose', time: 5 }, { kind: 'primary-dose', time: 20 }, { kind: 'infection', time: 70 }],
  },
  {
    id: 'unvaccinated-exposed', title: 'Unvaccinated, then exposed',
    lookFor: 'With no antibody and no memory the infection runs at full size before the response catches up.',
    events: [{ kind: 'infection', time: 70 }],
  },
  {
    id: 'passive-active', title: 'Exposure: passive and active together',
    lookFor: 'Passive antibody covers the gap while the person\'s own response to the dose builds. With a live vaccine the passive antibody blunts the dose instead.',
    events: [{ kind: 'infection', time: 10 }, { kind: 'passive-antibody', time: 11 }, { kind: 'primary-dose', time: 11 }, { kind: 'booster', time: 40 }],
  },
];

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** snaps a time onto the integration grid, inside the timeline */
export const snapTime = (t: number) => clamp(Math.round((isFinite(t) ? t : 0) / DT) * DT, 0, T_MAX);

/** Shape of one antigen pulse: 0 before the event, rises to 1 at `duration` after it, then falls away. */
export function antigenPulse(sinceEvent: number, duration: number): number {
  if (sinceEvent <= 0 || duration <= 0) return 0;
  const x = sinceEvent / duration;
  return x * Math.exp(1 - x);
}

/** Events in the order the model applies them: by time, passive antibody before anything else at the same moment. */
export function orderEvents(events: TimelineEvent[]): TimelineEvent[] {
  return events
    .map((e, i) => ({ e: { ...e, time: snapTime(e.time) }, i }))
    .sort((a, b) => a.e.time - b.e.time
      || (a.e.kind === 'passive-antibody' ? 0 : 1) - (b.e.kind === 'passive-antibody' ? 0 : 1)
      || a.i - b.i)
    .slice(0, MAX_EVENTS)
    .map((x) => x.e);
}

export type ProtectionZone = 'below' | 'within' | 'above';

/** where an antibody level sits against the illustrative band */
export function protectionZone(level: number): ProtectionZone {
  return level < PROTECTIVE_LOW ? 'below' : level < PROTECTIVE_HIGH ? 'within' : 'above';
}

export const ZONE_TEXT: Record<ProtectionZone, string> = {
  below: 'below the illustrative band (unprotected in this model)',
  within: 'inside the illustrative band (partly protected in this model)',
  above: 'above the illustrative band (protected in this model)',
};

export interface EventOutcome {
  event: TimelineEvent;
  /**
   * 1 = the full antigen pulse. A vaccine dose: less when passive antibody blunted a live vaccine. An infection: the
   * antigen actually present over the rest of the timeline as a share of the same infection with no antibody at all
   * (always below 1, because the person's own response ends it).
   */
  effect: number;
  /** antibody (IgG, own plus passive) just before the event */
  iggBefore: number;
  passiveBefore: number;
  /** memory (0 to 1) just before the event */
  memoryBefore: number;
  zoneBefore: ProtectionZone;
  /** peak of the person's OWN IgG between this event and the next antigen event (or the end) */
  peakIgg: number;
  /** time from the event to that peak */
  timeToPeak: number;
  /** length of the window the peak was looked for in (short when another antigen event follows closely) */
  peakWindow: number;
  /** plain-language reading of what happened */
  note: string;
}

export interface Simulation {
  vaccine: VaccineTypeId;
  events: TimelineEvent[];
  t: number[];
  /** antigen present (all pulses added) */
  antigen: number[];
  igm: number[];
  /** IgG the person made */
  iggOwn: number[];
  /** passive antibody (IgG made elsewhere) */
  passive: number[];
  /** iggOwn + passive: what a blood test for IgG would see */
  iggTotal: number[];
  /** memory cells, 0 to 1 */
  memory: number[];
  outcomes: EventOutcome[];
}

const decay = (halfLife: number) => Math.LN2 / halfLife;

/** share of an infection's antigen that survives a given antibody level (1 = all of it) */
export function infectionFraction(iggTotal: number): number {
  return 1 - INFECTION_NEUTRALISATION * clamp(iggTotal / PROTECTIVE_HIGH, 0, 1);
}

/** how much of an event's antigen pulse survives the antibody present at the moment of the event (1 = all of it) */
export function eventEffect(kind: EventKind, vaccine: VaccineTypeId, iggTotal: number, passive: number): number {
  if (kind === 'passive-antibody') return 0;
  if (kind === 'infection') return infectionFraction(iggTotal);
  return VACCINE_BY_ID[vaccine].replicates ? 1 - PASSIVE_INTERFERENCE * clamp(passive / PASSIVE_PEAK, 0, 1) : 1;
}

function outcomeNote(kind: EventKind, vaccine: VaccineType, effect: number, memoryBefore: number, zone: ProtectionZone): string {
  if (kind === 'passive-antibody') {
    return 'Passive immunity: antibody is present at once, halves every few time units and leaves no memory. The person\'s own immune system has learned nothing.';
  }
  const memory = memoryBefore < 0.05
    ? 'No memory yet, so this is a primary response: slow, IgM first, modest IgG.'
    : memoryBefore < 0.35
      ? 'Some memory exists, so the IgG response is quicker and larger than the first.'
      : 'Plenty of memory: a fast, large IgG response (a secondary, or booster, response).';
  if (kind === 'infection') {
    const size = zone === 'above'
      ? 'Antibody was above the illustrative band at exposure, so the infection is held to a small fraction, as when an exposure passes with little or no illness.'
      : zone === 'within'
        ? 'Antibody was inside the illustrative band at exposure, so the infection is partly held back from the start.'
        : 'Antibody was below the illustrative band at exposure, so the infection grows until antibody (the person\'s own, or passive antibody given afterwards) catches up.';
    return `${size} Infection burden in the model: ${Math.round(effect * 100)}% of what it would be with no antibody at all. ${memory}`;
  }
  const blunted = effect < 0.999
    ? ` Passive antibody already in the blood neutralised part of this ${vaccine.title.toLowerCase()} vaccine (${Math.round((1 - effect) * 100)}% of the pulse lost in the model).`
    : '';
  return `${memory}${blunted}`;
}

/**
 * Runs the model. Deterministic: the same events and vaccine type always give the same curves.
 * At most MAX_EVENTS events are used (the earliest ones); times are snapped to the grid.
 */
export function simulate(eventsIn: TimelineEvent[], vaccine: VaccineTypeId): Simulation {
  const events = orderEvents(eventsIn);
  const type = VACCINE_BY_ID[vaccine];
  const steps = Math.round(T_MAX / DT);
  const t: number[] = [], antigen: number[] = [], igm: number[] = [], iggOwn: number[] = [], passive: number[] = [], iggTotal: number[] = [], memory: number[] = [];
  const kM = decay(IGM_HALF_LIFE), kG = decay(IGG_HALF_LIFE), kP = decay(PASSIVE_HALF_LIFE), kL = decay(LONG_LIVED_PLASMA_HALF_LIFE), kMem = decay(MEMORY_HALF_LIFE);
  // state
  let M = 0, G = 0, P = 0, mem = 0, LL = 0, B = 0, Bd = 0, Bm = 0;
  const active: { profile: AntigenProfile; start: number; effect: number; infection: boolean; outcome: number; got: number; full: number }[] = [];
  const outcomes: EventOutcome[] = [];
  let next = 0;
  for (let i = 0; i <= steps; i++) {
    const time = i * DT;
    while (next < events.length && events[next].time <= time + 1e-9) {
      const e = events[next++];
      const effect = eventEffect(e.kind, vaccine, G + P, P);
      outcomes.push({
        event: e, effect: e.kind === 'passive-antibody' ? 1 : effect, iggBefore: G + P, passiveBefore: P, memoryBefore: mem,
        zoneBefore: protectionZone(G + P), peakIgg: 0, timeToPeak: 0, peakWindow: 0,
        note: '',
      });
      if (e.kind === 'passive-antibody') P += PASSIVE_PEAK;
      else {
        active.push({
          profile: e.kind === 'infection' ? INFECTION_PROFILE : type.model, start: e.time, effect: e.kind === 'infection' ? 1 : effect,
          infection: e.kind === 'infection', outcome: outcomes.length - 1, got: 0, full: 0,
        });
      }
    }
    let S = 0, Smem = 0, Sdur = 0;
    for (let a = 0; a < active.length; a++) {
      const p = active[a].profile;
      const whole = p.strength * antigenPulse(time - active[a].start, p.duration);
      // antibody present NOW (the person's own or passive) holds an infection back; a vaccine dose is only blunted at the moment it is given
      const pulse = whole * (active[a].infection ? infectionFraction(G + P) : active[a].effect);
      active[a].got += pulse; active[a].full += whole;
      S += pulse; Smem += pulse * p.memoryGain; Sdur += pulse * p.durability;
    }
    t.push(time); antigen.push(S); igm.push(M); iggOwn.push(G); passive.push(P); iggTotal.push(G + P); memory.push(mem);
    // one Euler step
    const tau = TAU_NAIVE + (TAU_MEMORY - TAU_NAIVE) * mem;
    const boost = 1 + MEMORY_BOOST * mem;
    const dB = (S * boost - B) / tau;
    const dBd = (Sdur * boost - Bd) / tau;
    const dBm = (S - Bm) / TAU_IGM;
    const dM = IGM_GAIN * Bm - kM * M;
    const dG = IGG_GAIN * B + LONG_LIVED_OUTPUT * LL - kG * G;
    const dLL = LONG_LIVED_SEED * Bd - kL * LL;
    const dMem = MEMORY_SEED * Smem * (1 - mem) - kMem * mem;
    B += DT * dB; Bd += DT * dBd; Bm += DT * dBm;
    M = Math.max(0, M + DT * dM); G = Math.max(0, G + DT * dG); LL = Math.max(0, LL + DT * dLL);
    mem = clamp(mem + DT * dMem, 0, 1);
    P = Math.max(0, P - DT * kP * P);
  }
  // an infection's burden: antigen actually present, as a share of the same infection with no antibody at all
  for (let a = 0; a < active.length; a++) {
    if (active[a].infection) outcomes[active[a].outcome].effect = active[a].full > 0 ? active[a].got / active[a].full : 1;
  }
  for (let o = 0; o < outcomes.length; o++) {
    const x = outcomes[o];
    x.note = outcomeNote(x.event.kind, type, x.effect, x.memoryBefore, x.zoneBefore);
  }
  // peak of the person's own IgG after each antigen event, up to the next antigen event
  for (let o = 0; o < outcomes.length; o++) {
    const e = outcomes[o].event;
    if (e.kind === 'passive-antibody') { outcomes[o].peakIgg = PASSIVE_PEAK; continue; }
    let end = T_MAX;
    for (let n = o + 1; n < outcomes.length; n++) {
      if (outcomes[n].event.kind !== 'passive-antibody' && outcomes[n].event.time > e.time) { end = outcomes[n].event.time; break; }
    }
    let best = -1, bestT = e.time;
    for (let i = Math.round(e.time / DT); i <= Math.round(end / DT) && i < iggOwn.length; i++) {
      if (iggOwn[i] > best + 1e-12) { best = iggOwn[i]; bestT = t[i]; }
    }
    outcomes[o].peakIgg = Math.max(0, best);
    outcomes[o].timeToPeak = bestT - e.time;
    outcomes[o].peakWindow = end - e.time;
  }
  return { vaccine, events, t, antigen, igm, iggOwn, passive, iggTotal, memory, outcomes };
}

/** index of the sample nearest to a time */
export const indexAt = (time: number) => clamp(Math.round(snapTime(time) / DT), 0, Math.round(T_MAX / DT));

export interface Reading {
  time: number;
  antigen: number;
  igm: number;
  iggOwn: number;
  passive: number;
  iggTotal: number;
  memory: number;
  zone: ProtectionZone;
}

export function readingAt(sim: Simulation, time: number): Reading {
  const i = indexAt(time);
  return {
    time: sim.t[i], antigen: sim.antigen[i], igm: sim.igm[i], iggOwn: sim.iggOwn[i], passive: sim.passive[i],
    iggTotal: sim.iggTotal[i], memory: sim.memory[i], zone: protectionZone(sim.iggTotal[i]),
  };
}

export const peakOf = (series: number[]) => series.reduce((m, v) => (v > m ? v : m), 0);

/** total time (model units) the IgG a test would see spends at or above the lower edge of the band */
export function timeProtected(sim: Simulation): number {
  let n = 0;
  for (let i = 0; i < sim.iggTotal.length; i++) if (sim.iggTotal[i] >= PROTECTIVE_LOW) n++;
  return n * DT;
}

/** levels below this are drawn but described as "none" */
export const TRACE = 0.03;

/** A plain-language caption for the cursor position: what is happening, and whether it is active or passive. */
export function describeAt(sim: Simulation, time: number): string {
  const r = readingAt(sim, time);
  const i = indexAt(time);
  const prev = Math.max(0, i - Math.round(1 / DT));
  const rising = sim.iggOwn[i] > sim.iggOwn[prev] + 0.005;
  const falling = sim.iggOwn[i] < sim.iggOwn[prev] - 0.002;
  const parts: string[] = [];
  if (r.igm < TRACE && r.iggTotal < TRACE && r.memory < TRACE && r.antigen < TRACE) {
    return 'Nothing has happened yet: no antigen has been met, so there is no specific antibody and no memory.';
  }
  if (r.antigen >= TRACE) parts.push('Antigen is present and being cleared.');
  if (r.igm >= TRACE && r.igm > r.iggOwn) parts.push('IgM leads: it is the first class made in a new response.');
  else if (r.igm >= TRACE) parts.push('IgM is present but IgG now dominates.');
  if (r.iggOwn >= TRACE) {
    parts.push(rising ? 'The person\'s own IgG is rising.' : falling ? 'The person\'s own IgG is waning as plasma cells die off; the slow tail comes from long-lived plasma cells.' : 'The person\'s own IgG is roughly steady.');
  }
  if (r.passive >= TRACE) parts.push(r.iggOwn < TRACE ? 'All the IgG present is passive: borrowed antibody that is only decaying.' : 'Part of the IgG is passive (borrowed) and is only decaying.');
  if (r.memory >= TRACE) {
    parts.push(r.iggTotal < PROTECTIVE_LOW
      ? 'Antibody is low, but memory cells remain: a new exposure would be answered faster than the first.'
      : 'Memory cells are in place.');
  } else if (r.passive >= TRACE) {
    parts.push('There is no memory: when the passive antibody is gone, so is the protection.');
  }
  parts.push(`IgG is ${ZONE_TEXT[r.zone]}.`);
  return parts.join(' ');
}

// ── Antibody classes ──

export type AntibodyClassId = 'IgM' | 'IgG' | 'IgA' | 'IgE' | 'IgD';

export interface AntibodyClass {
  id: AntibodyClassId;
  /** how many Y-shaped units make the secreted molecule */
  units: 1 | 2 | 5;
  form: string;
  whereFound: string;
  /** linked text */
  does: string[];
  /** linked text */
  clinical: string;
  crossesPlacenta: boolean;
  /** shown in this tool's chart */
  modelled: boolean;
}

export const ANTIBODY_CLASSES: AntibodyClass[] = [
  {
    id: 'IgM', units: 5,
    form: 'Five units joined in a ring (a pentamer) when secreted; a single unit on the surface of B cells, where it is the antigen receptor.',
    whereFound: 'Mostly in the blood: it is too large to leave the vessels easily.',
    does: [
      'The first class made in a new response, before B cells have switched class ([[phys.antibody-response]]).',
      'Ten binding sites: individually weak, together strong. Very good at clumping organisms and at activating [[phys.complement-system|complement]].',
    ],
    clinical: 'Specific IgM is used as a sign of recent infection, with caveats: it can persist or be falsely positive. It does not cross the placenta, so IgM in a newborn was made by the baby.',
    crossesPlacenta: false, modelled: true,
  },
  {
    id: 'IgG', units: 1,
    form: 'A single Y-shaped unit (a monomer). Four subclasses.',
    whereFound: 'The most abundant class in blood and tissue fluid. The longest half-life, about three weeks.',
    does: [
      'Neutralises toxins and viruses, coats organisms so [[anat.phagocytes|phagocytes]] can take them up (opsonisation), activates [[phys.complement-system|complement]] and marks cells for [[anat.natural-killer-cells|natural killer cells]].',
      'The main class of the memory (secondary) response: [[phys.immune-memory]].',
    ],
    clinical: 'The only class carried across the placenta, giving a newborn months of passive protection. It is also the main content of therapeutic [[drug.intravenous-immunoglobulin|immunoglobulin]]. Specific IgG shows past infection or immunisation.',
    crossesPlacenta: true, modelled: true,
  },
  {
    id: 'IgA', units: 2,
    form: 'Two units joined (a dimer) in secretions, with a secretory component that protects it from digestion; a single unit in blood.',
    whereFound: 'Mucosal surfaces of the gut, airways and urogenital tract; tears, saliva and breast milk ([[anat.mucosal-barriers]], [[anat.mucosa-associated-lymphoid-tissue]]).',
    does: [
      'Binds organisms and toxins at the surface so they cannot attach or enter: defence before invasion.',
      'A weak activator of complement, which suits a surface where inflammation would do harm.',
    ],
    clinical: 'IgA in breast milk gives an infant passive protection in the gut. Injected vaccines tend to raise blood IgG more than mucosal IgA. Not drawn in this tool\'s chart.',
    crossesPlacenta: false, modelled: false,
  },
  {
    id: 'IgE', units: 1,
    form: 'A single unit.',
    whereFound: 'Very little in blood; most is bound to the surface of [[anat.mast-cells-basophils-eosinophils|mast cells and basophils]].',
    does: [
      'When antigen cross-links IgE on a mast cell, the cell releases histamine and other mediators at once.',
      'Part of the defence against parasitic worms, together with eosinophils.',
    ],
    clinical: 'The antibody of immediate (type I) allergy, from hay fever to anaphylaxis: [[phys.hypersensitivity-reactions]], [[proc.allergy-testing]]. Not drawn in this tool\'s chart.',
    crossesPlacenta: false, modelled: false,
  },
  {
    id: 'IgD', units: 1,
    form: 'A single unit.',
    whereFound: 'On the surface of mature B cells that have not yet met antigen, alongside IgM; only traces in blood.',
    does: [
      'Acts as an antigen receptor on naive B cells ([[anat.lymphocytes]]).',
      'The role of secreted IgD is not well understood.',
    ],
    clinical: 'Rarely measured in practice. Not drawn in this tool\'s chart.',
    crossesPlacenta: false, modelled: false,
  },
];

// ── Herd protection ──

/** people in the population grid (GRID_SIDE × GRID_SIDE) */
export const GRID_SIDE = 10;
export const GRID_SIZE = GRID_SIDE * GRID_SIDE;
/** people in the grid who cannot be vaccinated (too young, immune suppressed …): they rely on everyone else */
export const CANNOT_VACCINATE = 6;
/** contagiousness: the basic reproduction number R0 (new cases caused by one case when nobody is immune) */
export const R0_MIN = 1.5;
export const R0_MAX = 16;
export const R0_DEFAULT = 4;

export const R0_PRESETS: { label: string; r0: number }[] = [
  { label: 'Spreads slowly', r0: 2 },
  { label: 'Spreads readily', r0: 4 },
  { label: 'Spreads very easily', r0: 12 },
];

/** average new cases per case when a fraction of people is immune: R = R0 × (1 − immune fraction) */
export function effectiveR(r0: number, immuneFraction: number): number {
  return Math.max(0, r0) * (1 - clamp(immuneFraction, 0, 1));
}

/** fraction of the population that must be immune for each case to cause fewer than one new case: 1 − 1/R0 */
export function herdThreshold(r0: number): number {
  return r0 <= 1 ? 0 : 1 - 1 / r0;
}

/** fraction of the whole population made immune by vaccination */
export function immuneFraction(coverage: number, effectiveness: number, eligibleFraction = (GRID_SIZE - CANNOT_VACCINATE) / GRID_SIZE): number {
  return clamp(coverage, 0, 1) * clamp(effectiveness, 0, 1) * clamp(eligibleFraction, 0, 1);
}

/**
 * Coverage among people who CAN be vaccinated that reaches the herd threshold, given the vaccine's effectiveness,
 * or null when even full coverage cannot reach it.
 */
export function criticalCoverage(r0: number, effectiveness: number, eligibleFraction = (GRID_SIZE - CANNOT_VACCINATE) / GRID_SIZE): number | null {
  const reach = clamp(effectiveness, 0, 1) * clamp(eligibleFraction, 0, 1);
  const need = herdThreshold(r0);
  if (need === 0) return 0;
  if (reach <= 0) return null;
  const c = need / reach;
  return c > 1 + 1e-9 ? null : Math.min(1, c);
}

/**
 * Share of the SUSCEPTIBLE people who are eventually infected in a simple outbreak (the textbook "final size"
 * relation z = 1 − exp(−R0 · s · z), s = susceptible fraction). 0 when each case causes one new case or fewer.
 */
export function attackRateAmongSusceptible(r0: number, susceptibleFraction: number): number {
  const rs = Math.max(0, r0) * clamp(susceptibleFraction, 0, 1);
  if (rs <= 1) return 0;
  let z = 0.9;
  for (let i = 0; i < 200; i++) z = 1 - Math.exp(-rs * z);
  return clamp(z, 0, 1);
}

export type PersonState = 'immune' | 'vaccinated-not-protected' | 'unvaccinated' | 'cannot-vaccinate';

export interface Person {
  index: number;
  state: PersonState;
  infected: boolean;
}

export interface HerdResult {
  people: Person[];
  counts: Record<PersonState, number>;
  infected: number;
  infectedCannotVaccinate: number;
  immuneFraction: number;
  effectiveR: number;
  /** true when each case causes fewer than one new case: outbreaks die out */
  herdProtection: boolean;
  threshold: number;
  criticalCoverage: number | null;
  summary: string;
}

/** a fixed shuffle of 0 … n−1 (small linear congruential generator; the same every time for the same seed) */
export function fixedOrder(n: number, seed: number): number[] {
  const order: number[] = [];
  for (let i = 0; i < n; i++) order.push(i);
  let s = (seed >>> 0) || 1;
  for (let i = n - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = order[i]; order[i] = order[j]; order[j] = tmp;
  }
  return order;
}

const PLACE_ORDER = fixedOrder(GRID_SIZE, 20261);
const INFECT_ORDER = fixedOrder(GRID_SIZE, 977);

/**
 * The population grid. Deterministic: raising coverage only ever adds vaccinated people (nobody swaps places).
 * `coverage` is the share of people who CAN be vaccinated who are; `effectiveness` the share of those protected.
 */
export function herdGrid(coverageIn: number, effectivenessIn: number, r0In: number): HerdResult {
  const coverage = clamp(coverageIn, 0, 1), effectiveness = clamp(effectivenessIn, 0, 1), r0 = clamp(r0In, 0, 50);
  const eligible = GRID_SIZE - CANNOT_VACCINATE;
  const vaccinated = Math.round(coverage * eligible);
  const protectedCount = Math.round(vaccinated * effectiveness);
  const states: PersonState[] = [];
  for (let i = 0; i < GRID_SIZE; i++) states.push('unvaccinated');
  // the first CANNOT_VACCINATE places in the fixed order cannot be vaccinated; the next ones are vaccinated in turn
  for (let k = 0; k < GRID_SIZE; k++) {
    const idx = PLACE_ORDER[k];
    if (k < CANNOT_VACCINATE) states[idx] = 'cannot-vaccinate';
    else if (k < CANNOT_VACCINATE + vaccinated) states[idx] = 'immune';
  }
  // among the vaccinated, the ones the vaccine did not protect: spread evenly through the vaccinated in a fixed order
  const failures = vaccinated - protectedCount;
  let failed = 0;
  for (let k = 0; k < GRID_SIZE && failed < failures; k++) {
    const idx = INFECT_ORDER[k];
    if (states[idx] === 'immune') { states[idx] = 'vaccinated-not-protected'; failed++; }
  }
  const susceptible = GRID_SIZE - protectedCount;
  const immune = protectedCount / GRID_SIZE;
  const r = effectiveR(r0, immune);
  const z = attackRateAmongSusceptible(r0, susceptible / GRID_SIZE);
  const infectedCount = Math.round(z * susceptible);
  const people: Person[] = states.map((state, index) => ({ index, state, infected: false }));
  let placed = 0;
  for (let k = GRID_SIZE - 1; k >= 0 && placed < infectedCount; k--) {
    const p = people[INFECT_ORDER[k]];
    if (p.state !== 'immune') { p.infected = true; placed++; }
  }
  const counts: Record<PersonState, number> = { immune: 0, 'vaccinated-not-protected': 0, unvaccinated: 0, 'cannot-vaccinate': 0 };
  let infectedCannot = 0;
  for (let i = 0; i < people.length; i++) {
    counts[people[i].state]++;
    if (people[i].infected && people[i].state === 'cannot-vaccinate') infectedCannot++;
  }
  const herdProtection = r < 1;
  const crit = criticalCoverage(r0, effectiveness);
  const summary = herdProtection
    ? `Each case leads to fewer than one new case on average (R about ${r.toFixed(1)}), so an introduced infection dies out. The ${CANNOT_VACCINATE} people who cannot be vaccinated are protected by everyone else's immunity.`
    : `Each case leads to about ${r.toFixed(1)} new cases, so an outbreak spreads: in this simple model ${infectedCount} of the ${susceptible} people without immunity are infected, including ${infectedCannot} of the ${CANNOT_VACCINATE} who cannot be vaccinated.`;
  return {
    people, counts, infected: infectedCount, infectedCannotVaccinate: infectedCannot, immuneFraction: immune, effectiveR: r,
    herdProtection, threshold: herdThreshold(r0), criticalCoverage: crit, summary,
  };
}

/** linked text shown under the timeline and in the footer */
export const SCHEDULE_NOTE = 'This is not an immunisation schedule. The time axis is in arbitrary model units, and nothing here says which vaccine, how many doses, what interval or who is eligible. For real practice use your national immunisation schedule and local protocol; see [[proc.vaccination]] and [[drug.vaccines]].';

/** every linked text in this file, for the link check */
export function allLinkedText(): string[] {
  const out: string[] = [];
  VACCINE_TYPES.forEach((v) => { out.push(v.contains, v.presentation, v.examples); v.response.forEach((x) => out.push(x)); v.teachingPoints.forEach((x) => out.push(x)); });
  EVENT_KINDS.forEach((k) => out.push(k.explains));
  ANTIBODY_CLASSES.forEach((c) => { out.push(c.form, c.whereFound, c.clinical); c.does.forEach((x) => out.push(x)); });
  out.push(SCHEDULE_NOTE);
  return out;
}

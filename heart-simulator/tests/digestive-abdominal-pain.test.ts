import { describe, expect, it } from 'vitest';
import {
  CAUSES, CAUSE_BY_ID, CAUSE_GROUPS, DIFFERENTIAL_REMINDER, DIFFUSE, EMPTY_TALLY, GRID_COLS, GRID_ROWS, GUT_SEGMENTS, MODEL_OMISSIONS,
  ORGANS, PAIN_TYPES, QUADRANTS, QUIZ_OPTION_COUNT, REFERRED_SITES, REGIONS, REGION_BY_ID, SITE_IDS, VIGNETTES,
  causesByGroup, causesFor, gradeAnswer, isQuadrant, isRegion, mimicsFor, nextVignetteId, organsFor, quadrantsOfRegion, quizOptions,
  referredFor, regionAt, regionsOfSite, siteAka, siteTitle, tallyAfter, timeCriticalFor,
  type CauseId, type SiteId,
} from '@/systems/digestive/lib/abdominalPain';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';

const ids = (site: SiteId): CauseId[] => causesFor(site).map((x) => x.id);
const LINKED_TEXTS = PAIN_TYPES.map((p) => p.text).concat(REFERRED_SITES.map((r) => r.why), VIGNETTES.map((v) => v.explanation));

describe('the grid of regions', () => {
  it('is nine regions filling a 3 × 3 grid, one per cell', () => {
    expect(REGIONS.length).toBe(GRID_ROWS * GRID_COLS);
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) expect(regionAt(row, col), `${row},${col}`).not.toBeNull();
    }
    expect(regionAt(3, 0)).toBeNull();
    expect(regionAt(0, -1)).toBeNull();
  });
  it('puts the patient’s right in column 0 and the classic names in their places', () => {
    expect(regionAt(0, 0)?.id).toBe('right-hypochondriac');
    expect(regionAt(0, 1)?.id).toBe('epigastric');
    expect(regionAt(1, 1)?.id).toBe('umbilical');
    expect(regionAt(2, 1)?.id).toBe('hypogastric');
    expect(regionAt(2, 0)?.id).toBe('right-iliac');
    expect(regionAt(2, 2)?.id).toBe('left-iliac');
    REGIONS.forEach((r) => {
      if (r.col === 0) expect(r.title, r.id).toMatch(/^Right/);
      if (r.col === 2) expect(r.title, r.id).toMatch(/^Left/);
    });
  });
  it('every region has a name, another name, a pain note and causes that exist, without repeats', () => {
    REGIONS.forEach((r) => {
      expect(r.title.length && r.aka.length, r.id).toBeGreaterThan(5);
      expect(r.painNote.length, r.id).toBeGreaterThan(40);
      expect(r.causes.length, r.id).toBeGreaterThanOrEqual(6);
      expect(new Set(r.causes).size, r.id).toBe(r.causes.length);
      r.causes.forEach((x) => expect(CAUSE_BY_ID[x], `${r.id} → ${x}`).toBeTruthy());
    });
  });
  it('the three midline regions carry visceral pain, matching foregut, midgut and hindgut', () => {
    expect(GUT_SEGMENTS.map((g) => g.region)).toEqual(['epigastric', 'umbilical', 'hypogastric']);
    GUT_SEGMENTS.forEach((g) => {
      expect(REGION_BY_ID[g.region].col, g.id).toBe(1);
      expect(REGION_BY_ID[g.region].typicalPain, g.id).toBe('visceral');
    });
    expect(PAIN_TYPES.map((p) => p.id).sort()).toEqual(['parietal', 'referred', 'visceral']);
  });
});

describe('quadrants', () => {
  it('are four, each overlapping four regions including the umbilical region', () => {
    expect(QUADRANTS.map((q) => q.id)).toEqual(['ruq', 'luq', 'rlq', 'llq']);
    QUADRANTS.forEach((q) => {
      expect(q.overlaps.length, q.id).toBe(4);
      expect(q.overlaps, q.id).toContain('umbilical');
      q.causeRegions.forEach((r) => expect(q.overlaps, q.id).toContain(r));
    });
  });
  it('a corner region lies in one quadrant, a midline or flank region in two, the umbilical region in all four', () => {
    expect(quadrantsOfRegion('right-hypochondriac')).toEqual(['ruq']);
    expect(quadrantsOfRegion('left-iliac')).toEqual(['llq']);
    expect(quadrantsOfRegion('epigastric')).toEqual(['ruq', 'luq']);
    expect(quadrantsOfRegion('right-lumbar')).toEqual(['ruq', 'rlq']);
    expect(quadrantsOfRegion('hypogastric')).toEqual(['rlq', 'llq']);
    expect(quadrantsOfRegion('umbilical').length).toBe(4);
  });
  it('a quadrant’s causes are the union of its lateral regions, without repeats', () => {
    QUADRANTS.forEach((q) => {
      const got = ids(q.id);
      expect(new Set(got).size, q.id).toBe(got.length);
      q.causeRegions.forEach((r) => REGION_BY_ID[r].causes.forEach((x) => expect(got, `${q.id} ← ${r}`).toContain(x)));
      got.forEach((x) => expect(q.causeRegions.some((r) => REGION_BY_ID[r].causes.indexOf(x) >= 0), `${q.id}: ${x}`).toBe(true));
    });
  });
});

describe('the region-to-cause table teaches the classic associations', () => {
  it('upper abdomen', () => {
    expect(ids('right-hypochondriac')).toEqual(expect.arrayContaining(['biliary-colic', 'cholecystitis', 'cholangitis', 'hepatitis']));
    expect(ids('epigastric')).toEqual(expect.arrayContaining(['peptic-ulcer', 'pancreatitis', 'inferior-mi', 'aortic-aneurysm']));
    expect(ids('left-hypochondriac')).toEqual(expect.arrayContaining(['spleen', 'pancreatitis']));
    expect(ids('ruq')).toContain('cholecystitis');
    expect(ids('luq')).toContain('spleen');
  });
  it('flanks and centre', () => {
    (['right-lumbar', 'left-lumbar'] as SiteId[]).forEach((s) => expect(ids(s), s).toEqual(expect.arrayContaining(['kidney-stone', 'pyelonephritis', 'aortic-aneurysm'])));
    expect(ids('umbilical')).toEqual(expect.arrayContaining(['appendicitis', 'bowel-obstruction', 'mesenteric-ischemia']));
  });
  it('lower abdomen', () => {
    expect(ids('right-iliac')[0]).toBe('appendicitis');
    expect(ids('left-iliac')[0]).toBe('diverticulitis');
    expect(ids('right-iliac')).not.toContain('diverticulitis');
    expect(ids('hypogastric')).toEqual(expect.arrayContaining(['cystitis', 'urinary-retention']));
    (['right-iliac', 'left-iliac', 'hypogastric', 'rlq', 'llq'] as SiteId[]).forEach((s) => expect(ids(s), s).toContain('ectopic-pregnancy'));
    (['right-iliac', 'left-iliac'] as SiteId[]).forEach((s) => expect(ids(s), s).toEqual(expect.arrayContaining(['ovarian-torsion', 'testicular-torsion', 'groin-hernia'])));
  });
  it('diffuse pain includes peritonitis and the metabolic causes', () => {
    expect(ids('diffuse')).toEqual(expect.arrayContaining(['perforation', 'mesenteric-ischemia', 'dka', 'adrenal-crisis']));
    expect(new Set(DIFFUSE.causes).size).toBe(DIFFUSE.causes.length);
  });
  it('every cause is used somewhere, and every site offers a time-critical cause and a mimic from outside the digestive tract', () => {
    const used = new Set<string>();
    SITE_IDS.forEach((s) => ids(s).forEach((x) => used.add(x)));
    expect(CAUSES.filter((x) => !used.has(x.id)).map((x) => x.id)).toEqual([]);
    SITE_IDS.forEach((s) => {
      expect(timeCriticalFor(s).length, s).toBeGreaterThan(0);
      expect(mimicsFor(s).length, s).toBeGreaterThan(0);
    });
  });
});

describe('causes and groups', () => {
  it('cause ids are unique, each in a real group, with a clue', () => {
    expect(new Set(CAUSES.map((x) => x.id)).size).toBe(CAUSES.length);
    const groups = CAUSE_GROUPS.map((g) => g.id);
    expect(new Set(groups).size).toBe(groups.length);
    CAUSES.forEach((x) => {
      expect(groups, x.id).toContain(x.group);
      expect(x.clue.length, x.id).toBeGreaterThan(30);
    });
    groups.forEach((g) => expect(CAUSES.some((x) => x.group === g), g).toBe(true));
  });
  it('heart, lung, metabolic, urinary and wall causes are flagged as outside the digestive tract; bowel causes are not', () => {
    CAUSES.forEach((x) => {
      if (x.group === 'chest' || x.group === 'metabolic' || x.group === 'urinary' || x.group === 'wall') expect(x.outsideDigestiveTract, x.id).toBe(true);
      if (x.group === 'bowel' || x.group === 'hepatobiliary' || x.group === 'upper-gi-pancreas') expect(x.outsideDigestiveTract, x.id).toBe(false);
    });
    (['inferior-mi', 'dka', 'ectopic-pregnancy'] as CauseId[]).forEach((x) => {
      expect(CAUSE_BY_ID[x].outsideDigestiveTract, x).toBe(true);
      expect(CAUSE_BY_ID[x].timeCritical, x).toBe(true);
    });
  });
  it('causesByGroup keeps every cause exactly once, in group order', () => {
    SITE_IDS.forEach((s) => {
      const grouped = causesByGroup(s);
      const flat = grouped.reduce((acc, g) => acc.concat(g.causes.map((x) => x.id)), [] as CauseId[]);
      expect(flat.slice().sort(), s).toEqual(ids(s).slice().sort());
      grouped.forEach((g) => { expect(g.causes.length, s).toBeGreaterThan(0); g.causes.forEach((x) => expect(x.group).toBe(g.group.id)); });
      const order = grouped.map((g) => CAUSE_GROUPS.indexOf(g.group));
      expect(order, s).toEqual(order.slice().sort((a, b) => a - b));
    });
  });
  it('every link is a known id and every linked text is well formed', () => {
    CAUSES.forEach((x) => { if (x.linkId !== null) expect(knownId(x.linkId), `${x.id} → ${x.linkId}`).toBe(true); });
    ORGANS.forEach((o) => expect(knownId(o.linkId), `${o.id} → ${o.linkId}`).toBe(true));
    LINKED_TEXTS.forEach((t) => {
      expect(markupErrors(t), t.slice(0, 40)).toEqual([]);
      refsIn(t).forEach((r) => expect(knownId(r.targetId), `${r.targetId} in "${t.slice(0, 40)}"`).toBe(true));
    });
  });
});

describe('organs', () => {
  it('every organ lies in at least one real region and every region has an organ', () => {
    expect(new Set(ORGANS.map((o) => o.id)).size).toBe(ORGANS.length);
    ORGANS.forEach((o) => { expect(o.regions.length, o.id).toBeGreaterThan(0); o.regions.forEach((r) => expect(REGION_BY_ID[r], o.id).toBeTruthy()); });
    REGIONS.forEach((r) => expect(organsFor(r.id).length, r.id).toBeGreaterThan(0));
  });
  it('places the classic organs', () => {
    const at = (s: SiteId) => organsFor(s).map((o) => o.id);
    expect(at('right-hypochondriac')).toEqual(expect.arrayContaining(['liver', 'gallbladder']));
    expect(at('left-hypochondriac')).toEqual(expect.arrayContaining(['spleen', 'stomach']));
    expect(at('epigastric')).toEqual(expect.arrayContaining(['stomach', 'pancreas', 'aorta']));
    expect(at('right-iliac')).toContain('appendix');
    expect(at('left-iliac')).toContain('sigmoid-colon');
    expect(at('hypogastric')).toContain('bladder');
    expect(at('ruq')).toEqual(expect.arrayContaining(['liver', 'right-kidney']));
    expect(at('ruq')).not.toContain('spleen');
    expect(at('diffuse').length).toBe(ORGANS.length);
  });
});

describe('referred pain', () => {
  it('covers shoulder tip, back and groin, with causes that exist', () => {
    expect(REFERRED_SITES.map((r) => r.id)).toEqual(expect.arrayContaining(['right-shoulder-tip', 'left-shoulder-tip', 'back', 'groin']));
    REFERRED_SITES.forEach((r) => { expect(r.causes.length, r.id).toBeGreaterThan(0); r.causes.forEach((x) => expect(CAUSE_BY_ID[x], r.id).toBeTruthy()); });
  });
  it('is offered only where a cause of that site produces it', () => {
    const sites = (s: SiteId) => referredFor(s).map((r) => r.site.id);
    expect(sites('right-hypochondriac')).toEqual(expect.arrayContaining(['right-shoulder-tip', 'right-shoulder-blade']));
    expect(sites('left-hypochondriac')).toContain('left-shoulder-tip');
    expect(sites('epigastric')).toContain('back');
    expect(sites('left-lumbar')).toContain('groin');
    expect(sites('right-iliac')).toEqual(expect.arrayContaining(['navel-first', 'right-shoulder-tip']));
    expect(sites('right-hypochondriac')).not.toContain('groin');
    SITE_IDS.forEach((s) => referredFor(s).forEach((r) => {
      expect(r.causes.length, s).toBeGreaterThan(0);
      r.causes.forEach((x) => expect(ids(s), `${s}: ${x.id}`).toContain(x.id));
    }));
  });
});

describe('sites', () => {
  it('are nine regions, four quadrants and diffuse, each with a title and a description', () => {
    expect(SITE_IDS.length).toBe(14);
    SITE_IDS.forEach((s) => { expect(siteTitle(s).length, s).toBeGreaterThan(5); expect(siteAka(s).length, s).toBeGreaterThan(5); });
    expect(isRegion('epigastric') && !isQuadrant('epigastric')).toBe(true);
    expect(isQuadrant('ruq') && !isRegion('ruq')).toBe(true);
    expect(isRegion('diffuse') || isQuadrant('diffuse')).toBe(false);
  });
  it('light up the right regions on the map', () => {
    expect(regionsOfSite('epigastric')).toEqual(['epigastric']);
    expect(regionsOfSite('rlq').slice().sort()).toEqual(['hypogastric', 'right-iliac', 'right-lumbar', 'umbilical']);
    expect(regionsOfSite('diffuse').length).toBe(9);
  });
});

describe('practice vignettes', () => {
  it('have unique ids, every field filled and a real site', () => {
    expect(VIGNETTES.length).toBeGreaterThanOrEqual(12);
    expect(new Set(VIGNETTES.map((v) => v.id)).size).toBe(VIGNETTES.length);
    VIGNETTES.forEach((v) => {
      [v.patient, v.siteText, v.character, v.radiation, v.associated].forEach((t) => expect(t.trim().length, v.id).toBeGreaterThan(3));
      expect(v.explanation.length, v.id).toBeGreaterThan(120);
      expect(SITE_IDS, v.id).toContain(v.site);
    });
  });
  it('offer four different groups including the answer, in the fixed group order', () => {
    VIGNETTES.forEach((v) => {
      const options = quizOptions(v).map((g) => g.id);
      expect(options.length, v.id).toBe(QUIZ_OPTION_COUNT);
      expect(new Set(options).size, v.id).toBe(QUIZ_OPTION_COUNT);
      expect(options, v.id).toContain(v.answer);
      const order = options.map((g) => CAUSE_GROUPS.map((x) => x.id).indexOf(g));
      expect(order, v.id).toEqual(order.slice().sort((a, b) => a - b));
    });
    // the answer is not always in the same position
    expect(new Set(VIGNETTES.map((v) => quizOptions(v).map((g) => g.id).indexOf(v.answer))).size).toBeGreaterThan(2);
  });
  it('the leading causes belong to the answer group and to the site; the others to different groups', () => {
    VIGNETTES.forEach((v) => {
      expect(v.leading.length, v.id).toBeGreaterThan(0);
      v.leading.forEach((x) => expect(CAUSE_BY_ID[x].group, `${v.id}: ${x}`).toBe(v.answer));
      expect(ids(v.site), v.id).toContain(v.leading[0]);
      expect(v.alsoConsider.length, v.id).toBeGreaterThanOrEqual(3);
      v.alsoConsider.forEach((x) => expect(CAUSE_BY_ID[x].group, `${v.id}: ${x}`).not.toBe(v.answer));
    });
  });
  it('every answer group in use is covered, and feedback always raises a cause from outside the digestive tract or a time-critical one', () => {
    const answers = new Set(VIGNETTES.map((v) => v.answer));
    CAUSE_GROUPS.forEach((g) => expect(answers.has(g.id), g.id).toBe(true));
    VIGNETTES.forEach((v) => {
      const also = gradeAnswer(v, v.answer).alsoConsider;
      expect(also.some((x) => x.outsideDigestiveTract || x.timeCritical), v.id).toBe(true);
    });
  });
  it('the mimics named in the brief appear in feedback: heart attack, ketoacidosis and ectopic pregnancy', () => {
    const raised = new Set<string>();
    VIGNETTES.forEach((v) => { const f = gradeAnswer(v, v.answer); f.leading.concat(f.alsoConsider).forEach((x) => raised.add(x.id)); });
    (['inferior-mi', 'dka', 'ectopic-pregnancy'] as CauseId[]).forEach((x) => expect(raised.has(x), x).toBe(true));
    // and each is raised as a "consider" in a story whose best answer is something else
    (['inferior-mi', 'dka', 'ectopic-pregnancy'] as CauseId[]).forEach((x) => expect(VIGNETTES.some((v) => v.alsoConsider.indexOf(x) >= 0), x).toBe(true));
  });
});

describe('grading', () => {
  const v = VIGNETTES.filter((x) => x.id === 'v-appendix')[0];
  it('marks the best-fitting group correct and words it as a fit, not a diagnosis', () => {
    const f = gradeAnswer(v, 'bowel');
    expect(f.correct).toBe(true);
    expect(f.answer.id).toBe('bowel');
    expect(f.verdict).toMatch(/does not prove/);
    expect(f.reminder).toBe(DIFFERENTIAL_REMINDER);
    expect(DIFFERENTIAL_REMINDER).toMatch(/not a diagnosis/);
    expect(f.leading.map((x) => x.id)).toEqual(['appendicitis']);
  });
  it('a wrong choice that is still on the list is told so; an unrelated one is not', () => {
    const near = gradeAnswer(v, 'urinary');
    expect(near.correct).toBe(false);
    expect(near.verdict).toMatch(/still on the list/);
    const far = gradeAnswer(v, 'hepatobiliary');
    expect(far.correct).toBe(false);
    expect(far.verdict).toMatch(/fit your choice less well/);
    expect(far.chosen.id).toBe('hepatobiliary');
    expect(far.answer.id).toBe('bowel');
  });
  it('lists mimics from outside the digestive tract first', () => {
    VIGNETTES.forEach((x) => {
      const flags = gradeAnswer(x, x.answer).alsoConsider.map((k) => k.outsideDigestiveTract);
      expect(flags, x.id).toEqual(flags.slice().sort((a, b) => Number(b) - Number(a)));
      expect(flags.length, x.id).toBe(x.alsoConsider.length);
    });
  });
  it('steps through every vignette and wraps round', () => {
    let id = nextVignetteId(null);
    expect(id).toBe(VIGNETTES[0].id);
    const seen: string[] = [];
    for (let i = 0; i < VIGNETTES.length; i++) { seen.push(id); id = nextVignetteId(id); }
    expect(new Set(seen).size).toBe(VIGNETTES.length);
    expect(id).toBe(VIGNETTES[0].id);
    expect(nextVignetteId('no-such-id')).toBe(VIGNETTES[0].id);
  });
  it('keeps a running tally without changing the old one', () => {
    const one = tallyAfter(EMPTY_TALLY, true);
    const two = tallyAfter(one, false);
    expect(EMPTY_TALLY).toEqual({ answered: 0, correct: 0 });
    expect(one).toEqual({ answered: 1, correct: 1 });
    expect(two).toEqual({ answered: 2, correct: 1 });
  });
  it('says what the table leaves out', () => {
    expect(MODEL_OMISSIONS.length).toBeGreaterThanOrEqual(5);
    expect(MODEL_OMISSIONS.join(' ')).toMatch(/probability/);
  });
});

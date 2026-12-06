import { describe, expect, it } from 'vitest';
import {
  ABO_GROUPS, ALL_GROUPS, BEDSIDE_ORDER, BEDSIDE_RULES, BEDSIDE_START_ORDER, BEDSIDE_STEPS, INTRO, NEVER_USE_NOTICE, PRODUCTS, RECIPIENTS, RELATED_IDS,
  SAMPLE_ORDER, SCENARIOS, SOURCE_IDS, STORAGE_KEY, TEACHING_BANNER, UNIVERSAL_PLASMA_ABO, UNIVERSAL_RED_CELL_GROUP, WELLS,
  aboRedCellCompatible, antibodiesOf, antigensOf, donorChoices, emergencyRedCells, emptyRecord, expectedDonors, explainChoice, explainGrouping,
  groupId, groupLabel, groupingReactions, interpretGrouping, markGrouping, markOrder, markSelection, moveStep, parseGroup, parseRecord,
  plasmaCompatible, plasmaDonorsFor, plateletDonorsFor, plateletTier, redCellDonorsFor, redCellStatus, rowRevealed,
  type Abo, type GroupId,
} from '@/systems/hematology-labs/lib/bloodTyping';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

describe('blood groups', () => {
  it('lists the eight ABO and RhD groups once each, and ids round-trip', () => {
    expect(ALL_GROUPS.length).toBe(8);
    expect(ALL_GROUPS.filter((g, i) => ALL_GROUPS.indexOf(g) === i).length).toBe(8);
    for (const g of ALL_GROUPS) expect(groupId(parseGroup(g))).toBe(g);
    expect(parseGroup('AB-')).toEqual({ abo: 'AB', rhd: 'neg' });
    expect(groupLabel('O+')).toBe('O RhD positive');
  });

  it('gives each group the right antigens', () => {
    expect(antigensOf('O-')).toEqual([]);
    expect(antigensOf('O+')).toEqual(['D']);
    expect(antigensOf('A-')).toEqual(['A']);
    expect(antigensOf('B+')).toEqual(['B', 'D']);
    expect(antigensOf('AB+')).toEqual(['A', 'B', 'D']);
  });

  it('gives each ABO group the antibodies against the antigens it lacks (Landsteiner)', () => {
    expect(antibodiesOf('O')).toEqual(['anti-A', 'anti-B']);
    expect(antibodiesOf('A')).toEqual(['anti-B']);
    expect(antibodiesOf('B')).toEqual(['anti-A']);
    expect(antibodiesOf('AB')).toEqual([]);
    // never an antibody against an antigen the person carries
    for (const abo of ABO_GROUPS) {
      const own = antigensOf(`${abo}-` as GroupId);
      for (const ab of antibodiesOf(abo)) expect(own.indexOf(ab === 'anti-A' ? 'A' : 'B')).toBe(-1);
      expect(own.length + antibodiesOf(abo).length).toBe(2);
    }
  });
});

describe('grouping reactions', () => {
  it('has three forward wells and two reverse wells', () => {
    expect(WELLS.filter((w) => w.phase === 'forward').map((w) => w.id)).toEqual(['antiA', 'antiB', 'antiD']);
    expect(WELLS.filter((w) => w.phase === 'reverse').map((w) => w.id)).toEqual(['aCells', 'bCells']);
  });

  it('draws the textbook patterns', () => {
    expect(groupingReactions('A+')).toEqual({ antiA: true, antiB: false, antiD: true, aCells: false, bCells: true });
    expect(groupingReactions('O-')).toEqual({ antiA: false, antiB: false, antiD: false, aCells: true, bCells: true });
    expect(groupingReactions('AB+')).toEqual({ antiA: true, antiB: true, antiD: true, aCells: false, bCells: false });
    expect(groupingReactions('B-')).toEqual({ antiA: false, antiB: true, antiD: false, aCells: true, bCells: false });
  });

  it('every group has a different pattern, and the reverse wells are always the opposite of the forward ABO wells', () => {
    const seen: string[] = [];
    for (const g of ALL_GROUPS) {
      const r = groupingReactions(g);
      expect(r.aCells).toBe(!r.antiA);
      expect(r.bCells).toBe(!r.antiB);
      const key = JSON.stringify(r);
      expect(seen.indexOf(key)).toBe(-1);
      seen.push(key);
    }
  });

  it('reading the wells gives back the group that made them', () => {
    for (const g of ALL_GROUPS) {
      const i = interpretGrouping(groupingReactions(g));
      expect(i.consistent, g).toBe(true);
      expect(i.group, g).toBe(g);
    }
  });

  it('reports no group when forward and reverse disagree', () => {
    // forward says A, reverse (both cells clump) says O
    const i = interpretGrouping({ antiA: true, antiB: false, antiD: true, aCells: true, bCells: true });
    expect(i.forwardAbo).toBe('A');
    expect(i.reverseAbo).toBe('O');
    expect(i.consistent).toBe(false);
    expect(i.group).toBeNull();
  });

  it('marks each part of a reading separately', () => {
    const right = markGrouping('B-', { abo: 'B', rhd: 'neg', antigens: ['B'], antibodies: ['anti-A'] });
    expect(right.allCorrect).toBe(true);
    const wrongRh = markGrouping('B-', { abo: 'B', rhd: 'pos', antigens: ['B', 'D'], antibodies: ['anti-A'] });
    expect(wrongRh).toEqual({ aboCorrect: true, rhdCorrect: false, antigensCorrect: false, antibodiesCorrect: true, allCorrect: false });
    // group AB: no ABO antibodies, so an empty list is the right answer
    expect(markGrouping('AB+', { abo: 'AB', rhd: 'pos', antigens: ['D', 'B', 'A'], antibodies: [] }).allCorrect).toBe(true);
    expect(markGrouping('O+', { abo: null, rhd: null, antigens: [], antibodies: [] }).allCorrect).toBe(false);
  });

  it('offers every group once as a practice sample and explains each', () => {
    expect(SAMPLE_ORDER.slice().sort()).toEqual(ALL_GROUPS.slice().sort());
    for (const g of ALL_GROUPS) {
      const lines = explainGrouping(g);
      expect(lines.length).toBe(4);
      expect(lines[0]).toContain(`group ${parseGroup(g).abo}`);
      expect(lines[2]).toContain(parseGroup(g).rhd === 'pos' ? 'RhD positive' : 'RhD negative');
    }
    expect(explainGrouping('O-')[0]).toContain('neither A nor B antigen');
    expect(explainGrouping('AB+')[1]).toContain('neither anti-A nor anti-B');
  });
});

describe('compatibility', () => {
  it('ABO red cell rules: O gives to all, AB receives from all', () => {
    for (const r of ABO_GROUPS) {
      expect(aboRedCellCompatible('O', r)).toBe(true);
      expect(aboRedCellCompatible(r, 'AB')).toBe(true);
      expect(aboRedCellCompatible(r, r)).toBe(true);
    }
    expect(aboRedCellCompatible('A', 'B')).toBe(false);
    expect(aboRedCellCompatible('B', 'A')).toBe(false);
    expect(aboRedCellCompatible('AB', 'A')).toBe(false);
    expect(aboRedCellCompatible('A', 'O')).toBe(false);
  });

  it('red cells are compatible exactly when no donor antigen is missing from the recipient', () => {
    for (const d of ALL_GROUPS) {
      for (const r of ALL_GROUPS) {
        const own = antigensOf(r);
        const foreign = antigensOf(d).filter((a) => own.indexOf(a) < 0);
        expect(redCellStatus(d, r) === 'compatible', `${d} to ${r}`).toBe(foreign.length === 0);
      }
    }
  });

  it('separates an RhD mismatch from ABO incompatibility', () => {
    expect(redCellStatus('O+', 'O-')).toBe('rhd-mismatch');
    expect(redCellStatus('A+', 'AB-')).toBe('rhd-mismatch');
    expect(redCellStatus('A-', 'A+')).toBe('compatible');
    expect(redCellStatus('A+', 'B+')).toBe('abo-incompatible');
    // ABO incompatibility is reported even when RhD also mismatches
    expect(redCellStatus('AB+', 'O-')).toBe('abo-incompatible');
  });

  it('O RhD negative suits every recipient; AB RhD positive can receive every group', () => {
    expect(UNIVERSAL_RED_CELL_GROUP).toBe('O-');
    for (const r of ALL_GROUPS) expect(redCellDonorsFor(r).indexOf('O-')).toBeGreaterThanOrEqual(0);
    expect(redCellDonorsFor('AB+')).toEqual(ALL_GROUPS);
    expect(redCellDonorsFor('O-')).toEqual(['O-']);
    expect(redCellDonorsFor('A+')).toEqual(['O-', 'O+', 'A-', 'A+']);
    expect(redCellDonorsFor('B-')).toEqual(['O-', 'B-']);
  });

  it('plasma is the mirror image of red cells', () => {
    for (const d of ABO_GROUPS) for (const r of ABO_GROUPS) expect(plasmaCompatible(d, r)).toBe(aboRedCellCompatible(r, d));
    expect(UNIVERSAL_PLASMA_ABO).toBe('AB');
    for (const r of ABO_GROUPS) expect(plasmaDonorsFor(r).indexOf('AB')).toBeGreaterThanOrEqual(0);
    expect(plasmaDonorsFor('O')).toEqual(ABO_GROUPS);
    expect(plasmaDonorsFor('AB')).toEqual(['AB']);
    expect(plasmaDonorsFor('A')).toEqual(['A', 'AB']);
    // group O plasma only for group O
    expect(ABO_GROUPS.filter((r) => plasmaCompatible('O', r))).toEqual(['O']);
  });

  it('plasma is compatible exactly when no donor antibody meets a recipient antigen', () => {
    for (const d of ABO_GROUPS) {
      for (const r of ABO_GROUPS) {
        const own = antigensOf(`${r}-` as GroupId);
        const clash = antibodiesOf(d).filter((ab) => own.indexOf(ab === 'anti-A' ? 'A' : 'B') >= 0);
        expect(plasmaCompatible(d, r), `${d} to ${r}`).toBe(clash.length === 0);
      }
    }
  });

  it('platelet tiers: same group first, plasma-compatible second', () => {
    for (const g of ABO_GROUPS) expect(plateletTier(g, g)).toBe('identical');
    expect(plateletTier('AB', 'A')).toBe('plasma-compatible');
    expect(plateletTier('A', 'O')).toBe('plasma-compatible');
    expect(plateletTier('O', 'A')).toBe('plasma-incompatible');
    expect(plateletTier('A', 'B')).toBe('plasma-incompatible');
    expect(plateletDonorsFor('AB')).toEqual(['AB']);
    expect(plateletDonorsFor('B')).toEqual(['B', 'AB']);
    for (const r of ABO_GROUPS) expect(plateletDonorsFor(r)).toEqual(plasmaDonorsFor(r));
  });

  it('expected answers use the right kind of choice for each product', () => {
    expect(PRODUCTS.map((p) => p.id)).toEqual(['red-cells', 'plasma', 'platelets']);
    expect(donorChoices('red-cells')).toEqual(ALL_GROUPS);
    expect(donorChoices('plasma')).toEqual(ABO_GROUPS);
    expect(expectedDonors('red-cells', 'A-')).toEqual(['O-', 'A-']);
    expect(expectedDonors('plasma', 'A-')).toEqual(['A', 'AB']);
    expect(expectedDonors('platelets', 'O+')).toEqual(ABO_GROUPS);
    for (const p of PRODUCTS) {
      for (const g of ALL_GROUPS) {
        const e = expectedDonors(p.id, g);
        expect(e.length).toBeGreaterThan(0);
        expect(e.every((x) => donorChoices(p.id).indexOf(x) >= 0)).toBe(true);
      }
    }
  });

  it('marks a selection: missed and wrong ticks are listed', () => {
    expect(markSelection(['O-', 'A-'], ['A-', 'O-'])).toEqual({ correct: true, missed: [], wrong: [] });
    expect(markSelection(['O-', 'A-'], ['A-', 'A+'])).toEqual({ correct: false, missed: ['O-'], wrong: ['A+'] });
    expect(markSelection(['AB'], []).correct).toBe(false);
  });

  it('explains every choice in words that match the rule', () => {
    expect(explainChoice('red-cells', 'A+', 'O+')).toContain('ABO incompatible');
    expect(explainChoice('red-cells', 'A+', 'O+')).toContain('anti-A');
    expect(explainChoice('red-cells', 'AB-', 'O-')).toContain('anti-A and anti-B');
    expect(explainChoice('red-cells', 'O+', 'O-')).toContain('anti-D');
    expect(explainChoice('red-cells', 'O-', 'AB+')).toContain('compatible');
    expect(explainChoice('plasma', 'O', 'A+')).toContain('incompatible');
    expect(explainChoice('plasma', 'AB', 'O-')).toContain('no ABO antibodies');
    expect(explainChoice('platelets', 'B', 'B+')).toContain('first choice');
    expect(explainChoice('platelets', 'O', 'AB+')).toContain('plasma-incompatible');
    for (const p of PRODUCTS) {
      for (const g of ALL_GROUPS) {
        for (const c of donorChoices(p.id)) {
          const text = explainChoice(p.id, c, g);
          expect(text.length).toBeGreaterThan(25);
          expect(text).not.toMatch(/undefined|  /);
          // an expected tick is never described as incompatible, and the reverse
          const expected = expectedDonors(p.id, g).indexOf(c) >= 0;
          expect(/incompatible|avoided/.test(text), `${p.id} ${c} to ${g}`).toBe(!expected);
        }
      }
    }
  });

  it('has one synthetic recipient per group', () => {
    expect(RECIPIENTS.map((r) => r.group).sort()).toEqual(ALL_GROUPS.slice().sort());
    expect(RECIPIENTS.every((r) => r.context.length > 30)).toBe(true);
    expect(RECIPIENTS.map((r) => r.id).filter((id, i, all) => all.indexOf(id) === i).length).toBe(RECIPIENTS.length);
  });

  it('emergency red cells: group O, RhD negative kept for people who could become pregnant', () => {
    const young = emergencyRedCells(true);
    expect(young.firstChoice).toBe('O-');
    expect(young.oPositiveMayBeUsed).toBe(false);
    const older = emergencyRedCells(false);
    expect(parseGroup(older.firstChoice).abo).toBe('O');
    expect(older.oPositiveMayBeUsed).toBe(true);
    expect(older.note).toContain('local policy');
  });

  it('a matrix row is revealed by its own recipient only', () => {
    expect(rowRevealed('red-cells', 'A+', ['A+'])).toBe(true);
    expect(rowRevealed('red-cells', 'A-', ['A+'])).toBe(false);
    // plasma and platelet rows are ABO rows: either RhD type of that group reveals them
    expect(rowRevealed('plasma', 'A', ['A-'])).toBe(true);
    expect(rowRevealed('platelets', 'A', ['A+'])).toBe(true);
    expect(rowRevealed('plasma', 'AB', ['A+', 'B-'])).toBe(false);
  });
});

describe('scenarios', () => {
  it('cover the antibody screen, crossmatch, emergency group O and RhD in pregnancy', () => {
    const ids = SCENARIOS.map((s) => s.id);
    for (const need of ['antibody-screen', 'crossmatch', 'emergency-unknown-group', 'rhd-pregnancy']) expect(ids).toContain(need);
    expect(ids.filter((id, i) => ids.indexOf(id) === i).length).toBe(ids.length);
  });

  it('each has four options, exactly one correct, with feedback for all', () => {
    for (const s of SCENARIOS) {
      expect(s.options.length, s.id).toBe(4);
      expect(s.options.filter((o) => o.correct).length, s.id).toBe(1);
      expect(s.options.every((o) => o.feedback.length > 30 && o.label.length > 10), s.id).toBe(true);
      expect(s.stem.length, s.id).toBeGreaterThan(60);
      expect(s.takeaway.length, s.id).toBeGreaterThan(60);
    }
  });

  it('the grouping-discrepancy scenario describes wells that the model also calls inconsistent', () => {
    expect(interpretGrouping({ antiA: true, antiB: false, antiD: false, aCells: true, bCells: true }).consistent).toBe(false);
  });

  it('gives no doses, volumes or rates', () => {
    const all = SCENARIOS.map((s) => [s.stem, s.question, s.takeaway].concat(s.options.map((o) => `${o.label} ${o.feedback}`)).join(' ')).join(' ')
      + PRODUCTS.map((p) => `${p.ask} ${p.rule} ${p.notes.join(' ')}`).join(' ');
    expect(all).not.toMatch(/\d\s?(mg|mL|ml|units?\/|micrograms?|IU|g\/kg|mL\/kg)\b/);
  });
});

describe('bedside check', () => {
  it('has six steps; the patient is identified before the unit is checked and nothing starts before both', () => {
    expect(BEDSIDE_STEPS.length).toBe(6);
    const at = (id: string) => BEDSIDE_ORDER.indexOf(id);
    expect(at('ask-identity')).toBeLessThan(at('wristband'));
    expect(at('wristband')).toBeLessThan(at('compatibility-label'));
    expect(at('compatibility-label')).toBeLessThan(at('start-observe'));
    expect(at('start-observe')).toBe(BEDSIDE_ORDER.length - 1);
    expect(BEDSIDE_RULES.some((r) => /do not transfuse/i.test(r))).toBe(true);
  });

  it('starts jumbled: the same steps, none in its right place', () => {
    expect(BEDSIDE_START_ORDER.slice().sort()).toEqual(BEDSIDE_ORDER.slice().sort());
    expect(markOrder(BEDSIDE_START_ORDER).correctCount).toBe(0);
  });

  it('moves a step one place and leaves impossible moves alone', () => {
    const o = ['a', 'b', 'c'];
    expect(moveStep(o, 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveStep(o, 1, 1)).toEqual(['a', 'c', 'b']);
    expect(moveStep(o, 0, -1)).toBe(o);
    expect(moveStep(o, 2, 1)).toBe(o);
    expect(o).toEqual(['a', 'b', 'c']);
  });

  it('marks the order position by position', () => {
    expect(markOrder(BEDSIDE_ORDER)).toEqual({ inPlace: [true, true, true, true, true, true], correctCount: 6, allCorrect: true });
    const swapped = moveStep(BEDSIDE_ORDER, 0, 1);
    const m = markOrder(swapped);
    expect(m.inPlace.slice(0, 2)).toEqual([false, false]);
    expect(m.correctCount).toBe(4);
    expect(m.allCorrect).toBe(false);
  });

  it('the jumbled list can be sorted with the move buttons alone', () => {
    let order = BEDSIDE_START_ORDER.slice();
    // insertion by repeated single moves, as a keyboard user would do it
    for (let target = 0; target < BEDSIDE_ORDER.length; target++) {
      let from = order.indexOf(BEDSIDE_ORDER[target]);
      while (from > target) { order = moveStep(order, from, -1); from--; }
    }
    expect(markOrder(order).allCorrect).toBe(true);
  });
});

describe('practice record', () => {
  it('uses the agreed storage key and starts empty', () => {
    expect(STORAGE_KEY).toBe('cardiosim.hematology-labs.blood-typing');
    expect(parseRecord(null)).toEqual(emptyRecord());
    expect(parseRecord('')).toEqual(emptyRecord());
  });

  it('round-trips a record', () => {
    const r = emptyRecord();
    r.grouped = ['O-', 'A+'];
    r.matrix.plasma = ['B+'];
    r.scenarios.crossmatch = true;
    r.bedsideDone = true;
    expect(parseRecord(JSON.stringify(r))).toEqual(r);
  });

  it('drops anything it does not recognise', () => {
    expect(parseRecord('not json')).toEqual(emptyRecord());
    expect(parseRecord('[1,2]')).toEqual(emptyRecord());
    const odd = JSON.stringify({ grouped: ['A+', 'Z+', 7], matrix: { 'red-cells': 'x', plasma: ['O-', 'nope'] }, scenarios: { crossmatch: 'yes', invented: true, 'antibody-screen': false }, bedsideDone: 'true' });
    expect(parseRecord(odd)).toEqual({ grouped: ['A+'], matrix: { 'red-cells': [], plasma: ['O-'], platelets: [] }, scenarios: { 'antibody-screen': false }, bedsideDone: false });
  });
});

describe('text and links', () => {
  const linked: string[] = [INTRO]
    .concat(PRODUCTS.reduce((all: string[], p) => all.concat(p.notes), []))
    .concat(SCENARIOS.reduce((all: string[], s) => all.concat([s.takeaway], s.options.map((o) => o.feedback)), []));

  it('carries the teaching banner and the never-for-real-transfusion notice', () => {
    expect(TEACHING_BANNER).toBe('Teaching model: simplified, not validated, not reviewed by a clinician, not for patient care.');
    expect(NEVER_USE_NOTICE).toMatch(/never be used to select or check blood for a real transfusion/);
  });

  it('links only to known pages, with well-formed markup', () => {
    for (const t of linked) {
      expect(markupErrors(t), t).toEqual([]);
      for (const ref of refsIn(t)) expect(knownId(ref.targetId), ref.targetId).toBe(true);
    }
    for (const id of RELATED_IDS.concat(PRODUCTS.map((p) => p.linkId))) expect(knownId(id), id).toBe(true);
    expect(refsIn(INTRO).length).toBeGreaterThanOrEqual(3);
  });

  it('text shown without link rendering contains no link markup', () => {
    const plain = SCENARIOS.reduce((all: string[], s) => all.concat([s.stem, s.question], s.options.map((o) => o.label)), [])
      .concat(PRODUCTS.reduce((all: string[], p) => all.concat([p.ask, p.rule]), []), BEDSIDE_RULES, RECIPIENTS.map((r) => r.context))
      .concat(BEDSIDE_STEPS.reduce((all: string[], s) => all.concat([s.title, s.why]), []));
    for (const t of plain) expect(t, t).not.toMatch(/\[\[|\]\]/);
    for (const g of ALL_GROUPS) for (const line of explainGrouping(g)) expect(line).not.toMatch(/\[\[/);
  });

  it('cites only sources in the register', () => {
    expect(SOURCE_IDS.length).toBeGreaterThan(0);
    for (const s of SOURCE_IDS) expect(SOURCE_BY_ID[s], s).toBeTruthy();
  });

  it('every ABO group label is a valid Abo', () => {
    const abos: Abo[] = ['O', 'A', 'B', 'AB'];
    expect(ABO_GROUPS).toEqual(abos);
  });
});

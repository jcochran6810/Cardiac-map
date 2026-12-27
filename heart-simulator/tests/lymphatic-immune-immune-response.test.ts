import { describe, expect, it } from 'vitest';
import {
  DETECTABLE, EXTINCTION_LOAD, FEVER_MAX_RISE_C, FEVER_THRESHOLD_C, IGG_AXIS_MAX, INOCULUM, MODEL_LIMITS, NAIVE_HOST, NORMAL_TEMP_C,
  OVERWHELMING_LOAD, PHASE_TITLE, SAMPLE_HOURS, SCENARIOS, SCENARIO_BY_ID, TIMELINE_HOURS, TOOL_SOURCES, TRACES,
  captionAt, cellActivity, compareSentences, describeScene, formatTime, hoursToPosition, levelWord, phaseAt, positionToHours,
  sampleAt, scenarioCurve, simulate, stimulus, summarize, temperatureFor,
  type PhaseId, type ScenarioId,
} from '@/systems/lymphatic-immune/lib/immuneResponse';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';
import { knownId } from '@/platform/knowledge/known';
import { SOURCE_BY_ID } from '@/platform/sources/register';

const REQUIRED: ScenarioId[] = ['first-exposure', 're-exposure', 'vaccinated', 'absent-spleen', 'neutropenia', 't-cell-deficiency'];
const DAY = 24;
const sum = (id: ScenarioId) => summarize(scenarioCurve(id));

describe('immune response timeline: scenarios and text', () => {
  it('has the six scenarios of the brief, once each, with every field filled', () => {
    expect(SCENARIOS.map((s) => s.id).sort()).toEqual(REQUIRED.slice().sort());
    for (const s of SCENARIOS) {
      expect(SCENARIO_BY_ID[s.id]).toBe(s);
      expect(s.title.length, s.id).toBeGreaterThan(3);
      expect(s.short.length, s.id).toBeGreaterThan(20);
      expect(s.description.length, s.id).toBeGreaterThan(80);
      expect(s.caveat.length, s.id).toBeGreaterThan(40);
      expect(s.lookFor.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.seeAlso.length, s.id).toBeGreaterThan(0);
    }
  });

  it('links only to known pages, with valid markup', () => {
    const texts: string[] = [];
    for (const s of SCENARIOS) {
      texts.push(s.description, s.caveat, ...s.lookFor);
      for (const id of s.seeAlso) expect(knownId(id), `${s.id}: ${id}`).toBe(true);
      // captions across the whole course
      const curve = scenarioCurve(s.id);
      for (let h = 0; h <= TIMELINE_HOURS; h += 6) texts.push(captionAt(s.id, curve[h]).immune);
    }
    for (const t of TRACES) expect(knownId(t.linkId), t.id).toBe(true);
    for (const text of texts) {
      expect(markupErrors(text), text).toEqual([]);
      for (const ref of refsIn(text)) expect(knownId(ref.targetId), ref.targetId).toBe(true);
    }
  });

  it('cites only sources that are in the register, and states its limits', () => {
    expect(TOOL_SOURCES.length).toBeGreaterThan(0);
    for (const id of TOOL_SOURCES) expect(SOURCE_BY_ID[id], id).toBeTruthy();
    expect(MODEL_LIMITS.length).toBeGreaterThanOrEqual(5);
    expect(MODEL_LIMITS.join(' ')).toMatch(/no treatment/i);
  });

  it('contains no drug doses', () => {
    const all = JSON.stringify(SCENARIOS) + MODEL_LIMITS.join(' ');
    expect(all).not.toMatch(/\d\s?(mg|mcg|micrograms?|g\/kg|mL|units)\b/);
  });
});

describe('immune response timeline: model', () => {
  it('is deterministic and samples the whole timeline once per hour', () => {
    const a = simulate(NAIVE_HOST), b = simulate(NAIVE_HOST);
    expect(a).toEqual(b);
    expect(a.length).toBe(TIMELINE_HOURS / SAMPLE_HOURS + 1);
    expect(a[0].hours).toBe(0);
    expect(a[a.length - 1].hours).toBe(TIMELINE_HOURS);
    expect(a[0].pathogen).toBe(INOCULUM);
  });

  it('keeps every trace finite, non-negative and on its axis in every scenario', () => {
    for (const s of SCENARIOS) {
      for (const c of scenarioCurve(s.id)) {
        for (const t of TRACES) {
          const v = c[t.id];
          expect(Number.isFinite(v), `${s.id} ${t.id}`).toBe(true);
          expect(v, `${s.id} ${t.id} @${c.hours}`).toBeGreaterThanOrEqual(0);
          expect(v, `${s.id} ${t.id} @${c.hours}`).toBeLessThanOrEqual(t.axisMax);
        }
        expect(c.memory).toBeGreaterThanOrEqual(0);
        expect(c.memory).toBeLessThanOrEqual(1);
        expect(c.temperatureC).toBeGreaterThanOrEqual(NORMAL_TEMP_C);
        expect(c.temperatureC).toBeLessThan(NORMAL_TEMP_C + FEVER_MAX_RISE_C);
      }
    }
  });

  it('never brings a cleared pathogen back', () => {
    for (const s of SCENARIOS) {
      const curve = scenarioCurve(s.id);
      const cleared = summarize(curve).clearedAtHours;
      if (cleared === null) continue;
      for (const c of curve) if (c.hours >= cleared) expect(c.pathogen, `${s.id} @${c.hours}`).toBe(0);
    }
    expect(EXTINCTION_LOAD).toBeLessThan(INOCULUM);
  });

  it('first exposure: innate first, then T cells and IgM, then IgG; cleared in the second week; memory left', () => {
    const curve = scenarioCurve('first-exposure');
    const s = summarize(curve);
    // innate cells and cytokines are up within the first two days, while the adaptive traces are still flat
    expect(curve[2 * DAY].innate).toBeGreaterThan(0.5);
    expect(curve[2 * DAY].cytokines).toBeGreaterThan(0.3);
    expect(curve[2 * DAY].tcells).toBeLessThan(0.02);
    expect(curve[2 * DAY].igm).toBeLessThan(0.02);
    // order of appearance
    expect(s.tCellsDetectableHours).not.toBeNull();
    expect(s.igmDetectableHours).not.toBeNull();
    expect(s.iggDetectableHours).not.toBeNull();
    expect(s.igmDetectableHours as number).toBeGreaterThan(4 * DAY);
    expect(s.igmDetectableHours as number).toBeLessThan(9 * DAY);
    expect(s.iggDetectableHours as number).toBeGreaterThan((s.igmDetectableHours as number) + 2 * DAY);
    // clearance and what is left
    expect(s.clearedAtHours as number).toBeGreaterThan(7 * DAY);
    expect(s.clearedAtHours as number).toBeLessThan(14 * DAY);
    expect(s.finalMemory).toBeGreaterThan(0.5);
    const end = curve[curve.length - 1];
    expect(end.igg).toBeGreaterThan(end.igm); // IgG outlasts IgM
    expect(end.tcells).toBeLessThan(0.05); // effector T cells have died back
    expect(end.cytokines).toBeLessThan(0.01);
  });

  it('first exposure causes a fever that starts after a symptom-free gap and ends', () => {
    const curve = scenarioCurve('first-exposure');
    const s = summarize(curve);
    expect(curve[6].temperatureC).toBeLessThan(NORMAL_TEMP_C + 0.2);
    expect(s.peakTemperatureC).toBeGreaterThan(FEVER_THRESHOLD_C);
    expect(s.feverHours).toBeGreaterThan(3 * DAY);
    expect(s.feverHours).toBeLessThan(10 * DAY);
    expect(curve[curve.length - 1].temperatureC).toBeLessThan(NORMAL_TEMP_C + 0.05);
  });

  it('re-exposure is faster, larger and milder than first exposure', () => {
    const first = sum('first-exposure'), again = sum('re-exposure');
    expect(again.iggDetectableHours as number).toBeLessThan((first.iggDetectableHours as number) / 2);
    expect(again.tCellsDetectableHours as number).toBeLessThan((first.tCellsDetectableHours as number) / 2);
    expect(again.peakIgG).toBeGreaterThan(first.peakIgG * 1.5);
    expect(again.peakPathogen).toBeLessThan(first.peakPathogen / 2);
    expect(again.clearedAtHours as number).toBeLessThan(first.clearedAtHours as number);
    expect(again.feverHours).toBeLessThan(first.feverHours / 2);
    // the secondary response is dominated by IgG
    expect(again.peakIgG).toBeGreaterThan(again.peakIgM * 3);
  });

  it('vaccinated host: antibody is there from hour 0, the pathogen never rises and there is no fever', () => {
    const curve = scenarioCurve('vaccinated');
    const s = summarize(curve);
    expect(curve[0].igg).toBeGreaterThan(0.5);
    expect(curve[0].memory).toBeGreaterThan(0.3);
    expect(s.peakPathogen).toBeLessThanOrEqual(INOCULUM * 1.5);
    expect(s.feverHours).toBe(0);
    expect(s.clearedAtHours as number).toBeLessThan(sum('re-exposure').clearedAtHours as number);
  });

  it('absent spleen: same innate response, weaker IgM, slower clearance', () => {
    const normal = scenarioCurve('first-exposure'), asplenic = scenarioCurve('absent-spleen');
    expect(asplenic[2 * DAY].innate).toBeCloseTo(normal[2 * DAY].innate, 2);
    const a = summarize(normal), b = summarize(asplenic);
    expect(b.peakIgM).toBeLessThan(a.peakIgM * 0.6);
    expect(b.igmDetectableHours as number).toBeGreaterThan(a.igmDetectableHours as number);
    expect(b.clearedAtHours as number).toBeGreaterThan((a.clearedAtHours as number) + DAY);
  });

  it('neutropenia: few innate cells, an overwhelming load, and cytokines (fever) all the same', () => {
    const curve = scenarioCurve('neutropenia');
    const s = summarize(curve), first = sum('first-exposure');
    let peakInnate = 0;
    for (const c of curve) peakInnate = Math.max(peakInnate, c.innate);
    expect(peakInnate).toBeLessThan(0.2);
    expect(s.peakPathogen).toBeGreaterThan(OVERWHELMING_LOAD);
    expect(s.peakPathogen).toBeGreaterThan(first.peakPathogen * 2);
    expect(s.peakTemperatureC).toBeGreaterThan(FEVER_THRESHOLD_C);
    expect(curve[2 * DAY].pathogen).toBeGreaterThan(scenarioCurve('first-exposure')[2 * DAY].pathogen * 2);
  });

  it('T-cell deficiency: normal first days, little IgG, pathogen not cleared, little memory', () => {
    const curve = scenarioCurve('t-cell-deficiency'), normal = scenarioCurve('first-exposure');
    const s = summarize(curve), first = summarize(normal);
    expect(curve[2 * DAY].pathogen).toBeCloseTo(normal[2 * DAY].pathogen, 2);
    expect(curve[2 * DAY].innate).toBeCloseTo(normal[2 * DAY].innate, 2);
    expect(s.tCellsDetectableHours).toBeNull();
    expect(s.peakIgM).toBeGreaterThan(DETECTABLE); // some IgM is still made
    expect(s.peakIgG).toBeLessThan(first.peakIgG / 4);
    expect(s.clearedAtHours).toBeNull();
    expect(s.finalMemory).toBeLessThan(first.finalMemory / 2);
  });

  it('every other host clears the pathogen within the four weeks', () => {
    for (const id of REQUIRED) if (id !== 't-cell-deficiency') expect(sum(id).clearedAtHours, id).not.toBeNull();
  });
});

describe('immune response timeline: helpers', () => {
  it('stimulus saturates and temperature rises with cytokines', () => {
    expect(stimulus(0, 0.1)).toBe(0);
    expect(stimulus(0.1, 0.1)).toBeCloseTo(0.5, 6);
    expect(stimulus(100, 0.1)).toBeGreaterThan(0.99);
    expect(temperatureFor(0)).toBe(NORMAL_TEMP_C);
    expect(temperatureFor(0.6)).toBeGreaterThan(temperatureFor(0.3));
    expect(temperatureFor(1)).toBeLessThan(NORMAL_TEMP_C + FEVER_MAX_RISE_C);
  });

  it('maps the scrubber to hours and back, giving the first day real room', () => {
    expect(positionToHours(0)).toBe(0);
    expect(positionToHours(1)).toBe(TIMELINE_HOURS);
    expect(positionToHours(-1)).toBe(0);
    expect(positionToHours(2)).toBe(TIMELINE_HOURS);
    for (const h of [0, 3, 24, 100, 400, TIMELINE_HOURS]) expect(positionToHours(hoursToPosition(h))).toBeCloseTo(h, 6);
    // the first day takes more than a tenth of the track although it is 1/28 of the time
    expect(hoursToPosition(24)).toBeGreaterThan(0.1);
    expect(positionToHours(0.6)).toBeGreaterThan(positionToHours(0.5));
  });

  it('interpolates between samples and clamps outside the timeline', () => {
    const curve = scenarioCurve('first-exposure');
    expect(sampleAt(curve, 48).pathogen).toBe(curve[48].pathogen);
    const mid = sampleAt(curve, 48.5).pathogen;
    expect(mid).toBeCloseTo((curve[48].pathogen + curve[49].pathogen) / 2, 9);
    expect(sampleAt(curve, -5).hours).toBe(0);
    expect(sampleAt(curve, 1e6).hours).toBe(TIMELINE_HOURS);
    expect(sampleAt(curve, TIMELINE_HOURS).igg).toBe(curve[curve.length - 1].igg);
  });

  it('formats time in hours, then days', () => {
    expect(formatTime(0)).toBe('Exposure (hour 0)');
    expect(formatTime(6)).toBe('Hour 6');
    expect(formatTime(47)).toBe('Hour 47');
    expect(formatTime(60)).toBe('Day 2.5');
    expect(formatTime(TIMELINE_HOURS)).toBe('Day 28');
  });

  it('gives levels in words', () => {
    expect(levelWord(0)).toBe('none');
    expect(levelWord(0.01)).toBe('trace');
    expect(levelWord(0.1)).toBe('low');
    expect(levelWord(0.4)).toBe('moderate');
    expect(levelWord(0.7)).toBe('high');
    expect(levelWord(0.95)).toBe('very high');
    expect(levelWord(1.5, IGG_AXIS_MAX)).toBe('moderate');
  });

  it('walks the expected phases in order', () => {
    const phases = (id: ScenarioId) => {
      const host = SCENARIO_BY_ID[id].host;
      const seen: PhaseId[] = [];
      for (const c of scenarioCurve(id)) { const p = phaseAt(c, host); if (seen[seen.length - 1] !== p) seen.push(p); }
      return seen;
    };
    expect(phases('first-exposure')).toEqual(['silent', 'innate', 'adaptive', 'resolving', 'memory']);
    expect(phases('re-exposure')).toEqual(['silent', 'innate', 'adaptive', 'resolving', 'memory']);
    expect(phases('vaccinated')).toEqual(['silent', 'memory']);
    expect(phases('neutropenia')).toContain('overwhelming');
    const t = phases('t-cell-deficiency');
    expect(t[t.length - 1]).toBe('held');
    for (const id of REQUIRED) for (const p of phases(id)) expect(PHASE_TITLE[p]).toBeTruthy();
  });

  it('captions say what the patient notices, with the host-specific warnings', () => {
    const at = (id: ScenarioId, h: number) => captionAt(id, scenarioCurve(id)[h]);
    expect(at('first-exposure', 0).patient).toMatch(/nothing/i);
    expect(at('first-exposure', 4 * DAY).patient).toMatch(/fever/i);
    expect(at('first-exposure', 27 * DAY).phase).toBe('memory');
    expect(at('neutropenia', 2 * DAY).patient).toMatch(/fever may be the only sign/);
    expect(at('absent-spleen', 3 * DAY).patient).toMatch(/urgent/);
    expect(at('vaccinated', 12).patient).toMatch(/nothing/i);
    expect(at('t-cell-deficiency', 20 * DAY).patient).toMatch(/investigation/);
    expect(at('neutropenia', 4 * DAY).patient).toMatch(/urgent assessment/);
    for (const id of REQUIRED) for (const h of [0, 12, 48, 120, 240, 480, 672]) {
      const c = at(id, h);
      expect(c.patient.length, `${id} @${h}`).toBeGreaterThan(15);
      expect(c.temperatureText).toMatch(/°C \(illustrative\)/);
    }
  });

  it('reports which cells are active, and describes the drawing in words', () => {
    const host = NAIVE_HOST;
    const curve = scenarioCurve('first-exposure');
    const active = (h: number) => cellActivity(curve[h], host).filter((c) => c.active).map((c) => c.id);
    expect(active(2)).toEqual(['barrier', 'pathogen', 'macrophage', 'dendritic']);
    expect(active(2 * DAY)).toContain('neutrophil');
    expect(active(2 * DAY)).not.toContain('tcell');
    expect(active(8 * DAY)).toEqual(expect.arrayContaining(['tcell', 'plasma', 'igm']));
    expect(active(27 * DAY)).toEqual(expect.arrayContaining(['igg', 'memory']));
    expect(active(27 * DAY)).not.toContain('pathogen');
    for (const c of cellActivity(curve[5 * DAY], host)) { expect(c.level).toBeGreaterThanOrEqual(0); expect(c.level).toBeLessThanOrEqual(1); expect(c.doing.length).toBeGreaterThan(3); }
    const neutropenic = cellActivity(scenarioCurve('neutropenia')[3 * DAY], SCENARIO_BY_ID.neutropenia.host).filter((c) => c.id === 'neutrophil')[0];
    expect(neutropenic.level).toBeLessThan(0.2);
    // On day 3 of a first infection nothing adaptive is drawn: no antibody, no plasma cells and no memory cells are active yet
    // (the drawing shows a symbol only for what this list calls active)
    const early = cellActivity(curve[3 * DAY], host);
    for (const id of ['igm', 'igg', 'plasma', 'memory', 'tcell']) expect(early.filter((c) => c.id === id)[0].active, id).toBe(false);
    expect(early.filter((c) => c.id === 'plasma')[0].doing).toBe('not yet formed');
    // a vaccinated host starts with IgG kept up by long-lived plasma cells, so "not yet formed" would be wrong there
    const vaccinated = cellActivity(scenarioCurve('vaccinated')[3 * DAY], SCENARIO_BY_ID.vaccinated.host);
    expect(vaccinated.filter((c) => c.id === 'igg')[0].active).toBe(true);
    expect(vaccinated.filter((c) => c.id === 'plasma')[0].doing).not.toBe('not yet formed');
    expect(vaccinated.filter((c) => c.id === 'plasma')[0].doing).toMatch(/long-lived ones, mostly in the bone marrow, keep IgG in the blood|secreting antibody/);
    // once the pathogen is cleared, the list must not say that the IgM still in the blood is "binding pathogen"
    const afterClearance = curve.filter((c) => c.pathogen === 0 && c.igm >= 0.05);
    expect(afterClearance.length).toBeGreaterThan(0);
    for (const c of [afterClearance[0], afterClearance[afterClearance.length - 1]]) {
      const igm = cellActivity(c, host).filter((a) => a.id === 'igm')[0];
      expect(igm.active).toBe(true);
      expect(igm.doing).not.toMatch(/binding pathogen/);
      expect(igm.doing).toMatch(/no pathogen left to bind/);
    }
    expect(cellActivity(curve[8 * DAY], host).filter((a) => a.id === 'igm')[0].doing).toBe('binding pathogen and switching on complement');
    expect(describeScene('first-exposure', curve[0])).toMatch(/^First exposure, exposure \(hour 0\): pathogen load trace/);
    expect(describeScene('first-exposure', curve[8 * DAY])).toMatch(/t cells/);
  });

  it('compares two scenarios in plain sentences', () => {
    const lines = compareSentences('first-exposure', 're-exposure');
    expect(lines.length).toBe(5);
    expect(lines[0]).toMatch(/lower in Re-exposure/);
    expect(compareSentences('first-exposure', 'neutropenia')[0]).toMatch(/higher in Neutropenia/);
    expect(compareSentences('first-exposure', 'absent-spleen')[0]).toMatch(/similar/);
    expect(compareSentences('first-exposure', 't-cell-deficiency')[1]).toMatch(/never within four weeks/);
  });
});

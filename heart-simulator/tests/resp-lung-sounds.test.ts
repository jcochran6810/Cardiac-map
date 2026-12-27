import { describe, expect, it } from 'vitest';
import {
  ACOUSTICS, CHEST_DIAGRAM, LOBES, LOBE_NAMES, LUNG_SOUNDS, LUNG_SOUND_IDS, QUIZ_LENGTH, QUIZ_SOUNDS, SCENARIOS, SITES, SITE_IDS,
  audible, breathSchedule, breathTiming, buildQuiz, chestPoint, describeSchedule, findingText, lobeAt, lobesOf, partnerOf, positionInPhase, reviewExam,
  siteSchedule, sitesOf, typicalIE,
  type LungSoundId, type SoundEvent,
} from '@/systems/respiratory/lib/lungSounds';
import { knownId } from '@/platform/knowledge/known';
import { markupErrors, refsIn } from '@/platform/knowledge/markup';

const RATE = 14;
const CYCLES = 4;
const of = (sound: LungSoundId, options = {}) => breathSchedule(sound, RATE, CYCLES, options);
const total = (events: SoundEvent[]) => events.reduce((s, e) => s + e.duration, 0);
const inPhase = (events: SoundEvent[], phase: SoundEvent['phase']) => events.filter((e) => e.phase === phase);
const added = (events: SoundEvent[]) => events.filter((e) => e.layer === 'added');
const breath = (events: SoundEvent[]) => events.filter((e) => e.layer === 'breath');
const loudest = (events: SoundEvent[]) => events.reduce((m, e) => Math.max(m, e.gain), 0);

describe('breath timing', () => {
  it('inspiration and expiration add up to one breath at the rate, in the I:E asked for', () => {
    for (const rate of [8, 12, 14, 20, 30]) {
      for (const ie of [1, 1.5, 2, 3, 4]) {
        const tm = breathTiming(rate, ie);
        expect(tm.period).toBeCloseTo(60 / rate, 9);
        expect(tm.inspiration + tm.expiration).toBeCloseTo(60 / rate, 9);
        expect(tm.expiration / tm.inspiration).toBeCloseTo(ie, 9);
      }
    }
  });

  it('the resting default is 1:2', () => {
    const tm = breathTiming(15);
    expect(tm.inspiration).toBeCloseTo(4 / 3, 9);
    expect(tm.expiration).toBeCloseTo(8 / 3, 9);
  });
});

describe('breath schedules', () => {
  it('are deterministic', () => {
    for (const id of LUNG_SOUND_IDS) {
      expect(of(id)).toEqual(of(id));
      expect(of(id, { polyphonic: true, seed: 3 })).toEqual(of(id, { polyphonic: true, seed: 3 }));
    }
    // a different seed moves the crackles, repeatably
    expect(of('fine-crackles', { seed: 1 })).not.toEqual(of('fine-crackles', { seed: 2 }));
  });

  it('every event lies inside its own phase of its own breath, in time order, with a loudness of 0–1', () => {
    for (const id of LUNG_SOUND_IDS) {
      for (const options of [{}, { polyphonic: true }, { intensity: 1.5 }, { intensity: 0.2, ie: 3 }]) {
        const tm = breathTiming(RATE, (options as { ie?: number }).ie ?? typicalIE(id));
        const events = of(id, options);
        events.forEach((e, i) => {
          expect(e.gain).toBeGreaterThan(0);
          expect(e.gain).toBeLessThanOrEqual(1);
          expect(e.duration).toBeGreaterThan(0);
          expect(e.frequency).toBeGreaterThan(50);
          expect(e.frequency).toBeLessThan(4000);
          if (e.kind === 'noise') expect(e.band && e.band[0] < e.band[1]).toBe(true);
          if (i) expect(e.t).toBeGreaterThanOrEqual(events[i - 1].t);
          const cycle = Math.floor(e.t / tm.period + 1e-9);
          expect(cycle).toBeLessThan(CYCLES);
          const from = cycle * tm.period + (e.phase === 'inspiration' ? 0 : tm.inspiration);
          const to = cycle * tm.period + (e.phase === 'inspiration' ? tm.inspiration : tm.period);
          expect(e.t).toBeGreaterThanOrEqual(from - 1e-9);
          // (a click's ring is a few milliseconds: only where it starts matters)
          if (e.kind !== 'click') expect(e.t + e.duration).toBeLessThanOrEqual(to + 1e-9);
        });
      }
    }
  });

  it('repeat every breath', () => {
    for (const id of LUNG_SOUND_IDS) {
      const one = breathSchedule(id, RATE, 1);
      expect(of(id).length).toBe(one.length * CYCLES);
      expect(breathSchedule(id, RATE, 0)).toEqual([]);
    }
  });

  it('vesicular: inspiration is longer and louder than expiration, which fades early', () => {
    const tm = breathTiming(RATE);
    const [i, e] = breathSchedule('vesicular', RATE, 1);
    expect(i.phase).toBe('inspiration');
    expect(e.phase).toBe('expiration');
    expect(i.duration).toBeGreaterThan(e.duration);
    expect(i.gain).toBeGreaterThan(e.gain);
    expect(i.duration).toBeCloseTo(tm.inspiration, 9);
    expect(e.duration).toBeLessThan(tm.expiration * 0.5);
    expect(e.shape).toBe('fade');
    // no gap between them
    expect(e.t).toBeCloseTo(i.t + i.duration, 9);
    expect(added(of('vesicular'))).toEqual([]);
  });

  it('bronchial: louder and higher than vesicular, a pause between the phases, expiration at least as long and loud', () => {
    const [i, e] = breathSchedule('bronchial', RATE, 1);
    const [vi] = breathSchedule('vesicular', RATE, 1);
    expect(e.t - (i.t + i.duration)).toBeGreaterThan(0.1);
    expect(e.duration).toBeGreaterThanOrEqual(i.duration);
    expect(e.gain).toBeGreaterThanOrEqual(i.gain);
    expect(i.gain).toBeGreaterThan(vi.gain);
    expect(i.frequency).toBeGreaterThan(vi.frequency);
    expect(i.band![1]).toBeGreaterThan(vi.band![1]);
    // the pause survives fast breathing and an I:E of 1:1
    for (const rate of [10, 20, 30]) {
      for (const ie of [1, 2, 3]) {
        const [a, b] = breathSchedule('bronchial', rate, 1, { ie });
        expect(b.t - (a.t + a.duration)).toBeGreaterThan(0.05);
        expect(b.duration).toBeGreaterThanOrEqual(a.duration - 1e-9);
      }
    }
  });

  it('wheeze: continuous musical tones, mostly in expiration', () => {
    for (const polyphonic of [false, true]) {
      const tones = of('wheeze', { polyphonic }).filter((e) => e.kind === 'tone');
      expect(tones.length).toBeGreaterThan(0);
      for (const t of tones) {
        expect(t.wave).toBe('sine');
        expect(t.duration).toBeGreaterThan(0.25);
        expect(t.frequency).toBeGreaterThanOrEqual(300);
      }
      expect(total(inPhase(tones, 'expiration'))).toBeGreaterThan(0.8 * total(tones));
    }
    const mono = breathSchedule('wheeze', RATE, 1).filter((e) => e.kind === 'tone');
    const poly = breathSchedule('wheeze', RATE, 1, { polyphonic: true }).filter((e) => e.kind === 'tone');
    expect(mono.length).toBe(1);
    expect(mono[0].phase).toBe('expiration');
    expect(mono[0].frequency).toBeGreaterThanOrEqual(400);
    expect(new Set(poly.map((t) => t.frequency)).size).toBeGreaterThanOrEqual(3);
    // expiration is prolonged
    expect(typicalIE('wheeze')).toBeGreaterThan(typicalIE('vesicular'));
  });

  it('rhonchi: continuous, low-pitched and rattling, lower than a wheeze', () => {
    const tones = of('rhonchi').filter((e) => e.kind === 'tone');
    expect(tones.length).toBe(2 * CYCLES);
    for (const t of tones) {
      expect(t.frequency).toBeLessThanOrEqual(200);
      expect(t.duration).toBeGreaterThan(0.25);
      expect(t.flutter).toBeGreaterThan(0);
    }
    expect(ACOUSTICS.rhonchi.frequency).toBeLessThan(ACOUSTICS.wheeze.frequency);
  });

  it('fine crackles: brief high-pitched pops clustered in late inspiration', () => {
    const tm = breathTiming(RATE);
    const clicks = of('fine-crackles').filter((e) => e.kind === 'click');
    expect(clicks.length).toBe(ACOUSTICS.fineCrackles.perBreath * CYCLES);
    for (const c of clicks) {
      expect(c.phase).toBe('inspiration');
      expect(positionInPhase(c, tm)).toBeGreaterThanOrEqual(0.5);
      expect(c.duration).toBeLessThan(0.01);
      expect(c.frequency).toBeGreaterThan(500);
    }
  });

  it('coarse crackles: longer, lower pops, early in inspiration and in expiration', () => {
    const tm = breathTiming(RATE);
    const fine = of('fine-crackles').filter((e) => e.kind === 'click');
    const coarse = of('coarse-crackles').filter((e) => e.kind === 'click');
    const insp = inPhase(coarse, 'inspiration');
    const exp = inPhase(coarse, 'expiration');
    expect(insp.length).toBeGreaterThan(0);
    expect(exp.length).toBeGreaterThan(0);
    for (const c of insp) expect(positionInPhase(c, tm)).toBeLessThan(0.5);
    for (const c of coarse) expect(c.duration).toBeGreaterThanOrEqual(0.01);
    expect(Math.max(...coarse.map((c) => c.frequency))).toBeLessThan(Math.min(...fine.map((c) => c.frequency)));
    expect(coarse.length).toBeLessThan(fine.length);
  });

  it('stridor: one loud harsh note, in inspiration only, louder than a wheeze', () => {
    const tones = of('stridor').filter((e) => e.kind === 'tone');
    expect(tones.length).toBe(CYCLES);
    for (const t of tones) {
      expect(t.phase).toBe('inspiration');
      expect(t.frequency).toBeGreaterThan(500);
      expect(t.wave).not.toBe('sine');
    }
    expect(loudest(tones)).toBeGreaterThan(loudest(of('wheeze').filter((e) => e.kind === 'tone')));
  });

  it('pleural rub: non-musical creaks in both phases', () => {
    const creaks = added(of('pleural-rub'));
    expect(creaks.every((e) => e.kind === 'noise')).toBe(true);
    const tm = breathTiming(RATE);
    for (let c = 0; c < CYCLES; c++) {
      const mine = creaks.filter((e) => Math.floor(e.t / tm.period + 1e-9) === c);
      expect(inPhase(mine, 'inspiration').length).toBeGreaterThanOrEqual(3);
      expect(inPhase(mine, 'expiration').length).toBeGreaterThanOrEqual(3);
    }
    for (const e of creaks) expect(e.duration).toBeGreaterThan(0.015);
  });

  it('diminished is quieter than normal; absent schedules nothing audible', () => {
    expect(loudest(of('diminished'))).toBeLessThan(loudest(of('vesicular')) / 2);
    expect(audible(of('diminished')).length).toBeGreaterThan(0);
    expect(audible(of('absent'))).toEqual([]);
    expect(audible(breathSchedule('absent', 20, 6, { intensity: 1.5, polyphonic: true }))).toEqual([]);
    // turning any sound right down silences it
    for (const id of LUNG_SOUND_IDS) expect(audible(of(id, { intensity: 0 }))).toEqual([]);
  });

  it('intensity scales the loudness', () => {
    for (const id of LUNG_SOUND_IDS) {
      if (id === 'absent') continue;
      expect(loudest(of(id, { intensity: 0.5 }))).toBeCloseTo(loudest(of(id)) / 2, 9);
    }
  });

  it('added sounds lie over a quieter breath sound', () => {
    const normal = loudest(of('vesicular'));
    for (const id of ['wheeze', 'rhonchi', 'fine-crackles', 'coarse-crackles', 'pleural-rub'] as LungSoundId[]) {
      const b = breath(of(id));
      expect(b.length).toBe(2 * CYCLES);
      expect(loudest(b)).toBeLessThan(normal);
      expect(added(of(id)).length).toBeGreaterThan(0);
    }
  });

  it('every sound has a written description, with links to pages that exist', () => {
    expect(LUNG_SOUNDS.map((s) => s.id)).toEqual(LUNG_SOUND_IDS.slice());
    for (const s of LUNG_SOUNDS) {
      for (const text of [s.pitch, s.timing, s.quality, s.cause, s.where, s.danger ?? 'none']) {
        expect(text.length).toBeGreaterThan(3);
        expect(markupErrors(text)).toEqual([]);
        for (const ref of refsIn(text)) expect(knownId(ref.targetId), `${s.id}: ${ref.targetId}`).toBe(true);
      }
    }
  });

  it('the diagram label describes a schedule without naming the sound', () => {
    for (const s of LUNG_SOUNDS) {
      const tm = breathTiming(RATE, typicalIE(s.id));
      const text = describeSchedule(breathSchedule(s.id, RATE, 2), tm);
      expect(text).toMatch(/nspiration/);
      for (const word of ['wheez', 'crackle', 'stridor', 'rub', 'rhonch', 'vesicular', 'bronchial']) expect(text.toLowerCase()).not.toContain(word);
    }
    expect(describeSchedule([], breathTiming(RATE))).toMatch(/Nothing is heard/);
    expect(describeSchedule(breathSchedule('fine-crackles', RATE, 1), breathTiming(RATE))).toMatch(/10 very brief high-pitched pops, late/);
  });
});

describe('auscultation sites', () => {
  it('six or seven on the front and on the back, inside the diagram, with unique ids and names', () => {
    for (const view of ['anterior', 'posterior'] as const) {
      const n = sitesOf(view).length;
      expect(n).toBeGreaterThanOrEqual(6);
      expect(n).toBeLessThanOrEqual(7);
    }
    expect(new Set(SITE_IDS).size).toBe(SITES.length);
    expect(new Set(SITES.map((s) => s.name)).size).toBe(SITES.length);
    for (const s of SITES) {
      expect(s.x).toBeGreaterThan(0.05);
      expect(s.x).toBeLessThan(0.95);
      expect(s.y).toBeGreaterThan(0.05);
      expect(s.y).toBeLessThan(0.95);
      if (s.side !== 'midline') expect(s.name).toContain(s.side);
      expect(s.name).toContain(s.view === 'anterior' ? (s.level === 0 ? 'front' : 'anterior') : 'posterior');
    }
  });

  it('seen from the front the patient’s right is on the viewer’s left; from behind it is on the viewer’s right', () => {
    for (const s of SITES) {
      if (s.side === 'midline') continue;
      const viewerLeft = s.x < 0.5;
      expect(viewerLeft).toBe(s.view === 'anterior' ? s.side === 'right' : s.side === 'left');
    }
  });

  it('every lung site has a partner at the same level on the other side, and sites do not overlap', () => {
    for (const s of SITES) {
      const p = partnerOf(s.id);
      if (s.side === 'midline') { expect(p).toBeNull(); continue; }
      expect(p).not.toBeNull();
      expect(p!.level).toBe(s.level);
      expect(p!.view).toBe(s.view);
      expect(p!.side).not.toBe(s.side);
      expect(p!.y).toBeCloseTo(s.y, 9);
      expect(p!.x).toBeCloseTo(1 - s.x, 9);
      expect(partnerOf(p!.id)!.id).toBe(s.id);
    }
    // on a 300-px-wide diagram (the narrowest phone), 44-px buttons must not touch: centres ≥ 48 px apart
    for (const a of SITES) for (const b of SITES) {
      if (a.id >= b.id || a.view !== b.view) continue;
      expect(Math.hypot((a.x - b.x) * 300, (a.y - b.y) * 360)).toBeGreaterThanOrEqual(48);
    }
  });

  it('the lobes are outlined by the standard surface markings: middle lobe only at the front right, lower lobes mainly at the back', () => {
    const lobesIn = (view: 'anterior' | 'posterior') => lobesOf(view).map((l) => l.lobe).sort();
    expect(lobesIn('anterior')).toEqual(['left-lower', 'left-upper', 'right-lower', 'right-middle', 'right-upper']);
    expect(lobesIn('posterior')).toEqual(['left-lower', 'left-upper', 'right-lower', 'right-upper']);
    // the diagram has one scale in both directions, so distances on it are true
    const [x0, y0] = chestPoint('anterior', 'right', 0, 0);
    const [x1, y1] = chestPoint('anterior', 'right', 10, 10);
    expect(x0 - x1).toBeCloseTo(y1 - y0, 9);
    expect(x0 - x1).toBeCloseTo(10 * CHEST_DIAGRAM.unitsPerCm, 9);
    const front = (side: 'right' | 'left', out: number, down: number) => { const [x, y] = chestPoint('anterior', side, out, down); return lobeAt('anterior', x, y); };
    const back = (side: 'right' | 'left', out: number, down: number) => { const [x, y] = chestPoint('posterior', side, out, down); return lobeAt('posterior', x, y); };
    // midclavicular line (9 cm out): upper lobe above the 4th costal cartilage (10 cm below the notch), then on the
    // right the middle lobe down to the 6th rib (17 cm), on the left still the upper lobe (lingula); no lung below that
    expect(front('right', 9, 6)).toBe('right-upper');
    expect(front('right', 9, 13)).toBe('right-middle');
    expect(front('left', 9, 6)).toBe('left-upper');
    expect(front('left', 9, 13)).toBe('left-upper');
    expect(front('right', 9, 18)).toBeNull();
    expect(front('left', 9, 18)).toBeNull();
    // the apex rises above the collar bone; the left lung leaves a notch for the heart beside the breastbone
    expect(front('right', 3.6, -2)).toBe('right-upper');
    expect(front('right', 2.5, 13)).toBe('right-middle');
    expect(front('left', 2.5, 13)).toBeNull();
    // the lower lobes reach the front only at the outer base, down to the 8th rib at the side (19 cm)
    expect(front('right', 12.5, 16)).toBe('right-lower');
    expect(front('left', 12.5, 16)).toBe('left-lower');
    expect(front('right', 12.5, 20)).toBeNull();
    // from the back: upper lobe only above the oblique fissure, which starts beside the 3rd thoracic spine (2 cm);
    // lower lobe from there to the 10th thoracic spine (18.5 cm)
    for (const side of ['right', 'left'] as const) {
      expect(back(side, 3, 0)).toBe(`${side}-upper`);
      expect(back(side, 3, 6)).toBe(`${side}-lower`);
      expect(back(side, 3, 17.5)).toBe(`${side}-lower`);
      expect(back(side, 3, 20)).toBeNull();
      // out at the side the fissure has come down to the 5th rib (10.5 cm): still upper lobe just above it
      expect(back(side, 11, 7.5)).toBe(`${side}-upper`);
      expect(back(side, 12, 12)).toBe(`${side}-lower`);
    }
    // the lower lobes show far more of themselves at the back than at the front, the upper lobes more at the front
    const area = (o: [number, number][]) => Math.abs(o.reduce((sum, p, i) => sum + p[0] * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * p[1], 0)) / 2;
    const areaOf = (view: 'anterior' | 'posterior', lobe: string) => area(LOBES.filter((l) => l.view === view && l.lobe === lobe)[0].outline);
    expect(areaOf('posterior', 'right-lower')).toBeGreaterThan(3 * areaOf('anterior', 'right-lower'));
    expect(areaOf('anterior', 'right-upper')).toBeGreaterThan(1.5 * areaOf('posterior', 'right-upper'));
    // every outline stays on the diagram and on its own side of the midline
    for (const l of LOBES) for (const [x, y] of l.outline) {
      expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(CHEST_DIAGRAM.width);
      expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(CHEST_DIAGRAM.height);
      const viewerLeft = l.view === 'anterior' ? l.lobe.startsWith('right') : l.lobe.startsWith('left');
      expect(x < CHEST_DIAGRAM.notchX).toBe(viewerLeft);
    }
  });

  it('each site lies over the lobe it names, at least 1.5 cm inside its outline', () => {
    const k = CHEST_DIAGRAM.unitsPerCm;
    for (const s of SITES) {
      const x = s.x * CHEST_DIAGRAM.width;
      const y = s.y * CHEST_DIAGRAM.height;
      if (s.side === 'midline') {
        // the trachea: in the midline, above the jugular notch and above both lungs
        expect(s.under).toBe('trachea');
        expect(x).toBeCloseTo(CHEST_DIAGRAM.notchX, 9);
        expect(y).toBeLessThan(CHEST_DIAGRAM.notchY);
        expect(lobeAt(s.view, x, y)).toBeNull();
        continue;
      }
      const lobe = lobeAt(s.view, x, y);
      expect(lobe, s.id).not.toBeNull();
      expect(s.under.startsWith(LOBE_NAMES[lobe!]), `${s.id}: ${s.under} vs ${lobe}`).toBe(true);
      expect(lobe!.startsWith(s.side), s.id).toBe(true);
      for (const [dx, dy] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) expect(lobeAt(s.view, x + dx * k, y + dy * k), `${s.id} moved ${dx}, ${dy} cm`).toBe(lobe);
    }
    const under = (id: string) => SITES.filter((s) => s.id === id)[0].under;
    // the right middle lobe can be heard at one site only, at the front; the same place on the left is the lingula
    expect(SITES.filter((s) => /middle lobe/.test(s.under)).map((s) => s.id)).toEqual(['a-rm']);
    expect(under('a-lm')).toMatch(/^left upper lobe.*lingula/);
    // at the back the middle and lower zones are both lower lobe; at the front only the lowest, outermost site is
    for (const id of ['p-lm', 'p-ll', 'a-ll']) expect(under(id)).toBe('left lower lobe');
    for (const id of ['p-rm', 'p-rl', 'a-rl']) expect(under(id)).toBe('right lower lobe');
    for (const id of ['a-ru', 'p-ru']) expect(under(id)).toBe('right upper lobe');
    for (const id of ['a-lu', 'p-lu']) expect(under(id)).toBe('left upper lobe');
  });

  it('listed top to bottom, side by side', () => {
    for (const view of ['anterior', 'posterior'] as const) {
      const levels = sitesOf(view).map((s) => s.level);
      expect(levels).toEqual(levels.slice().sort((a, b) => a - b));
    }
  });

  it('reviewing an examination rewards a systematic one', () => {
    const ideal = reviewExam(SITE_IDS);
    expect(ideal).toMatchObject({ visited: SITES.length, allVisited: true, pairsCompared: 6, pairsTotal: 6, topToBottom: true, systematic: true });
    // repeats do no harm
    expect(reviewExam(SITE_IDS.concat(['a-rl', 'a-ll'])).systematic).toBe(true);
    // bottom to top
    const up = reviewExam(SITE_IDS.slice().reverse());
    expect(up.allVisited).toBe(true);
    expect(up.topToBottom).toBe(false);
    expect(up.systematic).toBe(false);
    // all of one side, then all of the other: nothing compared level by level
    const sideBySide = reviewExam(['a-neck', 'a-ru', 'a-rm', 'a-rl', 'a-lu', 'a-lm', 'a-ll', 'p-lu', 'p-lm', 'p-ll', 'p-ru', 'p-rm', 'p-rl']);
    expect(sideBySide.allVisited).toBe(true);
    expect(sideBySide.pairsCompared).toBe(0);
    expect(sideBySide.systematic).toBe(false);
    // unfinished
    const part = reviewExam(['a-ru', 'a-lu', 'nonsense']);
    expect(part).toMatchObject({ visited: 2, allVisited: false, pairsCompared: 1, topToBottom: true, systematic: false });
    expect(reviewExam([])).toMatchObject({ visited: 0, pairsCompared: 0, systematic: false });
  });
});

describe('scenarios', () => {
  it('cover every site on both sides with sounds that exist', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(9);
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
    expect(new Set(SCENARIOS.map((s) => s.title)).size).toBe(SCENARIOS.length);
    for (const sc of SCENARIOS) {
      expect(Object.keys(sc.sites).sort()).toEqual(SITE_IDS.slice().sort());
      for (const id of SITE_IDS) {
        const finding = sc.sites[id];
        expect(finding.length).toBeGreaterThan(0);
        finding.forEach((layer, i) => {
          expect(LUNG_SOUND_IDS).toContain(layer.sound);
          expect(layer.intensity).toBeGreaterThan(0);
          expect(layer.intensity).toBeLessThanOrEqual(1.5);
          // the first layer is the breath sound; the rest are added sounds
          const group = LUNG_SOUNDS.filter((s) => s.id === layer.sound)[0].group;
          expect(group, `${sc.id} ${id} layer ${i}`).toBe(i === 0 ? 'breath' : 'added');
        });
        expect(findingText(finding).length).toBeGreaterThan(3);
        for (const e of siteSchedule(finding, sc.rate, 2, sc.ie)) {
          expect(e.gain).toBeGreaterThan(0);
          expect(e.gain).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('reference only known ids, in their links and in their text', () => {
    for (const sc of SCENARIOS) {
      expect(sc.links.length).toBeGreaterThan(0);
      for (const id of sc.links) expect(knownId(id), `${sc.id}: ${id}`).toBe(true);
      for (const text of sc.teaching.concat([sc.pattern, sc.danger ?? 'none'])) {
        expect(markupErrors(text)).toEqual([]);
        for (const ref of refsIn(text)) expect(knownId(ref.targetId), `${sc.id}: ${ref.targetId}`).toBe(true);
      }
      expect(sc.rate).toBeGreaterThanOrEqual(8);
      expect(sc.rate).toBeLessThanOrEqual(36);
    }
    const linked = (id: string) => SCENARIOS.filter((s) => s.links.indexOf(id) >= 0).length;
    for (const id of ['cond.pneumothorax', 'cond.pneumonia', 'cond.asthma', 'cond.pulmonary-edema', 'hfref', 'cond.pleural-effusion', 'cond.copd',
      'cond.upper-airway-obstruction', 'cond.interstitial-lung-disease']) expect(linked(id), id).toBeGreaterThan(0);
  });

  it('each is distinguishable from every other by at least one site', () => {
    for (const a of SCENARIOS) for (const b of SCENARIOS) {
      if (a.id >= b.id) continue;
      const differing = SITE_IDS.filter((id) => JSON.stringify(a.sites[id]) !== JSON.stringify(b.sites[id]));
      expect(differing.length, `${a.id} vs ${b.id}`).toBeGreaterThan(0);
      // …and not only by loudness: what is heard there reads differently too
      expect(SITE_IDS.some((id) => findingText(a.sites[id]) !== findingText(b.sites[id])), `${a.id} vs ${b.id} (in words)`).toBe(true);
    }
  });

  it('the patterns are the ones taught', () => {
    const sc = (id: string) => SCENARIOS.filter((s) => s.id === id)[0];
    const sounds = (id: string, site: string) => sc(id).sites[site].map((l) => l.sound);
    const lung = SITES.filter((s) => s.level > 0);
    // normal: vesicular over the lungs, bronchial only over the trachea
    for (const s of SITES) expect(sounds('normal', s.id)).toEqual([s.level === 0 ? 'bronchial' : 'vesicular']);
    // pneumothorax: the left is absent or diminished, the right normal
    for (const s of lung) {
      if (s.side === 'left') expect(['absent', 'diminished']).toContain(sounds('pneumothorax-left', s.id)[0]);
      else expect(sounds('pneumothorax-left', s.id)).toEqual(['vesicular']);
    }
    // pneumonia: bronchial breathing with coarse crackles at the right base, nothing on the left
    expect(sounds('pneumonia-right-lower', 'p-rl')).toEqual(['bronchial', 'coarse-crackles']);
    for (const s of lung) if (s.side === 'left') expect(sounds('pneumonia-right-lower', s.id)).toEqual(['vesicular']);
    // asthma: wheeze everywhere; the silent chest: quiet everywhere, no wheeze
    for (const s of lung) {
      expect(sounds('asthma', s.id)).toContain('wheeze');
      expect(sounds('asthma-silent-chest', s.id)).toEqual(['diminished']);
    }
    expect(sc('asthma-silent-chest').danger).toBeTruthy();
    expect(sc('asthma').danger).toMatch(/silent chest/);
    // pulmonary edema and interstitial lung disease: fine crackles at both bases; edema reaches higher
    for (const id of ['pulmonary-edema', 'interstitial-lung-disease']) {
      for (const site of ['a-rl', 'a-ll', 'p-rl', 'p-ll']) expect(sounds(id, site)).toContain('fine-crackles');
      for (const site of ['a-ru', 'a-lu', 'p-ru', 'p-lu']) expect(sounds(id, site)).toEqual(['vesicular']);
    }
    expect(sounds('pulmonary-edema', 'p-rm')).toContain('fine-crackles');
    expect(sounds('interstitial-lung-disease', 'p-rm')).toEqual(['vesicular']);
    // effusion: one base only
    expect(['absent', 'diminished']).toContain(sounds('pleural-effusion-right', 'p-rl')[0]);
    expect(sounds('pleural-effusion-right', 'p-ll')).toEqual(['vesicular']);
    expect(sounds('pleural-effusion-right', 'p-ru')).toEqual(['vesicular']);
    // COPD: quiet everywhere, with wheeze and rhonchi here and there
    for (const s of lung) expect(sounds('copd', s.id)[0]).toBe('diminished');
    const extras = lung.map((s) => sounds('copd', s.id)[1]).filter(Boolean);
    expect(extras).toContain('wheeze');
    expect(extras).toContain('rhonchi');
    expect(extras.length).toBeLessThan(lung.length);
    // upper-airway obstruction: stridor everywhere, loudest at the neck, fading down the chest
    const stridorAt = (site: string) => sc('upper-airway-obstruction').sites[site].filter((l) => l.sound === 'stridor')[0].intensity;
    for (const s of lung) expect(stridorAt('a-neck')).toBeGreaterThan(stridorAt(s.id));
    expect(stridorAt('a-ru')).toBeGreaterThan(stridorAt('a-rm'));
    expect(stridorAt('a-rm')).toBeGreaterThan(stridorAt('a-rl'));
    for (const s of SCENARIOS) if (s.id !== 'upper-airway-obstruction') for (const id of SITE_IDS) expect(sounds(s.id, id)).not.toContain('stridor');
  });

  it('a site’s schedule is its breath sound with only the added part of the other layers', () => {
    const finding = SCENARIOS.filter((s) => s.id === 'pneumonia-right-lower')[0].sites['p-rl'];
    const events = siteSchedule(finding, 20, 2);
    expect(breath(events).length).toBe(4);
    expect(breath(events).every((e) => e.band![1] === ACOUSTICS.bronchial.band[1])).toBe(true);
    expect(added(events).every((e) => e.kind === 'click')).toBe(true);
    expect(added(events).length).toBe(2 * (ACOUSTICS.coarseCrackles.perInspiration + ACOUSTICS.coarseCrackles.perExpiration));
    expect(siteSchedule(finding, 20, 2)).toEqual(events);
    // an absent site is silent
    expect(audible(siteSchedule([{ sound: 'absent', intensity: 1 }], 20, 2))).toEqual([]);
  });
});

describe('quiz', () => {
  it('ten items, each with four different options and exactly one correct answer', () => {
    for (const seed of [1, 2, 3, 42, 20261206, 987654321]) {
      const quiz = buildQuiz(seed);
      expect(quiz.length).toBe(QUIZ_LENGTH);
      expect(QUIZ_LENGTH).toBe(10);
      for (const item of quiz) {
        expect(item.options.length).toBe(4);
        expect(new Set(item.options).size).toBe(4);
        expect(item.options.filter((o) => o === item.sound).length).toBe(1);
        for (const o of item.options) expect(QUIZ_SOUNDS).toContain(o);
        expect(audible(breathSchedule(item.sound, item.rate, 2, { polyphonic: item.polyphonic })).length).toBeGreaterThan(0);
        if (item.polyphonic) expect(item.sound).toBe('wheeze');
      }
      // every quiz sound is asked at least once
      for (const s of QUIZ_SOUNDS) expect(quiz.some((q) => q.sound === s)).toBe(true);
    }
  });

  it('is repeatable for a seed and different between seeds', () => {
    expect(buildQuiz(7)).toEqual(buildQuiz(7));
    expect(buildQuiz(7)).not.toEqual(buildQuiz(8));
  });
});

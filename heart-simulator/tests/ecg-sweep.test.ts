import { describe, expect, it } from 'vitest';
import { ECGEngine } from '@/lib/ecg/engine';
import { eraseSpan, narrowPeak, sampleTimes, windowStart, xInWindow } from '@/lib/ecg/sweep';

// Desktop 12-lead at 25 mm/s: an awkward page length like the real layout produces
const pxPerMs = (3.6470588235294117 * 25) / 1000;
const page = 12705.806451612903;

describe('ECG sweep geometry', () => {
  it('starts every page of a full-width strip at the left edge and ends it at the right edge', () => {
    const w = page * pxPerMs;
    for (let k = 1; k <= 500; k++) {
      const ws = k * page;
      expect(xInWindow(ws, ws, page, pxPerMs)).toBe(0);
      expect(xInWindow(ws + page, ws, page, pxPerMs)).toBeCloseTo(w, 6);
    }
  });

  it('the old modulo mapping put some page starts at the right edge (the straight-line bug)', () => {
    const atRightEdge = Array.from({ length: 500 }, (_, i) => (i + 1) * page).filter((ws) => (((ws % page) + page) % page) > page / 2);
    expect(atRightEdge.length).toBeGreaterThan(0);
  });

  it('returns null outside the window', () => {
    const ws = 3 * page;
    expect(xInWindow(ws - 1.5, ws, page / 4, pxPerMs)).toBeNull();
    expect(xInWindow(ws + page / 4 + 1, ws, page / 4, pxPerMs)).toBeNull();
    expect(xInWindow(ws + page / 8, ws, page / 4, pxPerMs)).toBeCloseTo((page / 8) * pxPerMs, 9);
  });

  it('finds the window that contains a time, for strips with an offset', () => {
    const offset = page / 2;
    for (const t of [0, 1, 1234.5, page, 10 * page + 17, 99_999.9]) {
      const ws = windowStart(t, offset, page);
      expect(ws).toBeLessThanOrEqual(t + 1e-6);
      expect(t - ws).toBeLessThan(page + 1e-6);
      expect(Math.abs(((ws - offset) / page) - Math.round((ws - offset) / page))).toBeLessThan(1e-9);
    }
  });
});

describe('monitor sweep sampling', () => {
  it('draws a segment even when a frame is shorter than the sample step (120 Hz phone)', () => {
    expect(sampleTimes(1000, 1008.3, 23)).toEqual([1000, 1008.3]);
  });

  it('steps through long frames and always ends exactly at the frame end', () => {
    const ts = sampleTimes(0, 100, 23);
    expect(ts).toEqual([0, 23, 46, 69, 92, 100]);
  });

  it('joins consecutive frames into one continuous line', () => {
    let t = 5000;
    for (let f = 0; f < 50; f++) {
      const next = t + 8.3;
      const ts = sampleTimes(t, next, 23);
      expect(ts[0]).toBe(t);
      expect(ts[ts.length - 1]).toBe(next);
      t = next;
    }
  });
});

describe('a pacing spike is narrower than a step of the bedside monitor', () => {
  // The monitor shows 6 s across the screen and samples once a pixel: 7.2 ms a step at 834 px (the desktop tool),
  // 22.7 ms at 264 px (a 390 px phone). The spike before a paced beat lasts under 3 ms.
  const WINDOW = 6000;
  const FRAME = 1000 / 60;

  /** The tallest point the monitor's pen reaches in the 8 ms before each paced beat (mV above the baseline), by beat */
  function drawnSpikes(engine: ECGEngine, width: number, withTips: boolean): number[] {
    const f = (t: number) => engine.voltage('II', t);
    const step = WINDOW / width;
    const tallest = new Map<number, number>();
    const note = (t: number, v: number) => {
      const k = engine.lastVentIndex(t + 8);
      const beat = engine.vent[k];
      if (!beat?.spike || t <= beat.t - 8 || t >= beat.t) return;
      tallest.set(k, Math.max(tallest.get(k) ?? 0, v - f(beat.t - 12)));
    };
    for (let t0 = 10_000; t0 < 70_000; t0 += FRAME) {
      const ts = sampleTimes(t0, t0 + FRAME, step);
      for (let i = 0; i < ts.length; i++) {
        note(ts[i], f(ts[i]));
        const tip = withTips && i > 0 ? narrowPeak(f, ts[i - 1], ts[i]) : null;
        if (tip) note(tip.t, tip.v);
      }
    }
    return engine.vent.flatMap((v, k) => (v.spike && v.t > 10_010 && v.t < 69_990 ? [tallest.get(k) ?? 0] : []));
  }

  const paced = (id: string) => { const e = new ECGEngine(id, 70); e.ensure(80_000); return e; };
  /** the spike's own height in lead II: 1.5 ms before the paced QRS begins */
  const height = (e: ECGEngine) => { const v = e.vent.find((b) => b.spike && b.t > 10_000)!; return e.voltage('II', v.t - 1.5) - e.voltage('II', v.t - 12); };

  it('the samples alone miss the spike of most captured beats (what the monitor used to draw)', () => {
    const e = paced('tcp');
    const full = height(e);
    expect(full).toBeGreaterThan(1); // over 1 mV in lead II: a spike nobody should have to look for
    for (const [width, most] of [[834, 0.65], [264, 0.35]] as const) {
      const seen = drawnSpikes(e, width, false);
      expect(seen.length).toBeGreaterThan(60);
      expect(seen.filter((h) => h > full / 2).length / seen.length, `${width} px`).toBeLessThan(most);
    }
  });

  it('with the tip between two samples, every paced beat is drawn with its spike — wide screen and phone, each pacing mode', () => {
    for (const id of ['tcp', 'paced-vvi', 'paced']) {
      const e = paced(id);
      const full = height(e);
      for (const width of [834, 264]) {
        const seen = drawnSpikes(e, width, true);
        expect(seen.length).toBeGreaterThan(60);
        expect(Math.min(...seen), `${id} at ${width} px`).toBeGreaterThan(0.85 * full);
      }
    }
  });

  it('finds a spike that captures nothing too (2.2 mV, 2–3 ms: the pacer firing below its threshold)', () => {
    const spike = (t: number) => 2.2 * Math.exp(-Math.pow((t - 1003.3) / 1.4, 2));
    const tip = narrowPeak(spike, 1000, 1022.7)!;
    expect(Math.abs(tip.t - 1003.3)).toBeLessThanOrEqual(0.5);
    expect(tip.v).toBeGreaterThan(0.85 * 2.2);
  });

  it('adds nothing where the straight line is already a fair picture, or the samples are closer than a millisecond', () => {
    const slow = (t: number) => 0.3 * Math.sin(t / 400); // a T wave, the baseline
    expect(narrowPeak(slow, 1000, 1022.7)).toBeNull();
    expect(narrowPeak(() => 0, 0, 25)).toBeNull();
    expect(narrowPeak((t) => (t === 0.5 ? 5 : 0), 0, 0.9)).toBeNull();
    // the P wave and the PR segment of a sinus beat, at a phone's step: nothing narrow there, nothing added
    const sinus = new ECGEngine('normal-sinus', 72);
    sinus.ensure(20_000);
    const beat = sinus.vent.find((v) => v.t > 10_000)!;
    const f = (t: number) => sinus.voltage('II', t);
    for (let t = beat.t - 200; t < beat.t - 30; t += 22.7) expect(narrowPeak(f, t, t + 22.7)).toBeNull();
    // and a vertex it does add is a point of the signal itself, never beyond it (the R wave between two phone samples)
    for (let t = beat.t; t < beat.t + 100; t += 22.7) {
      const tip = narrowPeak(f, t, t + 22.7);
      if (tip) expect(tip.v).toBe(f(tip.t));
    }
  });
});

describe('the sweep erases ahead of the trace, never over it', () => {
  const PEN = 1.35; // line width in CSS px
  it('a continuing sweep leaves the newest trace whole at any screen density and pace', () => {
    for (const dpr of [1, 1.5, 2, 2.625, 3]) {
      for (const pxPerFrame of [0.2, 0.7, 1.3, 2.5, 6]) {
        let x = 37.3;
        for (let f = 0; f < 50; f++) {
          const next = x + pxPerFrame;
          const [d0, d1] = eraseSpan(x, next, 14, dpr, 4000, false);
          // the piece drawn last frame ends at x, its round end reaching PEN / 2 further
          expect(d0 / dpr).toBeGreaterThanOrEqual(x + PEN / 2);
          // and everything the new piece will cover past x + 1 was wiped this frame or earlier
          expect(d1 / dpr).toBeGreaterThanOrEqual(next + 14);
          x = next;
        }
      }
    }
  });

  it('a new sweep wipes from the left edge; the erase stays inside the strip', () => {
    expect(eraseSpan(0, 3, 14, 2.625, 800, true)[0]).toBe(0);
    expect(eraseSpan(290, 300, 14, 2, 600, false)[1]).toBe(600);
  });
});

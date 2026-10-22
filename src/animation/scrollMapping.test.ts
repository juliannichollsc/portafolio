import { activeSectionForTime, normalizeMarkers, scrollToTime, timeToScroll } from './scrollMapping';

describe('scroll → time mapping', () => {
  const markers = normalizeMarkers(
    [
      { scroll: 0, time: 0 },
      { scroll: 1000, time: 1 },
      { scroll: 1500, time: 1.5 },
      { scroll: 3000, time: 2 },
    ],
    3000,
  );

  it('interpolates linearly between markers', () => {
    expect(scrollToTime(markers, 500)).toBeCloseTo(0.5);
    expect(scrollToTime(markers, 1250)).toBeCloseTo(1.25);
    expect(scrollToTime(markers, 2250)).toBeCloseTo(1.75);
  });

  it('clamps outside the marker range', () => {
    expect(scrollToTime(markers, -200)).toBe(0);
    expect(scrollToTime(markers, 99999)).toBe(2);
  });

  it('is deterministic and invertible (same scroll → same state, forward or backward)', () => {
    const forward = [0, 400, 1200, 2600].map((s) => scrollToTime(markers, s));
    const backward = [2600, 1200, 400, 0].map((s) => scrollToTime(markers, s)).reverse();
    expect(forward).toEqual(backward);
    for (const t of [0, 0.3, 1.1, 1.9, 2]) expect(scrollToTime(markers, timeToScroll(markers, t))).toBeCloseTo(t);
  });

  it('repairs collapsed or out-of-order offsets so time never runs backwards', () => {
    const fixed = normalizeMarkers(
      [
        { scroll: 0, time: 0 },
        { scroll: 800, time: 1 },
        { scroll: 700, time: 1.2 }, // step measured above its section anchor
        { scroll: 5000, time: 2 }, // beyond max scroll
        { scroll: 5200, time: 2.5 },
      ],
      1000,
    );
    for (let i = 1; i < fixed.length; i++) {
      expect(fixed[i]!.scroll).toBeGreaterThan(fixed[i - 1]!.scroll);
      expect(fixed[i]!.time).toBeGreaterThan(fixed[i - 1]!.time);
    }
    expect(fixed[fixed.length - 1]).toEqual({ scroll: 1000, time: 2.5 });
    expect(scrollToTime(fixed, 1000)).toBe(2.5);
  });

  it('derives the active section from time', () => {
    expect(activeSectionForTime(0, 9)).toBe(0);
    expect(activeSectionForTime(0.79, 9)).toBe(0);
    expect(activeSectionForTime(0.81, 9)).toBe(1);
    expect(activeSectionForTime(8.5, 9)).toBe(8);
  });
});

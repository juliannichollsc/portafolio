export interface ScrollMarker {
  /** Scroll offset in px. */
  scroll: number;
  /** World-timeline time reached at that offset. */
  time: number;
}

/**
 * Sorts markers by time and makes their scroll offsets strictly increasing
 * within [0, maxScroll]. Markers that collapse onto the same offset keep the
 * latest time, so the map never runs backwards.
 */
export function normalizeMarkers(markers: ScrollMarker[], maxScroll: number): ScrollMarker[] {
  const sorted = [...markers].sort((a, b) => a.time - b.time);
  const out: ScrollMarker[] = [];
  for (const m of sorted) {
    let scroll = Math.min(Math.max(m.scroll, 0), maxScroll);
    const prev = out[out.length - 1];
    if (prev && scroll <= prev.scroll) {
      scroll = prev.scroll + 1;
      if (scroll > maxScroll) {
        // No room left: keep the later time at the final offset.
        prev.time = m.time;
        continue;
      }
    }
    out.push({ scroll, time: m.time });
  }
  return out;
}

/** Piecewise-linear scroll → time. Pure and deterministic. */
export function scrollToTime(markers: ScrollMarker[], scroll: number): number {
  if (markers.length === 0) return 0;
  const first = markers[0]!;
  if (scroll <= first.scroll) return first.time;
  for (let i = 1; i < markers.length; i++) {
    const b = markers[i]!;
    if (scroll <= b.scroll) {
      const a = markers[i - 1]!;
      const span = b.scroll - a.scroll;
      return span <= 0 ? b.time : a.time + ((scroll - a.scroll) / span) * (b.time - a.time);
    }
  }
  return markers[markers.length - 1]!.time;
}

/** Inverse map, used to jump to a world time (e.g. tests, programmatic navigation). */
export function timeToScroll(markers: ScrollMarker[], time: number): number {
  if (markers.length === 0) return 0;
  const first = markers[0]!;
  if (time <= first.time) return first.scroll;
  for (let i = 1; i < markers.length; i++) {
    const b = markers[i]!;
    if (time <= b.time) {
      const a = markers[i - 1]!;
      const span = b.time - a.time;
      return span <= 0 ? b.scroll : a.scroll + ((time - a.time) / span) * (b.scroll - a.scroll);
    }
  }
  return markers[markers.length - 1]!.scroll;
}

export function activeSectionForTime(time: number, sectionCount: number): number {
  return Math.min(sectionCount - 1, Math.max(0, Math.floor(time + 0.2)));
}

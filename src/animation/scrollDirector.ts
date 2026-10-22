import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { sections } from '../content/navigation';
import { activeSectionStore } from './activeSectionStore';
import {
  END_TIME,
  restingTime,
  SCRUB_SECONDS,
  SECTION_ANCHOR,
  SECTION_COUNT,
  STEP_ANCHOR,
  stepCounts,
  stepTime,
} from './animationConfig';
import { activeSectionForTime, normalizeMarkers, scrollToTime, timeToScroll, type ScrollMarker } from './scrollMapping';
import type { WorldState } from './worldState';
import { buildWorldTimeline } from './worldTimeline';

gsap.registerPlugin(ScrollTrigger);

export interface ScrollDirectorOptions {
  state: WorldState;
  reducedMotion: boolean;
  progressBar?: HTMLElement | null;
  /** Called when the active section changes (index into `sections`). */
  onSectionChange?: (index: number) => void;
}

export interface ScrollDirector {
  /** Current marker table (for debugging and tests). */
  markers(): ScrollMarker[];
  scrollForTime(time: number): number;
  /** The time the world is converging to for the current scroll position. */
  expectedTime(): number;
  destroy(): void;
}

const pageTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

/**
 * Connects document scroll to the world timeline.
 *  - Measures DOM markers (sections + [data-world-step] elements) on every ScrollTrigger refresh.
 *  - Maps scroll → time and moves the timeline playhead with a short catch-up tween.
 *  - In reduced-motion mode it jumps straight to each section's resting framing.
 */
export function createScrollDirector({ state, reducedMotion, progressBar, onSectionChange }: ScrollDirectorOptions): ScrollDirector {
  state.reduced = reducedMotion;
  const timeline = buildWorldTimeline(state, () => state.invalidate());
  // Render both ends once so every tween has recorded its values; the state is
  // then fully defined by the playhead even if `state` held a stale snapshot.
  timeline.progress(1, true).progress(0, true);
  let markers: ScrollMarker[] = [];
  let initialized = false;
  let lastActive = -1;

  const measure = () => {
    const vh = window.innerHeight;
    const max = ScrollTrigger.maxScroll(window);
    const raw: ScrollMarker[] = [];
    sections.forEach((meta, i) => {
      const el = document.getElementById(meta.id);
      if (!el) return;
      raw.push({ scroll: i === 0 ? 0 : pageTop(el) - vh * SECTION_ANCHOR, time: i });
      const steps = el.querySelectorAll('[data-world-step]');
      if (import.meta.env.DEV && steps.length !== stepCounts[meta.id]) {
        console.warn(`[world] section "${meta.id}" renders ${steps.length} steps, timeline expects ${stepCounts[meta.id]}`);
      }
      steps.forEach((step, k) => {
        raw.push({ scroll: pageTop(step) - vh * STEP_ANCHOR, time: stepTime(i, k, steps.length) });
      });
    });
    raw.push({ scroll: max, time: END_TIME });
    markers = normalizeMarkers(raw, max);
  };

  const seek = (time: number) => {
    gsap.killTweensOf(timeline);
    timeline.time(time, true);
    state.time = time;
    state.invalidate();
  };

  const targetFor = (scroll: number) => {
    const continuous = scrollToTime(markers, scroll);
    const active = activeSectionForTime(continuous, SECTION_COUNT);
    return { continuous, active, resting: restingTime(active, stepCounts[sections[active]!.id]) };
  };

  const update = (scroll: number) => {
    const max = ScrollTrigger.maxScroll(window) || 1;
    if (progressBar) progressBar.style.transform = `scaleX(${Math.min(1, scroll / max).toFixed(4)})`;

    const { continuous, active, resting } = targetFor(scroll);
    if (active !== lastActive) {
      lastActive = active;
      activeSectionStore.set(active);
      onSectionChange?.(active);
    }

    if (reducedMotion) {
      seek(resting);
      return;
    }
    if (!initialized) {
      // First paint after load / refresh / deep link: no fly-through, render the exact state.
      seek(continuous);
      initialized = true;
      return;
    }
    gsap.to(timeline, { time: continuous, duration: SCRUB_SECONDS, ease: 'power2.out', overwrite: true });
  };

  const trigger = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onRefresh: (self) => {
      measure();
      update(self.scroll());
    },
    onUpdate: (self) => update(self.scroll()),
  });

  measure();
  update(trigger.scroll());

  return {
    markers: () => markers,
    scrollForTime: (time) => timeToScroll(markers, time),
    expectedTime() {
      const target = targetFor(window.scrollY);
      return reducedMotion ? target.resting : target.continuous;
    },
    destroy() {
      trigger.kill();
      gsap.killTweensOf(timeline);
      timeline.kill();
    },
  };
}

import { cameraKeyframes, environmentKeyframes, STEP_SPAN, STEP_START } from './animationConfig';

/**
 * Mutable world state shared between the scroll director (writer, via the GSAP
 * timeline) and the 3D scene (reader, inside useFrame). Deliberately outside
 * React state: it changes every frame.
 */
export interface WorldState {
  /** Timeline time, see animationConfig.ts. */
  time: number;
  px: number;
  py: number;
  pz: number;
  tx: number;
  ty: number;
  tz: number;
  fogNear: number;
  fogFar: number;
  sun: number;
  grid: number;
  viewShift: number;
  /** Reduced-motion mode: no ambient movement, discrete framings. */
  reduced: boolean;
  /** Requests a frame when the canvas renders on demand. */
  invalidate: () => void;
}

export function initialWorldState(): WorldState {
  const cam = cameraKeyframes[0]!;
  const env = environmentKeyframes[0]!;
  return {
    time: 0,
    px: cam.pos[0],
    py: cam.pos[1],
    pz: cam.pos[2],
    tx: cam.target[0],
    ty: cam.target[1],
    tz: cam.target[2],
    fogNear: env.fogNear,
    fogFar: env.fogFar,
    sun: env.sun,
    grid: env.grid,
    viewShift: env.viewShift,
    reduced: false,
    invalidate: () => {},
  };
}

export const world: WorldState = initialWorldState();

/* ---------- Pure helpers used by every zone ---------- */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Continuous step position inside a section: k at step k, <0 before the first step. */
export function stepPosition(time: number, sectionIdx: number, steps: number): number {
  if (steps <= 1) return (time - sectionIdx - STEP_START) / STEP_SPAN;
  return ((time - sectionIdx - STEP_START) / STEP_SPAN) * (steps - 1);
}

/** 0 → 1 as the visitor reaches step k (fully revealed exactly at the step). */
export function stepReveal(time: number, sectionIdx: number, steps: number, k: number): number {
  return smoothstep(k - 0.75, k, stepPosition(time, sectionIdx, steps));
}

/**
 * Presence of a zone: ramps up while the camera travels in, holds, ramps down
 * as it leaves. Used for "power-on" intensity and to cull far zones.
 */
export function zonePresence(time: number, sectionIdx: number): number {
  return smoothstep(sectionIdx - 0.65, sectionIdx - 0.05, time) * (1 - smoothstep(sectionIdx + 0.95, sectionIdx + 1.4, time));
}

/** Zones are only rendered when the camera is near them. */
export function zoneVisible(time: number, sectionIdx: number): boolean {
  // Arrival starts at (i - 1) + STEP_START + STEP_SPAN; by i + 1.25 the zone is fully fogged out.
  return time > sectionIdx - 0.95 && time < sectionIdx + 1.25;
}

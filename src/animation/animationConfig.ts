import { aiWorkflow } from '../content/aiEngineering';
import { experience } from '../content/experience';
import { sections, domains } from '../content/navigation';
import { commissionTools, integrationNetwork, mobileEngineering } from '../content/projects';
import { technologies } from '../content/technologies';
import type { SectionId } from '../content/types';

/**
 * WORLD TIMELINE CONTRACT
 * -----------------------
 * The world is driven by a single number, `time`, in [0, END_TIME].
 *  - Section i is "arrived at" when time === i (its top crosses SECTION_ANCHOR of the viewport).
 *  - Step k of n inside section i happens at `stepTime(i, k, n)`, in (i, i + 1).
 *  - Between the last step of section i (i + STEP_START + STEP_SPAN) and i + 1
 *    the camera travels to the next zone.
 * Scroll position → time is a piecewise-linear map over DOM markers (see scrollMapping.ts),
 * so the 3D sequence stays aligned with the text no matter how tall the content renders.
 */

export const SECTION_COUNT = sections.length;
export const END_TIME = SECTION_COUNT - 1 + 0.5;

export const STEP_START = 0.1;
export const STEP_SPAN = 0.7;

/** Viewport fraction where a section's top edge marks its arrival. */
export const SECTION_ANCHOR = 0.55;
/** Viewport fraction where a step's top edge marks that step. */
export const STEP_ANCHOR = 0.62;

/** Seconds the timeline playhead takes to catch up with the scroll target. */
export const SCRUB_SECONDS = 0.85;

export const stepCounts: Record<SectionId, number> = {
  boot: 0,
  identity: domains.length,
  career: experience.length,
  saas: commissionTools.sequence.length,
  mobile: mobileEngineering.sequence.length,
  integrations: integrationNetwork.sequence.length,
  ai: aiWorkflow.length,
  archive: technologies.length,
  contact: 0,
};

export function stepTime(sectionIdx: number, k: number, n: number): number {
  if (n <= 1) return sectionIdx + STEP_START;
  return sectionIdx + STEP_START + (STEP_SPAN * k) / (n - 1);
}

/** Time used when reduced motion is on: the section's fully revealed framing. */
export function restingTime(sectionIdx: number, n: number): number {
  return n > 0 ? sectionIdx + STEP_START + STEP_SPAN : sectionIdx;
}

type Vec3 = readonly [number, number, number];

/* Zone anchors in world space. The visitor travels toward -Z. */
export const ZONES = {
  city: { center: [0, 0, -120] as Vec3 },
  career: { firstGateZ: -290, gateSpacing: 28 },
  saas: { center: [0, 22, -600] as Vec3 },
  mobile: { center: [0, 0, -760] as Vec3 },
  integrations: { center: [0, 20, -930] as Vec3 },
  ai: { center: [0, 7, -1100] as Vec3 },
  archive: { center: [0, 0, -1270] as Vec3, clusterSpacing: 28 },
  contact: { center: [0, 0, -1430] as Vec3 },
} as const;

export interface CameraKeyframe {
  t: number;
  pos: Vec3;
  target: Vec3;
  /** Ease used to arrive at this keyframe from the previous one. */
  ease?: string;
}

const orbit = (c: Vec3, radius: number, deg: number, y: number): Vec3 => {
  const a = (deg * Math.PI) / 180;
  return [c[0] + Math.sin(a) * radius, y, c[2] + Math.cos(a) * radius];
};

const careerCamZ = (k: number) => ZONES.career.firstGateZ + 42 - k * ZONES.career.gateSpacing;
const lastGate = experience.length - 1;
const archiveX = (k: number) => (k - (technologies.length - 1) / 2) * ZONES.archive.clusterSpacing;
const S = ZONES.saas.center;
const A = ZONES.ai.center;

const T = (i: number, k: number, n: number) => stepTime(i, k, n);
const n = stepCounts;

export const cameraKeyframes: CameraKeyframe[] = [
  // 00 — boot: outside the city, the avenue leads to the horizon.
  { t: 0, pos: [0, 7, 70], target: [0, 15, -120] },
  { t: 0.6, pos: [0, 11, 12], target: [0, 17, -110] },
  // 01 — identity: inside the district, slow lateral drift past the landmarks.
  { t: 1 + STEP_START, pos: [-11, 25, -26], target: [2, 21, -125] },
  { t: T(1, n.identity - 1, n.identity), pos: [10, 30, -68], target: [-2, 22, -140], ease: 'none' },
  // 02 — career: drop onto the highway; one gate per step.
  { t: T(2, 0, n.career), pos: [0, 8.5, careerCamZ(0)], target: [0, 7, careerCamZ(0) - 40] },
  { t: T(2, lastGate, n.career), pos: [0, 8.5, careerCamZ(lastGate)], target: [0, 7, careerCamZ(lastGate) - 40], ease: 'none' },
  // 03 — SaaS: rise and orbit the commission engine.
  { t: T(3, 0, n.saas), pos: orbit(S, 58, -38, 34), target: S },
  { t: T(3, 2, n.saas), pos: orbit(S, 52, -12, 38), target: [S[0], S[1] + 4, S[2]], ease: 'none' },
  { t: T(3, 4, n.saas), pos: orbit(S, 54, 14, 24), target: [S[0], S[1] - 4, S[2]], ease: 'none' },
  { t: T(3, 6, n.saas), pos: orbit(S, 72, 34, 40), target: S, ease: 'none' },
  // 04 — mobile: high over the map, descending toward the devices.
  { t: T(4, 0, n.mobile), pos: [0, 98, -698], target: [0, 0, -766] },
  { t: T(4, 3, n.mobile), pos: [-22, 58, -712], target: [0, 6, -766], ease: 'none' },
  { t: T(4, 6, n.mobile), pos: [20, 34, -722], target: [0, 12, -766], ease: 'none' },
  // 05 — integrations: lateral pan across the topology.
  { t: T(5, 0, n.integrations), pos: [-46, 28, -858], target: [0, 20, -930] },
  { t: T(5, 4, n.integrations), pos: [42, 32, -862], target: [0, 20, -932], ease: 'none' },
  // 06 — AI lab: from above the orchestrator down to the engineer's console.
  { t: T(6, 0, n.ai), pos: [0, 52, -1036], target: [A[0], A[1], A[2]] },
  { t: T(6, 3, n.ai), pos: [-30, 24, -1056], target: [A[0], A[1] + 2, A[2]], ease: 'none' },
  { t: T(6, 6, n.ai), pos: [0, 13, -1062], target: [A[0], A[1] + 3, A[2]], ease: 'none' },
  // 07 — archive: dolly sideways past one cluster per category.
  { t: T(7, 0, n.archive), pos: [archiveX(0), 17, -1220], target: [archiveX(0), 12, -1270] },
  { t: T(7, n.archive - 1, n.archive), pos: [archiveX(n.archive - 1), 17, -1220], target: [archiveX(n.archive - 1), 12, -1270], ease: 'none' },
  // 08 — contact: back to a calm horizon.
  { t: 8, pos: [0, 10, -1345], target: [0, 15, -1500] },
  { t: END_TIME - 0.05, pos: [0, 8, -1365], target: [0, 17, -1500], ease: 'sine.out' },
];

export interface EnvironmentState {
  fogNear: number;
  fogFar: number;
  /** Horizon sun / glow strength. */
  sun: number;
  /** Ground grid brightness. */
  grid: number;
  /** Horizontal projection shift (fraction of width); keeps the focal object clear of the text column. */
  viewShift: number;
}

export interface EnvironmentKeyframe extends EnvironmentState {
  t: number;
}

const env = (t: number, fogNear: number, fogFar: number, sun: number, grid: number, viewShift: number): EnvironmentKeyframe => ({
  t,
  fogNear,
  fogFar,
  sun,
  grid,
  viewShift,
});

/** Each section holds its environment from i to i + 0.8, then blends to the next. */
export const environmentKeyframes: EnvironmentKeyframe[] = [
  env(0, 60, 420, 1, 1, 0),
  env(0.8, 50, 380, 0.9, 1, 0),
  env(1.1, 30, 300, 0.55, 0.8, 0.17),
  env(1.8, 30, 300, 0.55, 0.8, 0.17),
  env(2.1, 20, 230, 0.35, 1, 0.18),
  env(2.8, 20, 230, 0.35, 1, 0.18),
  env(3.1, 30, 260, 0.12, 0.5, -0.18),
  env(3.8, 30, 260, 0.12, 0.5, -0.18),
  env(4.1, 40, 300, 0.1, 0.25, 0.18),
  env(4.8, 30, 260, 0.1, 0.3, 0.18),
  env(5.1, 30, 250, 0.1, 0.4, -0.18),
  env(5.8, 30, 250, 0.1, 0.4, -0.18),
  env(6.1, 20, 220, 0.05, 0.35, 0.18),
  env(6.8, 20, 220, 0.05, 0.35, 0.18),
  env(7.1, 20, 200, 0.1, 0.6, -0.18),
  env(7.8, 20, 200, 0.1, 0.6, -0.18),
  env(8, 60, 460, 1, 0.9, 0),
  env(END_TIME, 60, 460, 1, 0.9, 0),
];

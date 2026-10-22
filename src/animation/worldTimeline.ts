import { gsap } from 'gsap';
import { cameraKeyframes, END_TIME, environmentKeyframes, type EnvironmentState } from './animationConfig';
import type { WorldState } from './worldState';

type CameraProps = Pick<WorldState, 'px' | 'py' | 'pz' | 'tx' | 'ty' | 'tz'>;

const cameraProps = (k: (typeof cameraKeyframes)[number]): CameraProps => ({
  px: k.pos[0],
  py: k.pos[1],
  pz: k.pos[2],
  tx: k.target[0],
  ty: k.target[1],
  tz: k.target[2],
});

const envProps = ({ fogNear, fogFar, sun, grid, viewShift }: EnvironmentState): EnvironmentState => ({
  fogNear,
  fogFar,
  sun,
  grid,
  viewShift,
});

/**
 * Builds the paused master timeline. GSAP is the single owner of the camera
 * and environment properties of `state`; the timeline is only ever moved by
 * seeking its playhead, so any time always renders the same state, forward or
 * backward.
 */
export function buildWorldTimeline(state: WorldState, onUpdate?: () => void): gsap.core.Timeline {
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease: 'none' },
    onUpdate() {
      state.time = tl.time();
      onUpdate?.();
    },
  });

  for (let i = 1; i < cameraKeyframes.length; i++) {
    const from = cameraKeyframes[i - 1]!;
    const to = cameraKeyframes[i]!;
    tl.fromTo(
      state,
      cameraProps(from),
      { ...cameraProps(to), duration: to.t - from.t, ease: to.ease ?? 'sine.inOut', immediateRender: false },
      from.t,
    );
  }

  for (let i = 1; i < environmentKeyframes.length; i++) {
    const from = environmentKeyframes[i - 1]!;
    const to = environmentKeyframes[i]!;
    if (to.t <= from.t) continue;
    tl.fromTo(state, envProps(from), { ...envProps(to), duration: to.t - from.t, ease: 'sine.inOut', immediateRender: false }, from.t);
  }

  // Pad so the playhead can reach END_TIME.
  if (tl.duration() < END_TIME) tl.set({}, {}, END_TIME);
  return tl;
}

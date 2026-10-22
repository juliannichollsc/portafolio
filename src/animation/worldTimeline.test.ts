import { cameraKeyframes, END_TIME, environmentKeyframes } from './animationConfig';
import { initialWorldState, type WorldState } from './worldState';
import { buildWorldTimeline } from './worldTimeline';

const snapshot = ({ px, py, pz, tx, ty, tz, fogNear, fogFar, sun, grid, viewShift }: WorldState) => ({
  px,
  py,
  pz,
  tx,
  ty,
  tz,
  fogNear,
  fogFar,
  sun,
  grid,
  viewShift,
});

describe('world timeline', () => {
  it('reaches every camera keyframe exactly', () => {
    const state = initialWorldState();
    const tl = buildWorldTimeline(state);
    for (const k of cameraKeyframes) {
      tl.time(k.t);
      expect([state.px, state.py, state.pz]).toEqual(k.pos.map((v) => expect.closeTo(v, 4)));
      expect([state.tx, state.ty, state.tz]).toEqual(k.target.map((v) => expect.closeTo(v, 4)));
    }
    tl.kill();
  });

  it('restores identical state when scrolling backward (reversibility)', () => {
    const state = initialWorldState();
    const tl = buildWorldTimeline(state);
    const probes = [0.3, 1.45, 2.6, 3.33, 4.5, 5.2, 6.7, 7.4, 8.2];
    const forward = probes.map((t) => {
      tl.time(t);
      return snapshot(state);
    });
    // Jump around in arbitrary order, including large jumps, then revisit.
    for (const t of [END_TIME, 0, 6.1, 2.2, 7.9, 0.1]) tl.time(t);
    const revisited = [...probes].reverse().map((t) => {
      tl.time(t);
      return snapshot(state);
    });
    expect(revisited.reverse()).toEqual(forward);
    tl.time(0);
    expect(snapshot(state)).toEqual(snapshot(initialWorldState()));
    tl.kill();
  });

  it('keeps environment values at their keyframes', () => {
    const state = initialWorldState();
    const tl = buildWorldTimeline(state);
    for (const k of environmentKeyframes) {
      tl.time(k.t);
      expect(state.fogFar).toBeCloseTo(k.fogFar, 4);
      expect(state.viewShift).toBeCloseTo(k.viewShift, 4);
    }
    tl.kill();
  });

  it('spans the whole narrative', () => {
    const tl = buildWorldTimeline(initialWorldState());
    expect(tl.duration()).toBeGreaterThanOrEqual(END_TIME);
    tl.kill();
  });
});

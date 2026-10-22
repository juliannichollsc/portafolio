import { aiWorkflow } from '../content/aiEngineering';
import { experience } from '../content/experience';
import { sections } from '../content/navigation';
import { technologies } from '../content/technologies';
import { cameraKeyframes, END_TIME, environmentKeyframes, restingTime, SECTION_COUNT, stepCounts, stepTime } from './animationConfig';
import { stepReveal, zonePresence } from './worldState';

describe('animation config', () => {
  it('orders keyframes strictly in time inside [0, END_TIME]', () => {
    for (const list of [cameraKeyframes, environmentKeyframes]) {
      for (let i = 1; i < list.length; i++) expect(list[i]!.t).toBeGreaterThan(list[i - 1]!.t);
      expect(list[0]!.t).toBe(0);
      expect(list[list.length - 1]!.t).toBeLessThanOrEqual(END_TIME);
    }
  });

  it('places every step strictly inside its own section', () => {
    sections.forEach((s, i) => {
      const n = stepCounts[s.id];
      for (let k = 0; k < n; k++) {
        const t = stepTime(i, k, n);
        expect(t).toBeGreaterThan(i);
        expect(t).toBeLessThan(i + 1);
        if (k > 0) expect(t).toBeGreaterThan(stepTime(i, k - 1, n));
      }
    });
  });

  it('derives step counts from the content that renders them', () => {
    expect(SECTION_COUNT).toBe(9);
    expect(stepCounts.career).toBe(experience.length);
    expect(stepCounts.ai).toBe(aiWorkflow.length);
    expect(stepCounts.archive).toBe(technologies.length);
  });

  it('reveals every step at the reduced-motion resting time', () => {
    sections.forEach((s, i) => {
      const n = stepCounts[s.id];
      const rest = restingTime(i, n);
      for (let k = 0; k < n; k++) expect(stepReveal(rest, i, n, k)).toBe(1);
      expect(zonePresence(rest, i)).toBe(1);
    });
  });
});

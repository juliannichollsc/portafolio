import { expect, type Page } from '@playwright/test';

export interface WorldSnapshot {
  time: number;
  px: number;
  py: number;
  pz: number;
  tx: number;
  ty: number;
  tz: number;
  reduced: boolean;
}

export async function openWorld(page: Page, path = '/') {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const url = path.includes('#') ? path.replace('#', '?worldDebug#') : `${path}?worldDebug`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean((window as never as { __world?: unknown }).__world));
  return errors;
}

export const snapshot = (page: Page) =>
  page.evaluate(() => {
    const w = (window as never as { __world: { world: WorldSnapshot } }).__world.world;
    return { time: w.time, px: w.px, py: w.py, pz: w.pz, tx: w.tx, ty: w.ty, tz: w.tz, reduced: w.reduced };
  });

/**
 * Waits until the world has converged on the state the current scroll position maps to
 * (scroll events and the catch-up tween can lag on software-rendered WebGL).
 */
export async function settle(page: Page) {
  let lastY = Number.NaN;
  await expect
    .poll(
      async () => {
        const { y, converged } = await page.evaluate(() => {
          const { world, director } = (window as never as { __world: { world: { time: number }; director: { expectedTime(): number } } })
            .__world;
          return { y: window.scrollY, converged: Math.abs(world.time - director.expectedTime()) < 1e-3 };
        });
        // Smooth scrolling (anchor links, history traversal) must also have come to rest.
        const resting = y === lastY;
        lastY = y;
        return resting && converged;
      },
      { intervals: [300], timeout: 30_000 },
    )
    .toBe(true);
  return snapshot(page);
}

export async function scrollToWorldTime(page: Page, time: number) {
  const y = await page.evaluate(
    (t) => Math.round((window as never as { __world: { director: { scrollForTime(t: number): number } } }).__world.director.scrollForTime(t)),
    time,
  );
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  return settle(page);
}

export function expectSameCamera(a: WorldSnapshot, b: WorldSnapshot, digits = 2) {
  for (const k of ['time', 'px', 'py', 'pz', 'tx', 'ty', 'tz'] as const) expect(a[k], k).toBeCloseTo(b[k], digits);
}

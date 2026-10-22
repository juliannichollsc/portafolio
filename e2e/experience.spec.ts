import { expect, test } from '@playwright/test';
import { expectSameCamera, openWorld, scrollToWorldTime, settle, snapshot } from './helpers';

test.describe('immersive experience', () => {
  test('loads the world without errors', async ({ page }) => {
    const errors = await openWorld(page);
    await expect(page.locator('.world-canvas')).toHaveAttribute('data-ready', 'true');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Julian');
    expect(errors).toEqual([]);
  });

  test('scrolling backward restores the earlier world state', async ({ page }) => {
    await openWorld(page);
    const atSaas = await scrollToWorldTime(page, 3.45);
    const atAi = await scrollToWorldTime(page, 6.5);
    expect(atAi.pz).toBeLessThan(atSaas.pz);
    const back = await scrollToWorldTime(page, 3.45);
    expectSameCamera(back, atSaas);
    const top = await scrollToWorldTime(page, 0);
    expect(top.time).toBeCloseTo(0, 3);
    expect(top.pz).toBeCloseTo(70, 3);
  });

  test('deep links open the right scene directly', async ({ page }) => {
    await openWorld(page, '/#saas');
    const state = await settle(page);
    expect(state.time).toBeGreaterThanOrEqual(3);
    expect(state.time).toBeLessThan(4);
    expect(state.pz).toBeGreaterThan(-620);
    expect(state.pz).toBeLessThan(-520);
    // Query by href: on touch layouts the primary links sit inside the collapsed menu.
    await expect(page.locator('.site-nav__links a[href="#saas"]')).toHaveAttribute('aria-current', 'location');
  });

  test('refreshing keeps the visitor in the same scene', async ({ page }) => {
    await openWorld(page);
    const before = await scrollToWorldTime(page, 5.4);
    await expect(page).toHaveURL(/#integrations$/);
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => Boolean((window as never as { __world?: unknown }).__world));
    const after = await settle(page);
    expect(Math.floor(after.time)).toBe(Math.floor(before.time));
    expect(Math.abs(after.time - before.time)).toBeLessThan(0.25);
  });

  test('browser back and forward move between visited scenes', async ({ page, isMobile }) => {
    test.skip(isMobile, 'primary links live in the collapsed menu on touch layouts; covered by the menu test');
    await openWorld(page);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    const sectionNow = async () => Math.floor((await snapshot(page)).time);

    await nav.getByRole('link', { name: 'Experience' }).click();
    await expect.poll(sectionNow, { timeout: 30_000 }).toBe(2);
    await nav.getByRole('link', { name: 'AI Engineering' }).click();
    await expect(page).toHaveURL(/#ai$/);
    await expect.poll(sectionNow, { timeout: 30_000 }).toBe(6);

    await page.goBack();
    await expect(page).toHaveURL(/#career$/);
    await expect.poll(sectionNow, { timeout: 30_000 }).toBe(2);
    await settle(page);

    await page.goForward();
    await expect(page).toHaveURL(/#ai$/);
    await expect.poll(sectionNow, { timeout: 30_000 }).toBe(6);
  });

  test('no horizontal overflow anywhere in the journey', async ({ page }) => {
    await openWorld(page);
    for (const t of [0, 1.4, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.4]) {
      await scrollToWorldTime(page, t);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `overflow at t=${t}`).toBeLessThanOrEqual(0);
    }
  });

  test('recruiter brief opens, shows the essentials and closes with Escape', async ({ page }) => {
    await openWorld(page);
    await page.getByRole('button', { name: /recruiter brief/i }).first().click();
    const dialog = page.getByRole('dialog', { name: 'Julian Nicholls' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Senior Full Stack Developer');
    await expect(dialog.getByRole('link', { name: /download cv/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('the CV download serves the real PDF', async ({ page, request }) => {
    await openWorld(page);
    const href = await page.getByRole('link', { name: /download cv/i }).last().getAttribute('href');
    const res = await request.get(href!);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/pdf');
    expect((await res.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });

  test('keyboard: skip link is the first focus stop', async ({ page }) => {
    await openWorld(page);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });

  test('mobile menu toggles and navigates', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch layouts only');
    await openWorld(page);
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Contact' }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(async () => (await snapshot(page)).time, { timeout: 30_000 }).toBeGreaterThanOrEqual(8);
  });
});

test('@reduced reduced motion snaps to resting framings and keeps all content', async ({ page }) => {
  await openWorld(page, '/#saas');
  const state = await settle(page);
  expect(state.reduced).toBe(true);
  expect(state.time).toBeCloseTo(3.8, 5);
  await page.evaluate(() => window.scrollBy(0, 400));
  const after = await settle(page);
  expect(after.time).toBeCloseTo(3.8, 5); // no continuous travel inside a section
  await expect(page.locator('#saas [data-world-step]')).toHaveCount(7);
  const opacity = await page.locator('#saas .step-card').first().evaluate((el) => getComputedStyle(el).opacity);
  expect(opacity).toBe('1');
});

test('@nowebgl without WebGL the portfolio stays fully readable', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('.world-layer')).toHaveAttribute('data-scene', 'unsupported');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.locator('.scene-fallback')).toBeVisible();
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: /download cv/i }).last()).toBeVisible();
});

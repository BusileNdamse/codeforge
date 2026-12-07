import { fakeVoice } from './reach-support';
import { holdClock } from './playback-support';
import { openMap, brief, start, solve, button } from './region-support';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openWorkshop, hole, seek } from './workshop-support';

test('corridor reaches success with feedback at the goal tile', async ({
  page,
}) => {
  await openWorkshop(page);
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'success',
  );
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-bolt',
    '3,1,E',
  );
  await expect(
    page.getByRole('region', { name: 'Run feedback' }),
  ).toContainText('You did it! Bolt used 2 blocks.');
});
test('three line steps highlight the loop body, header and body again', async ({
  page,
}) => {
  await openWorkshop(page);
  for (const [index, line] of [
    [1, 2],
    [3, 1],
    [4, 2],
  ]) {
    await page.getByRole('button', { name: 'Step forward' }).click();
    await expect(page.locator('.world-view')).toHaveAttribute(
      'data-frame-index',
      String(index),
    );
    await expect(page.locator('[data-current=true]')).toHaveAttribute(
      'data-line',
      String(line),
    );
    await expect(page.getByRole('status')).toContainText('Line ' + line);
  }
});
test('seeking to zero restores the start pose', async ({ page }) => {
  await openWorkshop(page);
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'success',
  );
  await seek(page, 0);
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-bolt',
    '1,1,E',
  );
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-frame-index',
    '0',
  );
});
test('falling into a hole marks the failing span', async ({ page }) => {
  await openWorkshop(page);
  await hole(page);
  await expect(page.locator('.error-line')).toHaveAttribute('data-line', '1');
  await expect(page.locator('.error-line u')).toHaveText('move()');
  await expect(page.locator('.inline-note')).toHaveText(
    'Line 1: Bolt fell into a hole! Look at the tile ahead of that step.',
  );
});
test('syntax feedback appears under its line without starting playback', async ({
  page,
}) => {
  await openWorkshop(page);
  await page.getByRole('textbox').fill('pass\nif True\n    move()');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('[data-line="2"] .inline-note')).toContainText(
    'Add a :',
  );
  await expect(page.getByRole('slider')).toBeDisabled();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-frame-index',
    '0',
  );
});
test('reduced motion finishes and stops scheduling animation frames', async ({
  page,
}) => {
  await openWorkshop(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    const native = window.requestAnimationFrame.bind(window);
    let count = 0;
    window.requestAnimationFrame = (fn) => {
      document.documentElement.dataset.raf = String(++count);
      return native(fn);
    };
  });
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'success',
  );
  const count = await page.locator('html').getAttribute('data-raf');
  expect(Number(count)).toBeGreaterThan(0);
  await page.evaluate(() => new Promise<void>((r) => setTimeout(r, 180)));
  expect(await page.locator('html').getAttribute('data-raf')).toBe(count);
});
test('keyboard alone opens the Workshop, runs, pauses, steps and resets', async ({
  page,
}) => {
  await page.clock.install();
  await openMap(page, 'http://127.0.0.1:5179/');
  await page.goto('http://127.0.0.1:5179/');
  await expect(page.getByRole('heading', { name: 'CodeForge' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Sky map' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('button', { name: 'Switch player' }),
  ).toBeFocused();
  const settings = page.getByRole('button', { name: 'Settings', exact: true });
  for (
    let i = 0;
    i < 30 && !(await settings.evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press('Tab');
  await expect(settings).toBeFocused();
  await page.keyboard.press('Enter');
  const destination = page.getByRole('button', {
    name: 'Workshop (preview)',
    exact: true,
  });
  for (
    let i = 0;
    i < 40 &&
    !(await destination.evaluate((el) => el === document.activeElement));
    i++
  )
    await page.keyboard.press('Tab');
  await expect(destination).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Workshop', exact: true }),
  ).toBeFocused();
  await holdClock(page);
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeEnabled();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeDisabled();
  await page.keyboard.press('ArrowRight');
  const stepped = await page
    .locator('.world-view')
    .getAttribute('data-frame-index');
  expect(Number(stepped)).toBeGreaterThan(0);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.world-view')).not.toHaveAttribute(
    'data-frame-index',
    stepped!,
  );
  await page.keyboard.press('Home');
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-frame-index',
    '0',
  );
});
test('axe finds no violations idle or after a failure', async ({ page }) => {
  await openWorkshop(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await hole(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test('offline shell loads the player and advances to a second mission', async ({
  page,
  context,
}) => {
  await fakeVoice(page);
  await openMap(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((r) =>
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => r(),
          { once: true },
        ),
      );
  });
  await context.setOffline(true);
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
  await button(page, 'Next').click();
  await start(page);
  await solve(page, 1);
});

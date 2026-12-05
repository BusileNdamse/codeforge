import { auditHeldScene, advanceTo, holdClock } from './playback-support';
import { mapAction } from './region-support';
import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awakeningLab, discoveries, hasDiscovery } from '@codeforge/content';
import {
  openMap,
  button,
  brief,
  start,
  executeSolution,
  solve,
} from './region-support';
import { seedLab } from './save-support';
test.use({ viewport: { width: 390, height: 844 } });
const audit = async (page: Page) =>
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
test('the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room', async ({
  page,
}) => {
  await page.clock.install();
  await openMap(page);
  const rooms = page.locator('.floor-grid button');
  await expect(rooms).toHaveCount(13);
  await expect(page.getByText('Lab power: 0 / 13')).toBeVisible();
  await audit(page);
  await rooms.nth(0).focus();
  await page.keyboard.press('Tab');
  await expect(rooms.nth(1)).toBeFocused();
  await expect(rooms.nth(1)).toHaveAccessibleName(/Charging pad Locked/i);
  await page.keyboard.press('Enter');
  await expect(page.locator('.floor-grid')).toBeVisible();
  await holdClock(page);
  await rooms.first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.entering')).toBeVisible();
  await page.clock.resume();
  await start(page);
  await solve(page, 0);
  await holdClock(page);
  await button(page, 'Map').click();
  await advanceTo(page, page.locator('.just-lit'));
  await expect(page.locator('.just-lit')).toHaveAttribute(
    'data-state',
    'repaired',
  );
  await page.clock.resume();
  await expect(page.getByText('Lab power: 1 / 13')).toBeVisible();
  await mapAction(page, 'Bolt’s brain');
  await expect(page.getByText('Learning now · 1 / 13')).toBeVisible();
  await page.getByRole('button', { name: /Learning Learning Peaks/ }).click();
  await expect(page.getByText(/Phones that recognise faces/)).toBeVisible();
  await audit(page);
});
for (const [i, level] of awakeningLab.entries()) {
  const id = level.id;
  if (!hasDiscovery(id)) continue;
  test(
    id + ' unlocks its illustrated card once and keeps it in the bay',
    async ({ page }) => {
      test.setTimeout(80000);
      await page.clock.install();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await seedLab(page, [id]);
      await brief(page, i);
      await start(page);
      const extra = id === 'lab-03' || level.boss ? 'wave()\n' : '';
      await executeSolution(page, i, extra);
      const card = page.locator('[data-card="' + id + '"]');
      await expect(card).toBeVisible({ timeout: 16000 });
      await expect(card.getByRole('heading')).toHaveText(discoveries[id][1]);
      if (id === 'lab-03') await audit(page);
      if (level.boss)
        await expect(card).toContainText(
          'Your plan had ' +
            (1 + level.referenceSolution.trim().split('\n').length) +
            ' instructions.',
        );
      if (level.boss) await holdClock(page);
      await button(page, 'Collect card').click();
      if (id === 'lab-03') {
        await button(page, 'Show me!').click();
        const pairs = page.locator('.line-pair');
        await expect(pairs).toHaveCount(5);
        await expect(pairs.first().locator('code')).toHaveText('wave()');
        await pairs.nth(3).locator('code').click();
        await expect(pairs.nth(3).locator('button').first()).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await pairs.first().locator('button').first().click();
        await expect(pairs.first().locator('button').last()).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await audit(page);
        await button(page, 'Continue').click();
      }
      if (level.boss) {
        await advanceTo(page, page.locator('[data-ending="0"]'));
        await auditHeldScene(page, page.locator('[data-ending="0"]'));
        await button(page, 'Skip ending').click();
        await page.clock.resume();
      }
      await expect(
        page.getByRole('heading', { name: 'Mission complete!' }),
      ).toBeVisible();
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-outcome',
        'success',
      );
      await button(page, 'Map').click();
      await brief(page, i);
      await start(page);
      await executeSolution(page, i);
      await expect(
        page.getByRole('heading', { name: 'Mission complete!' }),
      ).toBeVisible({ timeout: 15000 });
      await expect(card).toHaveCount(0);
      await button(page, 'Map').click();
      await mapAction(page, 'Bolt’s bay');
      await button(page, 'Real robots').click();
      await button(page, discoveries[id][1]).click();
      await expect(card).toBeVisible();
      if (level.boss)
        await expect(card).toContainText('Your plan had 17 instructions.');
      await button(page, 'Back to gallery').click();
      await button(page, 'Back to bay').click();
      await mapAction(page, 'Bolt’s brain');
      if (level.boss)
        await expect(page.getByText('Learned', { exact: true })).toBeVisible();
      if (id === 'lab-03') {
        await openMap(page);
        await brief(page, 3);
        await start(page);
        await expect(button(page, 'Code')).toHaveAttribute(
          'aria-pressed',
          'true',
        );
        await button(page, 'Add move').click();
        await expect(page.locator('.python-line code')).toHaveText('move()');
        await button(page, 'Add turn right').click();
        await page.locator('.python-line').first().click();
        await expect(page.getByRole('treeitem').first()).toHaveAttribute(
          'aria-selected',
          'true',
        );
        await holdClock(page);
        await button(page, 'GO').click();
        await advanceTo(
          page,
          page.locator('.executing .python-line[aria-pressed=true]'),
        );
        await page.clock.resume();
        await button(page, 'Code').click();
        await expect(button(page, 'Code')).toHaveAttribute(
          'aria-pressed',
          'false',
        );
        await openMap(page);
        await brief(page, 3);
        await start(page);
        await expect(button(page, 'Code')).toHaveAttribute(
          'aria-pressed',
          'false',
        );
      }
    },
  );
}
test('the soundtrack waits for a gesture, changes theme, ducks and remembers its volume', async ({
  page,
}) => {
  const url = 'http://127.0.0.1:5179/';
  const status = () =>
    page.evaluate(async () => {
      const path = '/src/audio/audio.ts';
      return (
        (await import(
          /* @vite-ignore */ path
        )) as typeof import('../src/audio/audio')
      ).musicStatus();
    });
  await page.goto(url);
  expect((await status()).theme).toBeNull();
  await openMap(page, url);
  await expect.poll(async () => (await status()).theme).toBe('map');
  await mapAction(page, 'Settings');
  const slider = page.getByLabel('Music', { exact: true });
  await expect(slider).toHaveValue('0.5');
  await slider.focus();
  await slider.press('ArrowRight');
  await button(page, 'Back to map').click();
  await openMap(page, url);
  await mapAction(page, 'Settings');
  await expect(slider).toHaveValue('0.55');
  await button(page, 'Back to map').click();
  await brief(page, 0);
  await start(page);
  await expect.poll(async () => (await status()).theme).toBe('level');
  await Promise.all([
    page.waitForFunction(
      async () => {
        const path = '/src/audio/audio.ts';
        const { musicStatus } = (await import(
          /* @vite-ignore */ path
        )) as typeof import('../src/audio/audio');
        const { ducked, gain } = musicStatus();
        return ducked && gain < 0.5;
      },
      undefined,
      { polling: 'raf', timeout: 5000 },
    ),
    button(page, 'wave').click(),
  ]);
});

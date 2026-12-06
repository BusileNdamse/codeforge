import { clearPlan } from '../e2e/region-support';
import { playerTile } from '../e2e/region-support';
import { advanceTo, holdClock } from '../e2e/playback-support';
import { mapAction } from '../e2e/region-support';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { awakeningLab } from '@codeforge/content';
import { button, brief, start, solve } from '../e2e/region-support';
for (const [device, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1280, 800],
] as const) {
  test(device + ' profiles, companion and completed lab', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const dir = resolve('../../evidence/step-07');
    await mkdir(dir, { recursive: true });
    const shot = (name: string) =>
      page.screenshot({ path: resolve(dir, device + '-' + name + '.png') });
    await page.clock.install();
    await page.goto('./');
    await button(page, 'Play').click();
    await button(page, 'New player').click();
    await button(page, 'Bright Fox').click();
    await shot('new-player');
    await button(page, 'Create player').click();
    await button(page, 'Skip').click();
    await button(page, 'Map').click();
    await mapAction(page, 'Switch player');
    await button(page, 'New player').click();
    await button(page, 'Moon Otter').click();
    await page.getByRole('radio', { name: 'Purple' }).check();
    await button(page, 'Create player').click();
    await button(page, 'Skip').click();
    await button(page, 'Map').click();
    await mapAction(page, 'Switch player');
    await expect(playerTile(page, 'Bright Fox')).toBeVisible();
    await expect(playerTile(page, 'Moon Otter')).toBeVisible();
    await shot('profile-picker');
    await playerTile(page, 'Bright Fox').click();
    for (const [i, level] of awakeningLab.entries()) {
      await brief(page, i);
      await start(page);
      if (i === 3 || level.boss) {
        await button(page, 'Add move').click();
        await button(page, 'Add move').click();
        await holdClock(page);
        await button(page, 'GO').click();
        await advanceTo(
          page,
          page.locator('.world-view[data-frame-kind=action]'),
        );
        if (device === 'desktop')
          await page.evaluate(() => window.scrollTo(0, 0));
        await shot(level.boss ? 'player-lab-boss' : 'player-lab-04');
        await page.clock.resume();
        await clearPlan(page);
      }
      await solve(page, i);
      if (!i) await shot('results-rewards');
      if (level.boss) {
        await button(page, 'Next').click();
        await expect(
          page.getByRole('heading', { name: 'Power restored!' }),
        ).toBeVisible();
        await shot('power-restored');
        await button(page, 'See your module').click();
        await expect(
          page.getByRole('heading', { name: 'Gyro Spinner installed!' }),
        ).toBeVisible();
        await shot('gyro-ceremony');
      }
      await button(page, 'Map').click();
      if (i === 8) {
        await mapAction(page, 'Bolt’s bay');
        await button(page, 'Skills').click();
        await expect(page.getByRole('meter')).toHaveCount(5);
        await shot('bolt-bay');
        await button(page, 'Hats').click();
        await page
          .getByRole('button', { name: /Propeller.*crystals?/ })
          .click();
        await page.evaluate(() => window.scrollTo(0, 0));
        await shot('shop-preview');
        await button(page, 'Not now').click();
        await button(page, 'Map').click();
      }
    }
  });
}

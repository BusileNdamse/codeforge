import { clearPlan } from '../e2e/region-support';
import { advanceTo, holdClock } from '../e2e/playback-support';
import { discoveriesBeforeReward } from '../e2e/region-support';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { awakeningLab } from '@codeforge/content';
import {
  openMap,
  brief,
  start,
  solve,
  build,
  button,
} from '../e2e/region-support';
for (const [device, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1280, 800],
] as const) {
  test(device + ' Awakening Lab journey', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const dir = resolve('../../evidence/step-06');
    await mkdir(dir, { recursive: true });
    const shot = (scene: string) =>
      page.screenshot({ path: resolve(dir, device + '-' + scene + '.png') });
    await page.clock.install();
    await openMap(page);
    await shot('map-fresh');
    await brief(page, 0);
    for (const [i, level] of awakeningLab.entries()) {
      if (i === 3) await shot('intro-lab-04');
      if (i === 5) await shot('briefing-lab-06');
      if (level.boss) await shot('boss-briefing');
      await start(page);
      if (i === 3) {
        await button(page, 'Add turn right').click();
        await button(page, 'Add move').click();
        await button(page, 'GO').click();
        await expect(page.locator('.world-view')).toHaveAttribute(
          'data-outcome',
          'world_failure',
        );
        await button(page, 'Need a hint?').click();
        for (let n = 0; n < 3; n++) await button(page, 'Next hint').click();
        await page.locator('.ghosts').scrollIntoViewIfNeeded();
        await shot('hint-ghost');
        await clearPlan(page);
        await build(page, level.referenceSolution);
        await holdClock(page);
        await button(page, 'GO').click();
        await advanceTo(
          page,
          page.locator('.world-view[data-frame-index="3"]'),
        );
        if (device === 'desktop')
          await page.evaluate(() => window.scrollTo(0, 100));
        await shot('player-mid-run');
        await page.clock.resume();
        await discoveriesBeforeReward(page);
        await expect(
          page.getByRole('group', { name: '2 of 3 stars' }),
        ).toBeVisible({ timeout: 12000 });
        await shot('results-two-stars');
      } else await solve(page, i);
      if (i === 2) {
        await button(page, 'Map').click();
        await shot('map-part-complete');
        await brief(page, i + 1);
      } else if (level.boss) {
        await button(page, 'Next').click();
        await expect(
          page.getByRole('heading', { name: 'Power restored!' }),
        ).toBeVisible();
        await expect(
          page.getByRole('img', { name: 'Bolt waves hello' }),
        ).toBeVisible();
        await shot('power-restored');
        await button(page, 'See your module').click();
        await button(page, 'Map').click();
        await expect(page.getByText('13 of 13 missions solved')).toBeVisible();
      } else await button(page, 'Next').click();
    }
  });
}

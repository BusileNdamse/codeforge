import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { openMap, brief, start, solve, button } from './region-support';
test('all 13 lab worlds have touch-sized tiles at 390 by 844', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await openMap(page);
  await brief(page, 0);
  for (const [i, level] of awakeningLab.entries()) {
    await start(page);
    const view = page.locator('.world-view');
    await expect
      .poll(async () => Number(await view.getAttribute('data-tile')))
      .toBeGreaterThanOrEqual(36);
    const box = await view.locator('canvas').boundingBox();
    expect(box).toBeTruthy();
    const measured = Math.min(
      (box!.width * 0.94) / level.world.map[0]!.length,
      (box!.height * 0.92) / level.world.map.length,
    );
    expect(measured).toBeCloseTo(
      Number(await view.getAttribute('data-tile')),
      2,
    );
    console.log(
      level.id,
      Number(await view.getAttribute('data-tile')).toFixed(2) + ' CSS px',
    );
    await solve(page, i);
    if (!level.boss) await button(page, 'Next').click();
  }
});

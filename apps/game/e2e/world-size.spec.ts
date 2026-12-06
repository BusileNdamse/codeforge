import { fakeVoice } from './reach-support';
import { test, expect } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { openMap, brief, start, solve, button } from './region-support';
test('all 13 lab worlds have touch-sized tiles at 390 by 844', async ({
  page,
}) => {
  await fakeVoice(page);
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
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.locator('button[data-choice="simple"]').click();
    await page.getByRole('button', { name: 'Done', exact: true }).click();
    const box = await view.locator('canvas').boundingBox();
    expect(box).toBeTruthy();
    const open = level.world.map.flatMap((row, y) =>
      [...row].flatMap((tile, x) => (tile === '#' ? [] : [{ x, y }])),
    );
    const span = (values: number[], max: number) =>
      Math.min(max - 1, Math.max(...values) + 1) -
      Math.max(0, Math.min(...values) - 1) +
      1;
    const measured = Math.min(
      box!.width /
        span(
          open.map((p) => p.x),
          level.world.map[0]!.length,
        ),
      box!.height /
        span(
          open.map((p) => p.y),
          level.world.map.length,
        ),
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

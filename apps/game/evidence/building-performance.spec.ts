import { test, expect } from '@playwright/test';
import { seedLab } from '../e2e/save-support';
import { brief, start, solve, button } from '../e2e/region-support';
test('thirteen live machines and the music scheduler fit the mobile draw budget', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await solve(page, 12);
  await button(page, 'Map').click();
  await expect(page.locator('[data-state=repaired]')).toHaveCount(13);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.evaluate(() => performance.clearMeasures());
  await page.waitForTimeout(6500);
  const rows = await page.evaluate(() =>
    Object.fromEntries(
      ['building-draw', 'music-schedule'].map((k) => {
        const d = performance
          .getEntriesByName(k)
          .map((e) => e.duration)
          .sort((a, b) => a - b);
        return [
          k,
          {
            count: d.length,
            p95: d[Math.ceil(0.95 * d.length) - 1]!,
            max: d[d.length - 1]!,
            long: d.filter((ms) => ms > 50).length,
          },
        ];
      }),
    ),
  );
  console.log('MAP_PERF ' + JSON.stringify(rows));
  expect(rows['building-draw']!.count).toBeGreaterThan(25);
  expect(rows['building-draw']!.p95).toBeLessThanOrEqual(4);
  expect(rows['music-schedule']!.count).toBeGreaterThan(45);
  expect(rows['music-schedule']!.long).toBe(0);
});

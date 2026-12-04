import { test, expect } from '@playwright/test';
import { seedLab } from '../e2e/save-support';
import {
  brief,
  start,
  executeSolution,
  discoveriesBeforeReward,
} from '../e2e/region-support';
test('boss room and generator repair stay inside the draw budget at 6× CPU', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.evaluate(() => performance.clearMeasures());
  await executeSolution(page, 12);
  await discoveriesBeforeReward(page);
  await expect(page.getByRole('dialog')).toBeVisible({ timeout: 20000 });
  const samples = await page.evaluate(() =>
    Object.fromEntries(
      ['world-draw', 'boss-repair-draw'].map((k) => {
        const times = performance
          .getEntriesByName(k)
          .map((e) => e.duration)
          .sort((a, b) => a - b);
        return [
          k,
          {
            draws: times.length,
            p50: times[Math.ceil(times.length * 0.5) - 1]!,
            p95: times[Math.ceil(times.length * 0.95) - 1]!,
            max: times[times.length - 1]!,
          },
        ];
      }),
    ),
  );
  console.log('BOSS_METRICS ' + JSON.stringify(samples));
  for (const row of Object.values(samples)) {
    expect(row.draws).toBeGreaterThan(30);
    expect(row.p95).toBeLessThanOrEqual(4);
  }
});

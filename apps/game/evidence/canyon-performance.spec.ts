import { test, expect } from '@playwright/test';
import {
  seedCanyon,
  island,
  canyonStop,
  buildLoop,
} from '../e2e/canyon-support';
import { button } from '../e2e/region-support';
import { loopCanyon } from '@codeforge/content/loop-canyon';
test('the running railway and the largest canyon world meet the four millisecond draw budget', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedCanyon(page, 13);
  await island(page);
  await button(page, 'Skip journey').click();
  await expect(page.locator('[data-train]')).toBeVisible();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const paints: number[] = [];
  cdp.on('Tracing.dataCollected', (event) => {
    for (const e of event.value)
      if (e.name === 'Paint' && e.ph === 'X' && typeof e.dur === 'number')
        paints.push(e.dur / 1000);
  });
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline',
    transferMode: 'ReportEvents',
  });
  await page.waitForTimeout(6500);
  const stopped = new Promise<void>((yes) =>
    cdp.once('Tracing.tracingComplete', () => yes()),
  );
  await cdp.send('Tracing.end');
  await stopped;
  await canyonStop(page, 12);
  await buildLoop(page, loopCanyon[12]!.referenceSolution);
  await page.evaluate(() => performance.clearMeasures());
  await button(page, 'GO').click();
  await expect(
    page.getByRole('heading', { name: 'Mission complete!' }),
  ).toBeVisible({ timeout: 40000 });
  const draws = await page.evaluate(() =>
    performance.getEntriesByName('world-draw').map((e) => e.duration),
  );
  for (const [surface, samples] of [
    ['railway paint', paints],
    ['boss draw', draws],
  ] as const) {
    samples.sort((a, b) => a - b);
    const p95 = samples[Math.ceil(samples.length * 0.95) - 1];
    console.log('CANYON_PERF', surface, samples.length, p95);
    expect(samples.length).toBeGreaterThan(30);
    expect(p95).toBeLessThanOrEqual(4);
  }
});

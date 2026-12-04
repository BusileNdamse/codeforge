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
  const displayDraws: number[] = [];
  const events: {
    name: string;
    at: number;
    duration: number;
    thread: string;
  }[] = [];
  cdp.on('Tracing.dataCollected', ({ value }) => {
    for (const e of value) {
      if (
        e.name === 'Display::DrawAndSwap' &&
        e.ph === 'X' &&
        typeof e.dur === 'number'
      )
        displayDraws.push(e.dur / 1000);
      if (
        (e.name === 'PrePaint' || e.name === 'Paint') &&
        e.ph === 'X' &&
        typeof e.ts === 'number' &&
        typeof e.dur === 'number'
      ) {
        events.push({
          name: String(e.name),
          at: e.ts,
          duration: e.dur,
          thread: String(e.pid) + '/' + String(e.tid),
        });
      }
    }
  });
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,viz',
    transferMode: 'ReportEvents',
  });
  // Composited motion can run many display frames between main-thread repaints.
  await page.waitForTimeout(36000);
  const stopped = new Promise<void>((yes) =>
    cdp.once('Tracing.tracingComplete', () => yes()),
  );
  await cdp.send('Tracing.end');
  await stopped;
  console.log(
    'RAILWAY_SAMPLES',
    displayDraws.length,
    events.filter((e) => e.name === 'PrePaint').length,
    events.filter((e) => e.name === 'Paint').length,
  );
  // Combine all layer paint intervals in a renderer frame, counting nested paints once.
  const byThread = new Map<string, { end: number; micros: number }>();
  const paints: number[] = [];
  for (const e of events.sort((a, b) => a.at - b.at)) {
    const frame = byThread.get(e.thread);
    if (e.name === 'PrePaint') {
      if (frame?.micros) paints.push(frame.micros / 1000);
      byThread.set(e.thread, { end: 0, micros: 0 });
    } else if (frame) {
      const end = e.at + e.duration;
      frame.micros += Math.max(0, end - Math.max(e.at, frame.end));
      frame.end = Math.max(frame.end, end);
    }
  }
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
    ['railway compositor draw', displayDraws],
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

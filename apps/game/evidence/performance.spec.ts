import { test, expect } from '@playwright/test';
import { stdout } from 'node:process';
import { openWorkshop } from '../e2e/workshop-support';
test('draws a growing trail across 128 tiles at 4× speed and 6× CPU throttle', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkshop(page);
  await page
    .getByLabel('Practice world')
    .selectOption({ label: 'Endurance course' });
  await page.getByLabel('Playback speed').selectOption('4');
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.getByRole('button', { name: 'Step forward' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  const result = await page.evaluate(async () => {
    const view = document.querySelector<HTMLElement>('.world-view')!;
    const tasks: PerformanceEntry[] = [];
    const observer = new PerformanceObserver((list) =>
      tasks.push(...list.getEntries()),
    );
    observer.observe({ type: 'longtask' });
    performance.clearMeasures('world-draw');
    performance.clearMeasures('particle-draw');
    const intervals: number[] = [],
      tiles = new Set<string>();
    const play = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.trim().endsWith('Play'),
    )!;
    play.click();
    await new Promise<void>((resolve) => {
      let previous = 0;
      function sample(now: number) {
        if (previous) intervals.push(now - previous);
        previous = now;
        tiles.add(view.dataset.bolt!.split(',').slice(0, 2).join(','));
        if (view.dataset.outcome === 'pending') requestAnimationFrame(sample);
        else resolve();
      }
      requestAnimationFrame(sample);
    });
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    tasks.push(...observer.takeRecords());
    observer.disconnect();
    const draws = performance.getEntriesByName('world-draw');
    const times = draws.map((d) => d.duration).sort((a, b) => a - b);
    const particles = performance
      .getEntriesByName('particle-draw')
      .map((e) => e.duration)
      .sort((a, b) => a - b);
    const first = draws[0]!.startTime,
      last = draws.at(-1)!;
    return {
      draws: times.length,
      particleFrames: particles.length,
      particleP95: particles[Math.ceil(particles.length * 0.95) - 1],
      visited: tiles.size,
      p50: times[Math.ceil(times.length * 0.5) - 1],
      p95: times[Math.ceil(times.length * 0.95) - 1],
      max: times.at(-1),
      longTasks: tasks
        .filter(
          (t) =>
            t.startTime + t.duration > first &&
            t.startTime < last.startTime + last.duration &&
            t.duration > 50,
        )
        .map((t) => t.duration),
      intervalMean: intervals.reduce((a, b) => a + b, 0) / intervals.length,
      intervalMax: Math.max(...intervals),
    };
  });
  stdout.write(JSON.stringify(result) + '\n');
  await expect(page.locator('.board-foot')).toContainText('205 actions');
  expect(result.visited).toBeGreaterThanOrEqual(120);
  expect(result.particleFrames).toBeGreaterThan(100);
  expect(result.particleP95).toBeLessThanOrEqual(4);
  expect(result.p95).toBeLessThanOrEqual(4);
  expect(result.longTasks).toEqual([]);
});

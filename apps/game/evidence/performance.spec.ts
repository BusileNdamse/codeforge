import { test, expect } from '@playwright/test';
import { stdout } from 'node:process';
import { openWorkshop } from '../e2e/workshop-support';
test('200 actions at 4× with 4× CPU throttling', async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openWorkshop(page);
  await page
    .getByRole('textbox')
    .fill('for i in range(198):\n    turn_left()\nturn_left()\nturn_left()');
  await page.getByLabel('Playback speed').selectOption('4');
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const result = await page.evaluate(async () => {
    const button = Array.from(document.querySelectorAll('button')).find((b) =>
      b.textContent?.trim().endsWith('Run'),
    )!;
    const board = document.querySelector<HTMLElement>('.world-view')!;
    button.click();
    return await new Promise<{ samples: number; mean: number; worst: number }>(
      (resolve) => {
        let previous: number | undefined,
          n = 0,
          total = 0,
          worst = 0;
        function measure(now: number) {
          if (previous !== undefined) {
            const delta = now - previous;
            n++;
            total += delta;
            worst = Math.max(delta, worst);
          }
          previous = now;
          if (board.dataset.outcome === 'incomplete') {
            resolve({ samples: n, mean: total / n, worst });
            return;
          }
          requestAnimationFrame(measure);
        }
        requestAnimationFrame(measure);
      },
    );
  });
  await expect(page.locator('.board-foot')).toContainText('200 actions');
  stdout.write(JSON.stringify(result) + '\n');
  expect(result.mean).toBeLessThanOrEqual(33);
});

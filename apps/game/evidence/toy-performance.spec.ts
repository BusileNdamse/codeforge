import { enterMission } from '../e2e/enter-mission';
import { test, expect } from '@playwright/test';
import type { LevelDefinition } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { sensorGrove } from '@codeforge/content/sensor-grove';
import { button } from '../e2e/region-support';

test.use({ deviceScaleFactor: 2 });
function largest(levels: readonly LevelDefinition[]) {
  // On a tie use the longer reference run, so the benchmark exercises more frames.
  const area = (l: LevelDefinition) =>
    Math.max(
      ...(l.variants ?? [l.world]).map((w) => w.map.length * w.map[0]!.length),
    );
  return [...levels].sort(
    (a, b) =>
      area(b) - area(a) ||
      b.referenceSolution.length - a.referenceSolution.length,
  )[0]!.id;
}
for (const id of ['lab-boss', largest(loopCanyon), largest(sensorGrove)]) {
  test(
    id + ' plays at 30 fps or better under 4x CPU throttle',
    async ({ page, context }) => {
      await page.goto('/e2e/fixtures/mission.html?id=' + id + '&solution=1');
      await enterMission(page);
      const devtools = await context.newCDPSession(page);
      await devtools.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      // Start in the building view, including the GO morph and every authored world.
      await button(page, 'Add move').click();
      await button(page, 'Undo').click();
      await expect(page.locator('.toy-surface')).toHaveAttribute(
        'data-blend',
        '0',
      );
      const result = await page.evaluate(async () => {
        const board = document.querySelector<HTMLElement>('.toy-surface')!;
        const go =
          document.querySelector<HTMLButtonElement>(
            '.transport-row .primary',
          ) ??
          Array.from(
            document.querySelectorAll<HTMLButtonElement>(
              '.transport-row button',
            ),
          ).find((b) => b.textContent?.trim() === 'GO');
        if (!go) throw Error('Missing GO');
        return new Promise<{
          frames: number;
          worstAt: number;
          action: string;
          fps: number;
          lowestSecond: number;
          longestGap: number;
          p95: number;
          outcome: string;
        }>((resolve, reject) => {
          const times: number[] = [];
          let start = 0,
            worst = 0,
            worstAt = 0,
            action = '';
          function sample(now: number) {
            const gap = times.length ? now - times[times.length - 1]! : 0;
            if (gap > worst) {
              worst = gap;
              worstAt = now - start;
              action =
                board.dataset.action ?? board.dataset.frameKind ?? 'opening';
            }
            times.push(now);
            if (!start) {
              start = now;
              go!.click();
            }
            if (now - start > 90000) {
              reject(Error('Playback did not finish'));
              return;
            }
            if (board.dataset.outcome === 'pending') {
              requestAnimationFrame(sample);
              return;
            }
            const gaps = times.slice(1).map((t, i) => t - times[i]!);
            let lowestSecond = Infinity,
              first = 0;
            for (let end = 0; end < times.length; end++) {
              while (times[end]! - times[first]! > 1000) first++;
              if (times[end]! - start >= 1000)
                lowestSecond = Math.min(lowestSecond, end - first + 1);
            }
            gaps.sort((a, b) => a - b);
            resolve({
              frames: gaps.length,
              worstAt,
              action,
              fps: (gaps.length * 1000) / (now - start),
              lowestSecond,
              longestGap: gaps[gaps.length - 1]!,
              p95: gaps[Math.floor(gaps.length * 0.95)]!,
              outcome: board.dataset.outcome ?? '',
            });
          }
          requestAnimationFrame(sample);
        });
      });
      console.log('TOY_FPS', id, JSON.stringify(result));
      expect(result.outcome).toBe('success');
      expect(result.frames).toBeGreaterThan(60);
      expect(result.lowestSecond).toBeGreaterThanOrEqual(30);
      expect(result.longestGap).toBeLessThanOrEqual(1000 / 30 + 0.2);
    },
  );
}

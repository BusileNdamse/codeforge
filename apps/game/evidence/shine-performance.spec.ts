import { test, expect, type Page } from '@playwright/test';
import { seedLab } from '../e2e/save-support';
import { brief, button, executeSolution } from '../e2e/region-support';
import { enterMission } from '../e2e/enter-mission';
const introductions = {
  wave: 'lab-01',
  travel: 'lab-02',
  battery: 'lab-07',
  holes: 'lab-10',
  crate: 'lab-11',
  repeat: 'can-01',
  branch: 'grove-02',
  until: 'grove-08',
};
for (const [id, mission] of Object.entries(introductions)) {
  test(
    id + ' practice animation under 4x CPU throttle',
    async ({ page, context }) => {
      await page.goto('/e2e/fixtures/mission.html?id=' + mission);
      await page.locator('.watch-demo').waitFor();
      const session = await context.newCDPSession(page);
      await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const timing = await page.evaluate(
        () =>
          new Promise<{ fps: number; worst: number; lowestSecond: number }>(
            (resolve, reject) => {
              const times: number[] = [];
              let seen = false;
              function measure(now: number) {
                times.push(now);
                if (times.length === 1)
                  document
                    .querySelector<HTMLButtonElement>('.watch-demo')!
                    .click();
                if (document.querySelector('.show-me canvas')) seen = true;
                else if (seen) {
                  let worst = 0,
                    lowestSecond = Infinity,
                    first = 0;
                  for (let i = 1; i < times.length; i++) {
                    worst = Math.max(worst, times[i]! - times[i - 1]!);
                    while (times[i]! - times[first]! > 1000) first++;
                    if (times[i]! - times[0]! >= 1000)
                      lowestSecond = Math.min(lowestSecond, i - first + 1);
                  }
                  resolve({
                    fps: ((times.length - 1) * 1000) / (now - times[0]!),
                    worst,
                    lowestSecond,
                  });
                  return;
                }
                if (now - times[0]! > 13000) {
                  reject(Error('Demo did not finish'));
                  return;
                }
                requestAnimationFrame(measure);
              }
              requestAnimationFrame(measure);
            },
          ),
      );
      console.log('DEMO_FPS', id, JSON.stringify(timing));
      expect(timing.lowestSecond).toBeGreaterThanOrEqual(30);
      expect(timing.worst).toBeLessThanOrEqual(1000 / 30 + 0.2);
    },
  );
}

// Sample the actual visible effect. Include the frame that mounted it.
function sampleEffect(
  page: Page,
  selector: string,
  duration: number,
  advanceStory = false,
) {
  return page.evaluate(
    ({ selector, duration, advanceStory }) =>
      new Promise<{ fps: number; worst: number; worstAt: number }>(
        (resolve, reject) => {
          const deadline = performance.now() + 45000;
          let first = 0,
            last = 0,
            worst = 0,
            worstAt = 0,
            frames = 0;
          function tick(now: number) {
            if (now > deadline) {
              reject(Error('Effect never appeared: ' + selector));
              return;
            }
            if (first || document.querySelector(selector)) {
              if (!first) first = last || now;
              if (last) {
                if (now - last > worst) {
                  worst = now - last;
                  worstAt = now - first;
                }
                frames++;
              }
              if (now - first >= duration) {
                resolve({
                  fps: (frames * 1000) / (now - first),
                  worst,
                  worstAt,
                });
                return;
              }
            }
            // Advance the intervening story in-page. During the measurement
            // the browser only samples frame times alongside the actual game.
            if (!first && advanceStory)
              document
                .querySelector<HTMLButtonElement>(
                  '[data-card] button.go, [data-reveal="offer"] button:last-child, button.skip-ending',
                )
                ?.click();
            last = now;
            requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        },
      ),
    { selector, duration, advanceStory },
  );
}
test('ghost and lab boss celebration stay above 30 fps under 4x throttle', async ({
  page,
  context,
}) => {
  await page.goto('/e2e/fixtures/mission.html?id=lab-boss');
  await enterMission(page);
  const session = await context.newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await button(page, 'Hint').click();
  const ghost = sampleEffect(page, '.toy-surface[data-hint="2"]', 2800);
  await button(page, 'Next hint').click();
  const first = await ghost;
  await seedLab(page);
  await brief(page, 12);
  await executeSolution(page, 12);
  const second = await sampleEffect(
    page,
    '.success-overlay[data-boss=true]',
    2500,
    true,
  );
  await expect(page.getByRole('group', { name: '3 of 3 stars' })).toBeVisible();
  for (const [name, measurement] of [
    ['ghost', first],
    ['boss win', second],
  ] as const) {
    console.log('EFFECT_FPS', name, JSON.stringify(measurement));
    expect(measurement.fps).toBeGreaterThanOrEqual(30);
    expect(measurement.worst).toBeLessThanOrEqual(1000 / 30 + 0.2);
  }
});

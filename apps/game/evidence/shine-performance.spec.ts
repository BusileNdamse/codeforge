import { test, expect } from '@playwright/test';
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

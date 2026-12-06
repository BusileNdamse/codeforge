import { test, expect } from '@playwright/test';
import { visitMaps } from '../e2e/menu-tour';

test('four illustrated maps sustain 30 fps at 4x CPU and pause when hidden', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visitMaps(page, async (place) => {
    await expect(page.locator('.atlas-' + place)).toBeVisible();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    try {
      const fps = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            requestAnimationFrame((start) => {
              let frames = 0;
              function sample(now: number) {
                frames++;
                if (now - start >= 2500)
                  resolve((frames * 1000) / (now - start));
                else requestAnimationFrame(sample);
              }
              requestAnimationFrame(sample);
            });
          }),
      );
      console.log('MAP_FPS', place, fps.toFixed(1));
      expect(fps).toBeGreaterThanOrEqual(30);
    } finally {
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(page.locator('.atlas')).toHaveAttribute('data-hidden', 'true');
    expect(
      await page.evaluate(
        () =>
          document.getAnimations().filter((a) => a.playState === 'running')
            .length,
      ),
    ).toBe(0);
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(
      await page
        .locator('.sky-current > svg,.stop-bolt .map-avatar')
        .evaluateAll((nodes) =>
          nodes.every((n) => getComputedStyle(n).animationName === 'none'),
        ),
    ).toBe(true);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });
});

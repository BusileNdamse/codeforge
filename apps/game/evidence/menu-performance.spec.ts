import { seedLab } from '../e2e/save-support';
import {
  brief,
  solve,
  button,
  mapAction,
  openMap,
  playerTile,
} from '../e2e/region-support';
import { test, expect, type Page } from '@playwright/test';
import { visitMaps } from '../e2e/menu-tour';

function framesPerSecond(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        requestAnimationFrame((start) => {
          let frames = 0;
          function sample(now: number) {
            frames++;
            if (now - start >= 2500) resolve((frames * 1000) / (now - start));
            else requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        });
      }),
  );
}

test('four illustrated maps sustain 30 fps at 4x CPU and pause when hidden', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visitMaps(page, async (place) => {
    await expect(page.locator('.atlas-' + place)).toBeVisible();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    try {
      const fps = await framesPerSecond(page);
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

test('menu portraits sustain 30 fps at 4x CPU and stop in a hidden tab', async ({
  page,
}) => {
  const cdp = await page.context().newCDPSession(page);
  const measure = async (place: string, selector: string) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const portrait = page.locator(selector);
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute('data-paused', 'false');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    try {
      const fps = await framesPerSecond(page);
      console.log('SCREEN_FPS', place, fps.toFixed(1));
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
    await expect(portrait).toHaveAttribute('data-hidden', 'true');
    const before = await portrait.evaluate((c) =>
      (c as HTMLCanvasElement).toDataURL(),
    );
    await page.evaluate(
      () => new Promise<void>((resolve) => setTimeout(resolve, 240)),
    );
    expect(
      await portrait.evaluate((c) => (c as HTMLCanvasElement).toDataURL()),
    ).toBe(before);
    await page.evaluate(() => {
      Reflect.deleteProperty(document, 'hidden');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect(portrait).toHaveAttribute('data-hidden', 'false');
  };
  await page.goto('./');
  await measure('title', '.launch-island canvas');
  await openMap(page);
  await button(page, 'Switch player').click();
  await measure('players', '.crew-brand canvas');
  await playerTile(page, 'Bright Fox').click();
  await mapAction(page, 'Bolt’s bay');
  await measure('garage', '.turntable canvas');
  await seedLab(page);
  await brief(page, 12);
  await solve(page, 12);
  await button(page, 'Map').click();
  await button(page, 'Notes').click();
  await button(page, 'Certificate').click();
  await measure('certificate', '.award-plaque .bolt-portrait');
});

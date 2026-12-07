import type { Page } from '@playwright/test';

export const layoutViewports = [
  [360, 640],
  [390, 844],
  [640, 360],
  [844, 390],
  [1280, 800],
  [800, 1280],
] as const;

export async function atLayoutSizes(
  page: Page,
  check: (description: string) => Promise<void>,
) {
  const viewport = page.viewportSize()!;
  const root = page.locator('html');
  const previous = await root.getAttribute('data-text-size');
  try {
    for (const size of ['normal', 'extra']) {
      await root.evaluate(
        (el, value) => el.setAttribute('data-text-size', value),
        size,
      );
      for (const [width, height] of layoutViewports) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await check(width + '×' + height + ' ' + size);
      }
    }
  } finally {
    await root.evaluate((el, value) => {
      if (value === null) el.removeAttribute('data-text-size');
      else el.setAttribute('data-text-size', value);
    }, previous);
    await page.setViewportSize(viewport);
  }
}

import { fakeVoice } from './reach-support';
import { test, expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import {
  openMap,
  brief,
  start,
  executeSolution,
  discoveriesBeforeReward,
  button,
} from './region-support';
async function pixels(page: Page) {
  return page.locator('.world-view canvas').evaluate((el) => {
    const c = el as HTMLCanvasElement,
      d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let luminance = 0,
      saturation = 0,
      count = 0;
    const linear = (v: number) =>
      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    for (let i = 0; i < d.length; i += 16) {
      if (!d[i + 3]) continue;
      const [r, g, b] = [
        d[i]! / 255,
        d[i + 1]! / 255,
        d[i + 2]! / 255,
      ] as const;
      luminance += 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
      const max = Math.max(r, g, b);
      saturation += max ? (max - Math.min(r, g, b)) / max : 0;
      count++;
    }
    return { luminance: luminance / count, saturation: saturation / count };
  });
}
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('all thirteen real rooms visibly recover colour and luminance', async ({
  page,
}) => {
  test.setTimeout(210000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap(page);
  for (const [i, level] of awakeningLab.entries()) {
    await brief(page, i);
    await start(page);
    const before = await pixels(page);
    await executeSolution(page, i);
    await discoveriesBeforeReward(page);
    await button(page, 'Play again').click();
    await start(page);
    const after = await pixels(page);
    const ratio = after.luminance / before.luminance;
    console.log(
      'ROOM_LIGHT ' + JSON.stringify({ id: level.id, before, after, ratio }),
    );
    expect(ratio, level.id).toBeGreaterThanOrEqual(1.5);
    expect(after.saturation, level.id).toBeGreaterThan(before.saturation);
    await button(page, 'Map').click();
  }
});

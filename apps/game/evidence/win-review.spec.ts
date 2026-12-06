import { awakeningLab } from '@codeforge/content';
import { recordReview } from './record-review';
import { seedLab } from '../e2e/save-support';
import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { enterMission } from '../e2e/enter-mission';
import {
  brief,
  start,
  solve,
  discoveriesBeforeReward,
  build,
  openMap,
  mapAction,
  button,
} from '../e2e/region-support';
const folder = '../../docs/screenshots/step-14d';
async function captureBolt(page: Page, name: string) {
  const canvas = page.locator('.win-room');
  const height = async () =>
    Number(await canvas.getAttribute('data-bolt-height'));
  await expect.poll(height).toBeGreaterThanOrEqual(140);
  const measured = await height();
  console.log('BOLT_HEIGHT', name, measured);
  await page.screenshot({ path: folder + '/' + name + '.png' });
  return measured;
}
for (const width of [360, 390])
  test('hint panel at ' + width, async ({ page }) => {
    await mkdir(folder, { recursive: true });
    await page.setViewportSize({ width, height: width === 360 ? 640 : 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/e2e/fixtures/mission.html?id=lab-boss&solution=1');
    await enterMission(page);
    const board = page.locator('.toy-surface');
    const before = await board.boundingBox();
    await button(page, 'Hint').click();
    const after = await board.boundingBox();
    await expect(button(page, 'Next hint')).toBeVisible();
    console.log('HINT_SIZE', width, before, after);
    expect(after!.height).toBeGreaterThanOrEqual(before!.height - 1);
    const buttons = await page
      .locator('.hint-panel button')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(new Set(buttons).size).toBe(1);
    expect(buttons[0]).toBeGreaterThanOrEqual(48);
    await page.screenshot({ path: folder + '/hint-' + width + '-after.png' });
  });

test('phone celebrations and details', async ({ page }) => {
  await mkdir(folder, { recursive: true });
  // Measure the opaque character pixels in the actual composited pose,
  // excluding its transparent sprite padding and the board behind it.
  await page.addInitScript(() => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- Forward native canvas calls with their original receiver.
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (
      ...args:
        | [CanvasImageSource, number, number]
        | [CanvasImageSource, number, number, number, number]
        | Parameters<typeof draw>
    ) {
      Reflect.apply(draw, this, args);
      if (args.length !== 5) return;
      const [sprite, x, y, w, h] = args,
        surface = this.canvas;
      if (
        !surface.classList.contains('win-room') ||
        surface.dataset.boltHeight ||
        !(sprite instanceof HTMLCanvasElement) ||
        !this.getTransform().e
      )
        return;
      const data = sprite
        .getContext('2d')!
        .getImageData(0, 0, sprite.width, sprite.height).data;
      const m = this.getTransform();
      let top = Infinity,
        bottom = -Infinity;
      for (let j = 0; j < sprite.height; j++)
        for (let i = 0; i < sprite.width; i++) {
          if (data[(j * sprite.width + i) * 4 + 3]! < 128) continue;
          const sy =
            m.b * (x + (i * w) / sprite.width) +
            m.d * (y + (j * h) / sprite.height) +
            m.f;
          top = Math.min(top, sy);
          bottom = Math.max(bottom, sy);
        }
      surface.dataset.boltHeight = String(Math.round(bottom - top));
    };
  });
  await openMap(page);
  await brief(page, 0);
  await solve(page, 0);
  await page.waitForTimeout(1150);
  const normalHeight = await captureBolt(page, 'normal');
  await button(page, 'See details').click();
  await expect(page.locator('.win-details code')).toHaveText('wave()');
  await button(page, 'Done').click();
  await seedLab(page);
  await brief(page, 12);
  await solve(page, 12);
  await page.waitForTimeout(1150);
  expect(await captureBolt(page, 'lab-boss')).toBeGreaterThan(normalHeight);
  await button(page, 'See details').click();
  const details = page.locator('.win-details');
  await expect(
    details.getByRole('heading', { name: 'What you just learned' }),
  ).toBeVisible();
  await expect(details.locator('code')).toHaveText(
    awakeningLab[12]!.referenceSolution.trim(),
  );
  await page.screenshot({ path: folder + '/details.png' });
  await details.locator('code').scrollIntoViewIfNeeded();
  await page.screenshot({ path: folder + '/details-python.png' });
  await button(page, 'Done').click();
  await button(page, 'Map').click();
  await mapAction(page, 'Settings');
  await page.getByLabel('Text size').selectOption('extra');
  await button(page, 'Back to map').click();
  await brief(page, 12);
  await solve(page, 12);
  await page.waitForTimeout(1000);
  await captureBolt(page, 'extra-large');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button(page, 'Play again').click();
  await solve(page, 12);
  await captureBolt(page, 'reduced');
});
test('phone film of the generator run and win', async ({
  browser,
  baseURL,
}) => {
  await recordReview(
    browser,
    baseURL!,
    '../../evidence/step-14d',
    'generator-win.webm',
    async (page, clips) => {
      await seedLab(page);
      await brief(page, 12);
      await start(page);
      await build(page, awakeningLab[12]!.referenceSolution);
      const from = Date.now();
      await button(page, 'GO').click();
      await expect(
        page.locator('.edge-glitch[data-escaping=true]'),
      ).toBeVisible({ timeout: 15000 });
      await expect(button(page, 'Collect card')).toBeVisible({
        timeout: 12000,
      });
      clips.push([from, Date.now() - 200]);
      await discoveriesBeforeReward(page);
      const win = Date.now();
      await page.waitForTimeout(3300);
      clips.push([win - 90, Date.now()]);
    },
  );
});

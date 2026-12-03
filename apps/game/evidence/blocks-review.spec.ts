import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openWorkshop, hole, seek } from '../e2e/workshop-support';
for (const [device, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1280, 800],
] as const) {
  test(device + ' block editor review', async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWorkshop(page, 'blocks');
    const dir = resolve('../../docs/screenshots/step-05');
    await mkdir(dir, { recursive: true });
    const button = (name: string) =>
      page.getByRole('button', { name, exact: true });
    async function shot(name: string, selector: string) {
      if (device === 'phone')
        await page
          .locator(selector)
          .first()
          .evaluate((e) => e.scrollIntoView({ block: 'center' }));
      else await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: resolve(dir, device + '-' + name + '.png'),
      });
    }
    await button('Clear').click();
    await shot('empty-program', '.block-editor');
    await button('Add move').click();
    await button('Add move').click();
    await shot('built-corridor', '.block-editor');
    await button('Step forward').click();
    await seek(page, 1);
    await expect(
      page.locator('[role=treeitem][aria-current=step]'),
    ).toBeVisible();
    await shot('highlighted-block', '.block-editor');
    await button('Clear').click();
    await button('Add repeat').click();
    await button('Add repeat').click();
    await button('Add move').click();
    await shot('nested-repeat', '.block-tree');
    if (device === 'phone') await button('Show Python').click();
    await shot('python-view', '.python-panel');
    await button('Clear').click();
    await button('Add pick up').click();
    await button('Run').click();
    await expect(page.locator('.failed>.block-note')).toBeVisible();
    await shot('failure-bubble', '.failed');
    await button('Text').click();
    await page.getByRole('textbox').fill('pass\nif True\n    move()');
    await button('Run').click();
    await expect(page.locator('.inline-note')).toHaveCount(1);
    await shot('syntax-error', '.text-panel');
    await page
      .getByLabel('Practice world')
      .selectOption({ label: 'Battery hunt' });
    await button('Step forward').click();
    await seek(page, 7);
    await expect(page.locator('.board-foot')).toContainText('2 actions');
    await shot('battery-collected', '.board');
    await hole(page);
    await shot('hole-end', '.board');
  });
}

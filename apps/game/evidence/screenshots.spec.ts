import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { openWorkshop, hole, seek } from '../e2e/workshop-support';
for (const [device, width, height] of [
  ['phone', 390, 844],
  ['desktop', 1280, 800],
] as const) {
  test(device + ' review screenshots', async ({ page }) => {
    const dir = resolve('../../docs/screenshots/step-04');
    await mkdir(dir, { recursive: true });
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWorkshop(page);
    const shot = (name: string) =>
      page.screenshot({ path: resolve(dir, device + '-' + name + '.png') });
    for (const [name, label] of [
      ['corridor', 'Corridor'],
      ['battery-hunt', 'Battery hunt'],
      ['crate-delivery', 'Crate delivery'],
    ] as const) {
      await page.getByLabel('Practice world').selectOption({ label });
      await page.getByRole('button', { name: 'Text', exact: true }).click();
      await page
        .getByRole('heading', { name: 'Workshop', exact: true })
        .focus();
      await shot(name + '-start');
      await page.getByRole('button', { name: 'Step forward' }).click();
      const last = Number(await page.getByRole('slider').getAttribute('max'));
      await seek(page, Math.floor(last / 2));
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-frame-index',
        String(Math.floor(last / 2)),
      );
      await shot(name + '-mid');
      await page.getByRole('button', { name: 'Play', exact: true }).click();
      await expect(page.locator('.world-view')).toHaveAttribute(
        'data-outcome',
        'success',
      );
      await shot(name + '-success');
    }
    await hole(page);
    await shot('hole-failure');
    await page.getByRole('textbox').fill('pass\nif True\n    move()');
    await page.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(page.locator('[data-line="2"] .inline-note')).toBeVisible();
    await shot('syntax-error');
  });
}

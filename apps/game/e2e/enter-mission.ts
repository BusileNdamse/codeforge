import type { Page } from '@playwright/test';
export async function enterMission(page: Page) {
  await page.locator('.card-start').click();
  await page
    .locator('.show-me,.glitch-scene,.instant-player,.mission-player')
    .first()
    .waitFor();
  const skip = page.locator('.show-me[data-mode=auto] [data-skip-demo]');
  if (await skip.isVisible()) {
    await skip.click();
    await skip.waitFor({ state: 'hidden' });
  }
}

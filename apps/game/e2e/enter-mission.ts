import type { Page } from '@playwright/test';
export async function enterMission(page: Page) {
  await page.locator('.card-start').click();
  await page
    .locator('.show-me,.glitch-scene,.instant-player,.mission-player')
    .first()
    .waitFor();
  const skip = page.locator('.show-me[data-mode=auto] [data-skip-demo]');
  // The demonstration can finish naturally between a visibility check and a click.
  await skip.evaluateAll((buttons) =>
    (buttons[0] as HTMLButtonElement | undefined)?.click(),
  );
  await skip.waitFor({ state: 'hidden' });
}

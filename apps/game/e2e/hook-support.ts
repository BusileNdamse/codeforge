import { advanceTo, visibleFrame } from './playback-support';
import { expect, type Page } from '@playwright/test';
import { button } from './region-support';
export async function firstOpening(page: Page) {
  await page.goto('./');
  await button(page, 'Play').click();
  await button(page, 'New player').click();
  await button(page, 'Bright Fox').click();
  await Promise.all([
    visibleFrame(page, '.opening[data-scene="1"]'),
    button(page, 'Create player').click(),
  ]);
}
export async function nextScene(page: Page, scene: number, paused = false) {
  const next = button(
    page,
    scene === 2 ? 'Tap Bolt to wake him up!' : 'Continue',
  );
  await next.press('Enter');
  if (scene === 2 && paused) await page.clock.runFor(1500);
  await expect(page.locator('.opening')).toHaveAttribute(
    'data-scene',
    String(scene + 2),
  );
}
export async function greetings(page: Page) {
  for (let i = 0; i < 4; i++) await button(page, 'Continue').press('Enter');
  await expect(button(page, 'Yes!')).toBeVisible();
}

export async function completeCaption(page: Page) {
  const line = await page.locator('.narration .sr-only').innerText();
  const caption = page.locator('.narration h1 [aria-hidden]');
  await advanceTo(page, caption.filter({ hasText: line }), 4000);
  await expect(caption).toHaveText(line);
}

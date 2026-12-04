import { expect, type Page } from '@playwright/test';
import { button } from './region-support';
export async function firstOpening(page: Page) {
  await page.goto('./');
  await button(page, 'Play').click();
  await button(page, 'New player').click();
  await button(page, 'Bright Fox').click();
  await button(page, 'Create player').click();
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '1');
}
export async function nextScene(page: Page, scene: number) {
  const next = button(
    page,
    scene === 2 ? 'Tap Bolt to wake him up!' : 'Continue',
  );
  await next.press('Enter');
  await expect(page.locator('.opening')).toHaveAttribute(
    'data-scene',
    String(scene + 2),
  );
}
export async function greetings(page: Page) {
  for (let i = 0; i < 3; i++) await button(page, 'Continue').press('Enter');
  await expect(button(page, 'Yes!')).toBeVisible();
}

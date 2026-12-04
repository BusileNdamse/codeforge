import { mapAction } from './region-support';
import { enterProfile } from './region-support';
import { expect, type Page } from '@playwright/test';
export async function openWorkshop(
  page: Page,
  mode: 'blocks' | 'text' = 'text',
) {
  await page.goto(process.env.CODEFORGE_PERF ? './' : 'http://127.0.0.1:5179/');
  await page.getByRole('button', { name: 'Play', exact: true }).click();
  await enterProfile(page);
  await mapAction(page, 'Workshop (preview)');
  await expect(
    page.getByRole('heading', { name: 'Workshop', exact: true }),
  ).toBeVisible();
  if (mode === 'text')
    await page.getByRole('button', { name: 'Text', exact: true }).click();
}
export async function seek(page: Page, index: number) {
  await page.getByRole('slider', { name: 'Timeline' }).fill(String(index));
}
export async function hole(page: Page) {
  await page
    .getByLabel('Practice world')
    .selectOption({ label: 'Hole crossing' });
  await page.getByRole('button', { name: 'Text', exact: true }).click();
  await page.getByRole('textbox').fill('move()');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'world_failure',
  );
}

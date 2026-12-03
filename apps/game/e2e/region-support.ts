import { expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
export const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
export async function openMap(page: Page) {
  await page.goto('./');
  await button(page, 'Play').click();
  await expect(
    page.getByRole('heading', { name: 'Awakening Lab' }),
  ).toBeVisible();
}
export async function brief(page: Page, index: number) {
  await page
    .locator('[data-level="' + awakeningLab[index]!.id + '"] button')
    .click();
}
export async function start(page: Page) {
  await button(page, 'Start').click();
}
export async function build(page: Page, source: string) {
  for (const line of source.trim().split('\n'))
    await button(
      page,
      'Add ' + line.replace('()', '').replaceAll('_', ' '),
    ).click();
}
export async function solve(page: Page, index: number, extra = '') {
  const level = awakeningLab[index]!;
  if (level.starterSource) await button(page, 'Clear').click();
  await build(page, extra + level.referenceSolution);
  await page.getByLabel('Playback speed').selectOption('4');
  await button(page, 'Run').click();
  await expect(
    page.getByRole('heading', { name: 'Mission complete!' }),
  ).toBeVisible({ timeout: 12000 });
}
export async function reachBriefing(page: Page, index: number) {
  await openMap(page);
  await brief(page, 0);
  for (let i = 0; i < index; i++) {
    await start(page);
    await solve(page, i);
    await button(page, 'Next level').click();
  }
}

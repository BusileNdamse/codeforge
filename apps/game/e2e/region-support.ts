import { expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
export const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
export async function mapAction(page: Page, name: string) {
  const target = button(page, name);
  await target.or(button(page, 'Menu')).first().waitFor();
  if (!(await target.isVisible()) && (await button(page, 'Menu').isVisible()))
    await button(page, 'Menu').click();
  await target.click();
}
export async function createPlayer(page: Page, nickname = 'Bright Fox') {
  await button(page, 'New player').click();
  await button(page, nickname).click();
  await button(page, 'Create player').click();
  await button(page, 'Skip').click();
  await button(page, 'Map').click();
}
export async function enterProfile(page: Page) {
  const picker = page.getByRole('heading', { name: "Who's playing?" }),
    map = page.getByRole('heading', { name: 'Awakening Lab' });
  await expect(picker.or(map)).toBeVisible();
  if (await picker.isVisible()) await createPlayer(page);
}
export async function openMap(page: Page, url = './') {
  await page.goto(url);
  await button(page, 'Play').click();
  await enterProfile(page);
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
  await expect(
    page.locator('.mission-player,.instant-player').or(button(page, 'Start')),
  ).toBeVisible();
  if (await button(page, 'Start').isVisible())
    await button(page, 'Start').click();
}
export async function build(page: Page, source: string) {
  for (const line of source.trim().split('\n'))
    await button(
      page,
      'Add ' + line.replace('()', '').replaceAll('_', ' '),
    ).click();
}
export async function executeSolution(page: Page, index: number, extra = '') {
  const level = awakeningLab[index]!;
  if (level.starterSource) await button(page, 'Clear').click();
  if (level.ui.mode === 'instant') {
    for (const cmd of level.referenceSolution.split('\n'))
      await button(page, cmd.replace('()', '')).click();
  } else {
    await build(page, extra + level.referenceSolution);
    await button(page, 'GO').click();
  }
}
export async function discoveriesBeforeReward(page: Page) {
  const card = button(page, 'Collect card'),
    offer = button(page, 'Later'),
    end = button(page, 'Skip ending'),
    reward = page.getByRole('heading', { name: 'Mission complete!' });
  for (let i = 0; i < 3; i++) {
    await expect(card.or(offer).or(end).or(reward)).toBeVisible({
      timeout: 18000,
    });
    if (await reward.isVisible()) return;
    if (await card.isVisible()) await card.click();
    else if (await offer.isVisible()) await offer.click();
    else await end.click();
  }
  await expect(reward).toBeVisible();
}
export async function solve(page: Page, index: number, extra = '') {
  await executeSolution(page, index, extra);
  const skip = page.locator('.repair-skip'),
    result = page.getByRole('heading', { name: 'Mission complete!' });
  await expect(skip.or(result).or(button(page, 'Collect card'))).toBeVisible({
    timeout: 12000,
  });
  const reduced = await page.evaluate(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  if (!reduced && (await skip.isVisible())) await skip.click();
  await discoveriesBeforeReward(page);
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
    await button(page, 'Next').click();
  }
}

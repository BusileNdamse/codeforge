import { test, expect } from '@playwright/test';
import { seedLab } from './save-support';
import { layoutFonts } from './reach-support';
import { brief, button, start, solve } from './region-support';
test('two edited short runs explain the tiles without charging a hint or covering the plan', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 360, height: 640 });
  await layoutFonts(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seedLab(page);
  await button(page, 'Settings').click();
  await page.locator('button[data-choice="extra"]').click();
  await button(page, 'Map').click();
  await brief(page, 2);
  await start(page);
  const card = page.locator('.mistake-card');
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await expect(button(page, 'Try again')).toBeVisible();
  await expect(card).toHaveCount(0);
  await button(page, 'Try again').click();
  await button(page, 'GO').click();
  await expect(button(page, 'Try again')).toBeVisible();
  await expect(card).toHaveCount(0);
  await button(page, 'Try again').click();
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await expect(card).toHaveAttribute('data-mistake', 'short');
  await expect(card.getByRole('img')).toHaveAccessibleName(
    'Count the tiles still ahead.',
  );
  await expect(card.getByRole('img').locator('text')).toHaveText([
    '1',
    '2',
    '3',
  ]);
  const rect = await card.boundingBox();
  for (const control of [
    page.locator('[data-row]').first(),
    button(page, 'GO'),
  ]) {
    const box = await control.boundingBox();
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(box!.y + 1);
  }
  await button(page, 'Done').click();
  await button(page, 'Try again').click();
  await button(page, 'Hint').click();
  await button(page, "Why didn't it work?").click();
  await expect(card).toBeVisible();
  await button(page, 'Done').click();
  await expect(
    page.getByRole('button', { name: 'Hint 0', exact: true }),
  ).toBeVisible();
});
test('the celebration accepts one high five and leaves Next available', async ({
  page,
}) => {
  await seedLab(page);
  await brief(page, 0);
  await solve(page, 0);
  const five = button(page, 'High five');
  await five.click();
  await expect(five).toBeDisabled();
  await expect(page.locator('.bolt-cheer')).toHaveText('Up top!');
  await expect(button(page, 'Next')).toBeInViewport();
});

test('Bolt rests when hidden or motion is reduced and rate-limits taps', async ({
  page,
}) => {
  await seedLab(page);
  const hello = page.locator('.atlas .bolt-hello'),
    pose = hello.locator('canvas');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1500));
  await expect(pose).toHaveAttribute('data-paused', 'false');
  const pixels = () =>
    pose.evaluate((el) => (el as HTMLCanvasElement).toDataURL());
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(pose).toHaveAttribute('data-paused', 'true');
  const resting = await pixels();
  await page.clock.runFor(1500);
  expect(await pixels()).toBe(resting);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(pose).toHaveAttribute('data-paused', 'true');
  const still = await pixels();
  await page.clock.runFor(3000);
  expect(await pixels()).toBe(still);
  await hello.evaluate((el) => {
    let mutations = 0;
    const observer = new MutationObserver((records) => {
      mutations += records.length;
      el.setAttribute('data-test-reactions', String(mutations));
    });
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-reaction'],
    });
  });
  await hello.focus();
  await page.keyboard.press('Enter');
  await expect(hello).toHaveAttribute('data-test-reactions', '1');
  await page.keyboard.press('Enter');
  await expect(hello).toHaveAttribute('data-test-reactions', '1');
});
test('returning to an open tab after time away greets once on the sky map', async ({
  page,
}) => {
  await seedLab(page);
  await button(page, 'Sky map').click();
  await expect(button(page, 'Hello')).toBeVisible();
  await page.clock.install();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      value: true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.setSystemTime(new Date(Date.now() + 26 * 3600000));
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(button(page, "You're back!")).toBeVisible();
  await button(page, 'Forge Lab').click();
  await button(page, 'Sky map').click();
  await expect(button(page, 'Hello')).toBeVisible();
  await expect(button(page, "You're back!")).toHaveCount(0);
});

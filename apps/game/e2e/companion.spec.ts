import { fakeVoice } from './reach-support';
import { playerTile } from './region-support';
import { managePlayers } from './playtest-support';
import { advanceTo, holdClock } from './playback-support';
import { mapAction } from './region-support';
import { executeSolution } from './region-support';
import { chromium, expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {
  openMap,
  button,
  brief,
  start,
  solve,
  createPlayer,
} from './region-support';
import { bay, clearFirst, seedLab } from './save-support';
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('a reload keeps stars and a replay never pays twice', async ({ page }) => {
  await clearFirst(page);
  await button(page, 'See details').click();
  await expect(page.getByText('+1 crystal for 3 stars')).toBeVisible();
  await openMap(page);
  await expect(
    page.locator('[data-level=lab-01] [role=img]'),
  ).toHaveAccessibleName('3 of 3 stars');
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
  await button(page, 'See details').click();
  await expect(
    page.getByText('No new rewards. Can you beat your best?'),
  ).toBeVisible();
  await button(page, 'Map').click();
  await bay(page);
  await expect(page.locator('.wallet')).toHaveAccessibleName(
    '25 credits · 1 crystal',
  );
});
test('a cold offline browser restart restores the profile and unlocks', async ({
  baseURL,
}, info) => {
  if (!baseURL) throw Error('Missing local preview URL');
  const dir = info.outputPath('profile');
  let context = await chromium.launchPersistentContext(dir, { baseURL });
  try {
    const page = await context.newPage();
    await clearFirst(page);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller)
        await new Promise<void>((resolve) =>
          navigator.serviceWorker.addEventListener(
            'controllerchange',
            () => resolve(),
            { once: true },
          ),
        );
    });
    await context.close();
    context = await chromium.launchPersistentContext(dir, {
      baseURL,
      offline: true,
    });
    const fresh = await context.newPage();
    await openMap(fresh);
    await expect(fresh.locator('[data-level=lab-02] button')).toBeEnabled();
    await bay(fresh);
    await expect(fresh.locator('.wallet')).toHaveAccessibleName(/25 credits/);
  } finally {
    await context.close();
  }
});
test('two players keep separate wallets, stars and looks', async ({ page }) => {
  await clearFirst(page);
  await button(page, 'Map').click();
  await mapAction(page, 'Switch player');
  await createPlayer(page, 'Moon Otter');
  await expect(page.locator('[data-level=lab-02]')).toHaveAttribute(
    'data-state',
    'locked',
  );
  await bay(page);
  await expect(page.locator('.wallet')).toHaveAccessibleName(/0 credits/);
  await button(page, 'Map').click();
  await mapAction(page, 'Switch player');
  await playerTile(page, 'Bright Fox').click();
  await button(page, 'Forge Lab').click();
  await bay(page);
  await expect(page.locator('.wallet')).toHaveAccessibleName(/25 credits/);
});
test('shop previews, confirms a purchase, equips and removes the look', async ({
  page,
}) => {
  await clearFirst(page);
  await button(page, 'Map').click();
  await bay(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const drawing = () =>
    page
      .locator('.turntable canvas')
      .evaluate((node) => (node as HTMLCanvasElement).toDataURL());
  const original = await drawing();
  await expect(
    page.locator('.wares button').first().locator('canvas'),
  ).toBeVisible();
  const preview = await page
    .locator('.wares button')
    .first()
    .locator('canvas')
    .evaluate((node) => (node as HTMLCanvasElement).toDataURL());
  expect(preview).not.toBe(original);
  await page.getByRole('button', { name: /^Buy Coral shell / }).click();
  const purchase = page.getByRole('dialog');
  await expect(purchase.getByRole('img', { name: '20 credits' })).toBeVisible();
  await expect(purchase).toContainText('5 left');
  await button(page, 'Not now').click();
  await expect(page.locator('.wallet')).toHaveAccessibleName(/25 credits/);
  await page.getByRole('button', { name: /^Buy Coral shell / }).click();
  await button(page, 'Buy').click();
  await page.getByRole('button', { name: /^Equip Coral shell/ }).click();
  await expect(page.locator('.turntable canvas')).toHaveAttribute(
    'data-mood',
    'idle',
  );
  await expect.poll(drawing).not.toBe(original);
  await page.getByRole('button', { name: /^Unequip Coral shell/ }).click();
  await expect(page.locator('.turntable canvas')).toHaveAttribute(
    'data-mood',
    'idle',
  );
  await expect(
    page.getByRole('button', { name: /^Equip Coral shell/ }),
  ).toBeEnabled();
  await button(page, 'Map').click();
  await bay(page);
  await expect.poll(drawing).toBe(original);
  await expect(page.locator('.wallet')).toHaveAccessibleName(/5 credits/);
});
test('delete requires a full hold and separate confirmation; keyboard can cancel', async ({
  page,
}) => {
  await openMap(page);
  await mapAction(page, 'Switch player');
  await managePlayers(page);
  const target = button(page, 'Hold to delete Bright Fox');
  await target.click({ delay: 300 });
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await target.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await button(page, 'Keep player').click();
  await expect(page.getByLabel('Rename player')).toHaveValue('Bright Fox');
  await target.click({ delay: 2100 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await button(page, 'Delete player').click();
  await expect(target).toHaveCount(0);
  await button(page, 'Switch player').click();
  await expect(playerTile(page, 'Bright Fox')).toHaveCount(0);
});
test('blocked IndexedDB offers a dismissible notice and a playable session', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new DOMException('Denied', 'SecurityError');
      },
    }),
  );
  await clearFirst(page);
  await expect(
    page.getByText("Progress won't be saved on this device."),
  ).toBeVisible();
  await button(page, 'Map').click();
  await button(page, 'Dismiss').click();
  await expect(
    page.getByText("Progress won't be saved on this device."),
  ).toHaveCount(0);
});
test('a database version change closes the connection and offers reload', async ({
  page,
}) => {
  await openMap(page);
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const r = indexedDB.open('codeforge', 7);
        r.onsuccess = () => {
          r.result.close();
          resolve();
        };
        r.onerror = () =>
          reject(r.error ?? Error('Unable to open the test database'));
      }),
  );
  await expect(
    page.getByText('CodeForge was updated. Tap to reload.'),
  ).toBeVisible();
  await expect(button(page, 'Reload')).toBeEnabled();
});
test('boss installs the gyro ring and opens the Region 2 notice', async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await executeSolution(page, 12);
  await expect(button(page, 'Collect card')).toBeVisible({ timeout: 18000 });
  await holdClock(page);
  await button(page, 'Collect card').click();
  for (const [scene, heading] of [
    'Power restored!',
    'A spark of learning',
    'Teach Bolt to spot snacks',
    'Gyro Spinner installed!',
    'Next stop: Loop Canyon',
  ].entries()) {
    const moment = page.locator('[data-ending="' + scene + '"]');
    await advanceTo(page, moment);
    await expect(moment.getByRole('heading', { name: heading })).toBeVisible({
      timeout: 7000,
    });
    if (scene === 2) await button(page, 'Skip lesson').click();
    if (scene === 4)
      await expect(moment.locator('.canyon-window svg')).toHaveCSS(
        'animation-name',
        'none',
      );
    if (scene === 1) await expect(moment).toContainText('Nobody told me!');
  }
  await advanceTo(
    page,
    page.getByRole('heading', { name: 'What you can do now' }),
  );
  await expect(
    page.getByRole('heading', { name: 'What you can do now' }),
  ).toBeVisible({ timeout: 7000 });
  await page.clock.resume();
  await button(page, 'Continue to reward').click();
  await button(page, 'See details').click();
  await expect(page.getByText('+2 crystals for restoring power')).toBeVisible();
  await button(page, 'Done').click();
  await button(page, 'Next').click();
  await expect(
    page.getByRole('heading', { name: 'Power restored!' }),
  ).toBeVisible();
  await button(page, 'See your module').click();
  await expect(
    page.getByRole('heading', { name: 'Gyro Spinner installed!' }),
  ).toBeVisible();
  await expect(page.getByText('New block: repeat')).toBeVisible();
  await expect(
    page.getByRole('img', { name: /with the Gyro Spinner/ }),
  ).toBeVisible();
  await button(page, 'Map').click();
  await button(page, 'Sky map').click();
  await expect(
    page.getByRole('button', { name: /Loop Canyon.*Board the airship/ }),
  ).toBeEnabled();
});
test('profile picker, bay, shop and reward results pass axe', async ({
  page,
}) => {
  const audit = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await openMap(page);
  await mapAction(page, 'Switch player');
  await audit();
  await playerTile(page, 'Bright Fox').click();
  await button(page, 'Forge Lab').click();
  await bay(page);
  await audit();
  await button(page, 'Hats').click();
  await audit();
  await button(page, 'Map').click();
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
  await audit();
});

import { playerTile } from './region-support';
import { managePlayers } from './playtest-support';
import { build, discoveriesBeforeReward, mapAction } from './region-support';
import { seedLab } from './save-support';
import { expect, test, type Page } from '@playwright/test';
import { button, openMap, brief, start } from './region-support';

async function failNextTransaction(page: Page) {
  await page.evaluate(() => {
    const original = Object.getOwnPropertyDescriptor(
      IDBDatabase.prototype,
      'transaction',
    )!;
    IDBDatabase.prototype.transaction = function () {
      Object.defineProperty(IDBDatabase.prototype, 'transaction', original);
      throw Error('Injected transaction failure');
    };
  });
}
const message = 'Something went wrong. Please try again.';
for (const action of ['create', 'switch', 'delete', 'save'] as const) {
  test(action + ' failure is announced and logged', async ({ page }) => {
    const logged = page.waitForEvent(
      'console',
      (m) =>
        m.type() === 'error' &&
        m.text().includes('Injected transaction failure'),
    );
    if (action === 'create') {
      await page.goto('./');
      await button(page, 'Play').click();
      await button(page, 'New player').click();
      await button(page, 'Bright Fox').click();
      await failNextTransaction(page);
      await button(page, 'Create player').click();
    } else {
      await openMap(page);
      if (action === 'save') {
        await brief(page, 0);
        await start(page);
        await failNextTransaction(page);
        await button(page, 'wave').click();
      } else {
        await mapAction(page, 'Switch player');
        await expect(playerTile(page, 'Bright Fox')).toBeVisible();
        if (action === 'delete') {
          await managePlayers(page);
          await button(page, 'Hold to delete Bright Fox').press('Enter');
          await failNextTransaction(page);
          await button(page, 'Delete player').click();
        } else {
          await failNextTransaction(page);
          await playerTile(page, 'Bright Fox').click();
        }
      }
    }
    await expect(page.getByRole('alert')).toHaveText(message);
    await logged;
    if (action === 'save') {
      await expect(button(page, 'Next')).toBeFocused();
      await expect(page.locator('.completion-strip')).toBeInViewport({
        ratio: 1,
      });
      await button(page, 'wave').click();
      await expect(page.locator('#win-title')).toBeVisible();
    }
  });
}

test('a solved plan can retry the interrupted save from Next', async ({
  page,
}) => {
  await seedLab(page, ['lab-03']);
  await brief(page, 2);
  await build(page, 'move()\nmove()\nmove()\nwave()');
  await failNextTransaction(page);
  await button(page, 'GO').click();
  await expect(page.getByRole('alert')).toHaveText(message);
  await expect(button(page, 'Next')).toBeFocused();
  await button(page, 'Next').click();
  await discoveriesBeforeReward(page);
  await expect(page.locator('.success-overlay .go')).toBeFocused();
});

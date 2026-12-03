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
        await button(page, 'Add wave').click();
        await failNextTransaction(page);
        await button(page, 'Run').click();
      } else {
        await button(page, 'Switch player').click();
        await expect(button(page, 'Bright Fox')).toBeVisible();
        if (action === 'delete') {
          await button(page, 'Hold to delete Bright Fox').press('Enter');
          await failNextTransaction(page);
          await button(page, 'Delete player').click();
        } else {
          await failNextTransaction(page);
          await button(page, 'Bright Fox').click();
        }
      }
    }
    await expect(page.getByRole('alert')).toHaveText(message);
    await logged;
    if (action === 'save') {
      await button(page, 'Replay').click();
      await expect(
        page.getByRole('heading', { name: 'Mission complete!' }),
      ).toBeVisible();
    }
  });
}

import { enterMission } from '../e2e/enter-mission';
import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { firstOpening } from '../e2e/hook-support';
import { mapAction, button } from '../e2e/region-support';
import { gate, quiz, watchScreenText, noEmoji } from '../e2e/playtest-support';
const dir = resolve('../../evidence/step-10');
for (const phone of [true, false])
  test(
    (phone ? 'phone' : 'desktop') + ' playtest screens',
    async ({ page }) => {
      const scanned = await watchScreenText(page);
      await mkdir(dir, { recursive: true });
      await page.setViewportSize(
        phone ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      );
      const shot = async (name: string) => {
        await noEmoji(page);
        await page.screenshot({
          path: resolve(dir, (phone ? 'phone-' : 'desktop-') + name + '.png'),
        });
      };
      await firstOpening(page);
      await button(page, 'Skip').click();
      await button(page, 'Forge Lab').click();
      await button(page, 'Play 1').click();
      await quiz(page, false, shot);
      await enterMission(page);
      await button(page, 'wave').click();
      await button(page, 'Map').click();
      await mapAction(page, "Tell us how it's going");
      await button(page, 'Happy').click();
      await page.getByRole('textbox').fill('I liked making Bolt wave.');
      await shot('feedback');
      await button(page, 'Save feedback').click();
      await mapAction(page, 'Grown-up area');
      await expect(
        page.getByRole('heading', { name: 'Grown-up area' }),
      ).toBeVisible();
      await shot('gate');
      await gate(page);
      await shot('overview');
      await button(page, 'Device check').click();
      await button(page, 'Play test sound').click();
      await button(page, 'Yes').click();
      await button(page, 'Run smoothness test').click();
      await expect(page.getByLabel('Device report')).toHaveValue(
        /Average frame/,
        { timeout: 10000 },
      );
      await button(page, 'Copy report').scrollIntoViewIfNeeded();
      await shot('device-check');
      scanned();
    },
  );

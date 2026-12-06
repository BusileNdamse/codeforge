import { enterMission } from './enter-mission';
import { expect, test } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { practicePuzzles } from '@codeforge/content/practice';
import {
  sensorGrove,
  grovePractice,
  groveReviews,
} from '@codeforge/content/sensor-grove';
import { wideFont } from './reach-support';
import { env } from 'node:process';
test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 390, height: 844 } });
for (const [label, levels] of [
  ['Awakening Lab', awakeningLab],
  ['Loop Canyon', loopCanyon],
  ['Sensor Grove', sensorGrove],
  [
    'Lab and Canyon practice',
    practicePuzzles.filter((l) => l.kind === 'easier'),
  ],
  [
    'Lab and Canyon reviews',
    practicePuzzles.filter((l) => l.kind === 'review'),
  ],
  [
    'Grove practice and reviews',
    [...sensorGrove.map(grovePractice), ...groveReviews],
  ],
] as const) {
  test(
    label + ' cards and plans stay within the reading budget',
    async ({ page }, info) => {
      if (info.project.name === 'wide-font' || env.CODEFORGE_WIDE_FONT)
        await wideFont(page);
      for (const level of levels) {
        await test.step(level.id, async () => {
          await page.goto(
            'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=' + level.id,
          );
          const rows = page.locator('.mission-card li');
          await expect(rows.first()).toBeVisible();
          expect(await rows.count()).toBeLessThanOrEqual(3);
          for (const row of await rows.all()) {
            expect(
              (await row.innerText()).trim().split(/\s+/).length,
            ).toBeLessThanOrEqual(5);
            await expect(row.locator('svg')).toBeVisible();
          }
          await enterMission(page);
          await expect(page.locator('.world-view canvas')).toBeVisible();
          await expect(page.locator('.bolt-speech:visible p')).toHaveCount(1);
          const words = await page.locator('main').evaluate((root) => {
            const walker = document.createTreeWalker(
              root,
              NodeFilter.SHOW_TEXT,
            );
            const visible = [];
            while (walker.nextNode()) {
              const n = walker.currentNode,
                el = n.parentElement;
              if (
                !el ||
                el.closest(
                  '.sr-only,.goal-list,.palette,.block-name,.stepper,.else-label,.instant-command,.mission-pattern',
                )
              )
                continue;
              const range = document.createRange();
              range.selectNodeContents(n);
              if (
                !el.getClientRects().length ||
                getComputedStyle(el).visibility === 'hidden'
              )
                continue;
              const rect = range.getBoundingClientRect();
              if (
                rect.width &&
                rect.height &&
                rect.bottom > 0 &&
                rect.top < innerHeight &&
                rect.right > 0 &&
                rect.left < innerWidth
              )
                visible.push(
                  ...(n.textContent?.match(
                    /[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu,
                  ) ?? []),
                );
            }
            return visible;
          });
          expect(
            words.length,
            level.id + ' ' + words.join(' '),
          ).toBeLessThanOrEqual(15);
        });
      }
    },
  );
}

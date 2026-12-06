import { splitWords } from './control-labels';
import { test, expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { sensorGrove } from '@codeforge/content/sensor-grove';
import { enterMission } from './enter-mission';
import { layoutViewports } from './layout-sizes';
import { fakeVoice, layoutFonts } from './reach-support';
import { button } from './region-support';

const levels = [...awakeningLab, ...loopCanyon, ...sensorGrove];
const fixture = 'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=';
async function clipped(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((nodes) =>
    nodes.flatMap((el) => {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return [];
      let top = 0,
        left = 0,
        bottom = innerHeight,
        right = innerWidth;
      for (
        let parent = el.parentElement;
        parent;
        parent = parent.parentElement
      ) {
        if (getComputedStyle(parent).display === 'contents') continue;
        const css = getComputedStyle(parent),
          bounds = parent.getBoundingClientRect();
        if (css.overflowY !== 'visible') {
          top = Math.max(top, bounds.top);
          bottom = Math.min(bottom, bounds.bottom);
        }
        if (css.overflowX !== 'visible') {
          left = Math.max(left, bounds.left);
          right = Math.min(right, bounds.right);
        }
      }
      return box.top < top - 1 ||
        box.bottom > bottom + 1 ||
        box.left < left - 1 ||
        box.right > right + 1
        ? [
            el.getAttribute('aria-label') ??
              el.textContent?.trim() ??
              el.className,
          ]
        : [];
    }),
  );
}
for (const [width, height] of layoutViewports)
  for (const size of ['normal', 'extra']) {
    test(
      'phone planning and whole words ' + width + ' ' + size,
      async ({ page }, info) => {
        test.setTimeout(180000);
        page.setDefaultTimeout(8000);
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await layoutFonts(page, info.project.name === 'wide-font');
        for (const level of levels)
          await test.step(level.id, async () => {
            await page.goto(fixture + level.id + '&solution');
            await page.locator('.card-start').waitFor();
            await page.evaluate(
              (s) => (document.documentElement.dataset.textSize = s),
              size,
            );
            expect(await splitWords(page), level.id + ' card').toEqual([]);
            await enterMission(page);
            await page.locator('.world-view canvas').waitFor();
            expect(await splitWords(page), level.id + ' player').toEqual([]);
            expect(
              (await page.locator('.play-header').boundingBox())!.height,
            ).toBeLessThanOrEqual(52);
            if (width > 390) return;
            expect(
              await clipped(
                page,
                '.play-header > button,.goal-list button,.board-message .speech-text,.palette button,.transport-row > button',
              ),
              level.id,
            ).toEqual([]);

            async function checkGoalRow() {
              const overlap = await page
                .locator('.goal-list button')
                .evaluateAll((chips) => {
                  const controls = Array.from(
                    document.querySelectorAll('.overview-actions button'),
                  ).map((b) => b.getBoundingClientRect());
                  return chips
                    .filter((chip) => {
                      const r = chip.getBoundingClientRect();
                      return controls.some(
                        (c) =>
                          c.left < r.right &&
                          c.right > r.left &&
                          c.top < r.bottom &&
                          c.bottom > r.top,
                      );
                    })
                    .map((chip) => chip.getAttribute('aria-label'));
                });
              expect(
                overlap,
                'Goal chips and board controls have separate touch targets',
              ).toEqual([]);
            }
            await checkGoalRow();
            if (level.ui.mode === 'instant') return;
            const lane = page.locator('.plan-lane');
            const threeRows = await lane.evaluate(
              (el) =>
                3 *
                parseInt(
                  getComputedStyle(el).getPropertyValue('--tile-size'),
                  10,
                ),
            );
            expect((await lane.boundingBox())!.height).toBeGreaterThanOrEqual(
              threeRows,
            );
            const footer = page.locator('.transport');
            await expect(
              footer.getByRole('button', { name: 'Undo' }),
            ).toBeVisible();
            await expect(
              footer.getByRole('button', { name: 'GO', exact: true }),
            ).toBeVisible();
            for (const [control, name] of [
              ['predict', 'Guess'],
              ['step', 'Step'],
            ] as const)
              await expect(
                footer.getByRole('button', { name, exact: true }),
              ).toHaveCount(level.ui.controls.includes(control) ? 1 : 0);
            await expect(
              footer.getByRole('button', { name: /Playback speed/ }),
            ).toHaveCount(0);
            if (level.id === 'lab-boss') {
              const rows = page.locator('[data-row]');
              while ((await rows.count()) < 24) {
                const extend = button(page, 'Keep building a longer plan');
                if (await extend.isVisible()) await extend.click();
                await button(page, 'Add move').click();
              }
              expect(
                await clipped(page, '[data-row]'),
                'all 24 tiles fit inline',
              ).toEqual([]);
              expect(
                (await page.locator('.world-view').boundingBox())!.height,
              ).toBeGreaterThanOrEqual(120);
              await checkGoalRow();
              const zoom = button(page, 'Zoom'),
                before = await page.locator('.world-view').boundingBox();
              const goal = page.locator('.goal-list button').first();
              await goal.click();
              await expect(goal.locator('.goal-word')).toBeVisible();
              await expect(goal).toHaveAccessibleName(/batteries/i);
              await goal.click();
              await zoom.click();
              expect(
                (await page.locator('.world-view').boundingBox())!.height,
              ).toBeGreaterThan(before!.height);
              await button(page, 'Close').click();
              await expect(page.locator('.board-message')).toHaveCount(0);
              await button(page, 'Bolt').click();
              await expect(
                page.locator('.board-message .speech-text'),
              ).toBeVisible();
            }
            const rows = page.locator('[data-row]'),
              count = await rows.count();
            if (
              (await clipped(page, '[data-row]')).length ||
              level.id === 'lab-boss'
            ) {
              const show = button(page, 'See whole plan');
              await show.click();
              const sheet = page.getByRole('dialog', {
                name: 'See whole plan',
              });
              await expect(sheet.locator('li')).toHaveCount(count);
              await sheet.locator('li').last().scrollIntoViewIfNeeded();
              await expect(sheet.locator('li').last()).toBeInViewport();
              await sheet.getByRole('button', { name: 'Close' }).click();
              await expect(show).toBeFocused();
            }
            if (level.id === 'lab-boss') {
              const board = page.locator('.world-view');
              const planning = (await board.boundingBox())!.height;
              await button(page, 'GO').click();
              await expect(
                footer.getByRole('button', { name: /Playback speed/ }),
              ).toBeVisible();
              await expect
                .poll(async () => (await board.boundingBox())!.height)
                .toBeGreaterThan(planning);
              await button(page, 'Stop').click();
              await expect(
                footer.getByRole('button', { name: /Playback speed/ }),
              ).toHaveCount(0);
            }
          });
      },
    );
  }

test('phone planning and whole words while Bolt reads at 360 extra', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await layoutFonts(page, info.project.name === 'wide-font');
  await fakeVoice(page, true);
  await page.goto(fixture + 'lab-01');
  await page.locator('.card-start').waitFor();
  await page.evaluate(
    () => (document.documentElement.dataset.textSize = 'extra'),
  );
  await enterMission(page);
  const bubble = page.locator('.instant-board .bolt-speech');
  await expect(bubble.getByRole('button', { name: 'Skip' })).toBeVisible();
  await expect(bubble.getByText('Tap wave to say hello.')).toBeInViewport({
    ratio: 1,
  });
  expect(await splitWords(page)).toEqual([]);
});

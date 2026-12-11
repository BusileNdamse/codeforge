import { seedCanyon, island } from './canyon-support';
import { seedLab } from './save-support';
import { firstOpening } from './hook-support';
import { expect, test, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { sensorGrove } from '@codeforge/content/sensor-grove';
import { enterMission } from './enter-mission';
import { fakeVoice, layoutFonts } from './reach-support';
import { button } from './region-support';
const fixture = 'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=';
test.beforeEach(async ({ page }, info) => {
  await layoutFonts(page, info.project.name === 'wide-font');
});
async function shot(page: Page, name: string) {
  if (
    process.env.CODEFORGE_POLISH_EVIDENCE &&
    test.info().project.name !== 'wide-font' &&
    !process.env.CODEFORGE_WIDE_FONT
  )
    await page.screenshot({
      path: '../../docs/screenshots/step-15c/' + name + '.png',
      animations: 'disabled',
    });
}
test('Home, island, region and mission destinations follow the location trail', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await shot(page, 'title');
  for (const name of [
    'Play',
    'New player',
    'Bright Fox',
    'Create player',
    'Skip',
  ])
    await button(page, name).click();
  await expect(page.locator('.sky-current .point-hand')).toBeVisible();
  await expect(page.locator('.sky-current .sky-airship')).toBeVisible();
  await shot(page, 'sky');
  await button(page, 'Forge Lab').click();
  await expect(
    page.getByRole('link', { name: 'Awakening Lab' }),
  ).toHaveAttribute('aria-current', 'page');
  await shot(page, 'region');
  await button(page, 'Play 1').click();
  await enterMission(page);
  await expect(page.getByRole('navigation', { name: 'Location' })).toHaveCount(
    0,
  );
  await shot(page, 'mission');
  await button(page, 'Map').click();
  await page.getByRole('link', { name: 'Sky map' }).click();
  await button(page, 'Home').click();
  await button(page, 'Play').click();
  await expect(page.locator('.atlas-sky')).toBeVisible();
});
test('the airship remembers Canyon and Grove when Play opens the sky again', async ({
  page,
}) => {
  await seedCanyon(page, 13);
  await island(page);
  await button(page, 'Skip journey').click();
  await page.reload();
  await button(page, 'Play').click();
  await expect(page.locator('.sky-current')).toHaveAccessibleName(
    /Loop Canyon/,
  );
  await page.getByRole('button', { name: /Explore Sensor Grove/ }).click();
  await button(page, 'Skip opening').click();
  await expect(page.locator('.atlas-grove')).toBeVisible();
  await page.reload();
  await button(page, 'Play').click();
  await expect(page.locator('.sky-current')).toHaveAccessibleName(
    /Sensor Grove/,
  );
  await button(page, 'Play 1').click();
  await expect(page.locator('.mission-card .location-trail')).toContainText(
    'Sensor Grove',
  );
});
test('mission card row lines fit every campaign and practice card', async ({
  page,
}) => {
  await page.goto(fixture + 'lab-boss&cards');
  await expect(page.locator('.mission-card li').first()).toBeAttached();
  for (const [width, height] of [
    [360, 640],
    [390, 844],
    [1280, 800],
  ] as const)
    for (const size of ['normal', 'extra']) {
      await page.setViewportSize({ width, height });
      await page.evaluate(
        (s) => (document.documentElement.dataset.textSize = s),
        size,
      );
      const problems = await page
        .locator('.mission-card li > span:last-child')
        .evaluateAll((nodes, size) => {
          return nodes.flatMap((el) => {
            const text = el.firstChild!;
            const words = [...(text.textContent ?? '').matchAll(/\S+/g)];
            const lines = new Map<number, number>();
            for (const word of words) {
              const r = document.createRange();
              r.setStart(text, word.index);
              r.setEnd(text, word.index + word[0].length);
              for (const rect of r.getClientRects()) {
                const y = Math.round(rect.top);
                lines.set(y, (lines.get(y) ?? 0) + 1);
              }
            }
            const counts = [...lines.values()];
            return counts.length > (size === 'extra' ? 3 : 2) ||
              (words.length > 1 && counts.includes(1)) ||
              parseFloat(getComputedStyle(el).fontSize) < 18
              ? [el.textContent + ' ' + counts.join('/')]
              : [];
          });
        }, size);
      expect([...new Set(problems)], width + ' ' + size).toEqual([]);
    }
});
const longest = (levels: typeof loopCanyon) =>
  levels.reduce((best, l) =>
    blocks(l.referenceSolution) > blocks(best.referenceSolution) ? l : best,
  );
function blocks(source: string) {
  return source
    .trim()
    .split('\n')
    .filter((s) => s.trim() !== 'else:').length;
}
for (const [width, height] of [
  [360, 640],
  [390, 844],
] as const)
  for (const size of ['normal', 'extra']) {
    test('plan visibility ' + width + ' ' + size, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const l of [
        awakeningLab[12]!,
        longest(loopCanyon),
        longest(sensorGrove),
      ]) {
        await page.goto(fixture + l.id + '&solution');
        await page.evaluate(
          (s) => (document.documentElement.dataset.textSize = s),
          size,
        );
        await enterMission(page);
        const rows = page.locator('[data-row]');
        const lane = page.locator('.plan-lane');
        await expect(rows).toHaveCount(blocks(l.referenceSolution));
        const verify = async () => {
          const smallestTile = await lane
            .locator('.block-name')
            .evaluateAll((tiles) =>
              Math.min(
                ...tiles.map((tile) => {
                  const box = tile.getBoundingClientRect();
                  return Math.min(box.width, box.height);
                }),
              ),
            );
          expect(smallestTile).toBeGreaterThanOrEqual(32);
          const last = rows.last();
          const clipped = await lane.evaluate(
            (el) => el.scrollHeight > el.clientHeight + 1,
          );
          if (clipped) {
            await expect(page.locator('.scroll-cue')).toBeVisible();
          }
          for (const row of clipped ? [last] : await rows.all())
            await expect(row).toBeInViewport({ ratio: 0.99 });
          const footer = await page.locator('.transport').boundingBox(),
            board = await page.locator('.board').boundingBox(),
            box = await lane.boundingBox();
          expect(box!.y).toBeGreaterThanOrEqual(board!.y + board!.height - 1);
          expect(box!.y + box!.height).toBeLessThanOrEqual(footer!.y + 1);
        };
        await verify();
        if (l.id === 'lab-boss') {
          if (width === 360 && size === 'extra')
            await shot(page, 'generator-plan');
          while ((await rows.count()) < 24) {
            if ((await rows.count()) === l.blockLimit)
              await button(page, 'Keep building a longer plan').click();
            await button(page, 'Add move').click();
          }
          await expect(page.locator('.plan-count')).toContainText('24 blocks');
          await expect(rows.last()).toBeInViewport({ ratio: 0.99 });
          await expect
            .poll(async () =>
              Number(
                await page.locator('.world-view').getAttribute('data-tile'),
              ),
            )
            .toBeGreaterThanOrEqual(28);
          await verify();
          if (width === 360 && size === 'extra') await shot(page, 'long-plan');
        }
      }
    });
  }
test('edit a plan by tapping, stepping the count, moving, swapping or confirming clear', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fixture + 'can-01');
  await enterMission(page);
  await expect(page.locator('.point-hand')).toHaveCount(1);
  await expect(page.locator('.palette .point-hand').first()).toBeVisible();
  await shot(page, 'first-hand');
  await button(page, 'Add repeat').click();
  await expect(page.locator('.point-hand')).toHaveCount(1);
  await expect(page.locator('.stepper .point-hand')).toBeVisible();
  await shot(page, 'repeat');
  await button(page, 'One time more').click();
  await expect(page.locator('.stepper .point-hand')).toHaveCount(0);
  await expect(page.locator('.stepper')).toContainText('4 times');
  await button(page, 'One time fewer').click();
  await button(page, 'Add move').click();
  await shot(page, 'tray');
  await expect(page.locator('.repeat-body [data-row]')).toHaveCount(1);
  await page.goto(fixture + 'lab-06');
  await enterMission(page);
  await expect(page.locator('.point-hand')).toHaveCount(1);
  await expect(page.locator('.block-row .point-hand')).toBeVisible();
  await page.locator('.block-name').first().click();
  await expect(page.locator('.block-row .point-hand')).toHaveCount(0);
  await expect(button(page, 'Swap')).toBeVisible();
  await shot(page, 'popup');
  await button(page, 'Move right').click();
  await button(page, 'Clear all').click();
  await shot(page, 'clear');
  const count = await page.locator('[data-row]').count();
  await button(page, 'No').click();
  await expect(page.locator('[data-row]')).toHaveCount(count);
  await button(page, 'Clear all').click();
  await button(page, 'Yes').click();
  await expect(page.locator('[data-row]')).toHaveCount(0);
});
test('a long narration holds the demo final pose and the card until end or Skip', async ({
  page,
}) => {
  await fakeVoice(page, true);
  await page.clock.install();
  await page.goto(fixture + 'lab-01');
  await button(page, 'Read aloud').click();
  await button(page, "Let's go!").click();
  await expect(page.locator('.mission-card h1')).toBeVisible();
  await expect(page.locator('.show-me')).toHaveCount(0);
  await page.evaluate(() => document.dispatchEvent(new Event('finish-speech')));
  await expect(page.locator('.show-me')).toBeVisible();
  await page.clock.runFor(7400);
  await expect(page.locator('.show-me')).toBeVisible();
  const pose = await page
    .locator('.show-me canvas')
    .evaluate((n) => (n as HTMLCanvasElement).toDataURL());
  await page.clock.runFor(1200);
  expect(
    await page
      .locator('.show-me canvas')
      .evaluate((n) => (n as HTMLCanvasElement).toDataURL()),
  ).toBe(pose);
  await page.evaluate(() => document.dispatchEvent(new Event('finish-speech')));
  await expect(page.locator('.instant-player')).toBeVisible();
  await page.goto(fixture + 'lab-01');
  await button(page, "Let's go!").click();
  await page.clock.runFor(1000);
  await button(page, 'Skip demo').click();
  await expect(page.locator('.instant-player')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute(
    'data-voice-cancelled',
    'true',
  );
});

test('the opening waits for the local voice and Skip goes straight to the sky', async ({
  page,
}) => {
  await fakeVoice(page, true);
  await page.clock.install();
  await firstOpening(page);
  await page.clock.runFor(11000);
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '1');
  await button(page, 'Continue').click();
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '1');
  await page.evaluate(() => document.dispatchEvent(new Event('finish-speech')));
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '2');
  await page.clock.runFor(650);
  await button(page, 'Skip').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-voice-cancelled',
    'true',
  );
  await expect(page.locator('.atlas-sky')).toBeVisible();
});
test('the first tray hand is remembered and long-press can still reorder mission tiles', async ({
  page,
}) => {
  await fakeVoice(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seedLab(page);
  await page.locator('[data-level=lab-03] button').click();
  await enterMission(page);
  const hand = page.locator('.palette .point-hand');
  await expect(hand).toBeVisible();
  await expect(hand).toHaveCSS('animation-name', 'none');
  await button(page, 'Add move').click();
  await expect(hand).toHaveCount(0);
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open('codeforge');
          request.onsuccess = () => resolve(request.result);
          request.onerror = () =>
            reject(request.error ?? Error('Opening settings failed'));
        });
        try {
          return await new Promise<boolean>((resolve, reject) => {
            const tx = db.transaction(['profiles', 'settings']);
            const profile = tx.objectStore('profiles').openCursor();
            let seen = false;
            profile.onsuccess = () => {
              if (!profile.result) return;
              const tips = tx
                .objectStore('settings')
                .get([profile.result.primaryKey, 'editorTips']);
              tips.onsuccess = () => {
                seen =
                  typeof tips.result === 'string' &&
                  tips.result.split(',').includes('tray');
              };
            };
            tx.oncomplete = () => resolve(seen);
            tx.onabort = () =>
              reject(tx.error ?? Error('Reading settings failed'));
          });
        } finally {
          db.close();
        }
      }),
    )
    .toBe(true);
  await page.reload();
  await button(page, 'Play').click();
  await button(page, 'Forge Lab').click();
  await page.locator('[data-level=lab-03] button').click();
  await enterMission(page);
  await expect(hand).toHaveCount(0);
  await button(page, 'Add move').click();
  await button(page, 'Add wave').click();
  const row = page.locator('[data-row]'),
    last = await row.last().boundingBox();
  await page.mouse.move(last!.x + 10, last!.y + 12);
  await page.mouse.down();
  await expect(page.locator('.block-tree')).toHaveClass(/dragging/);
  const trash = await page.locator('.drag-trash').boundingBox();
  const footer = await page.locator('.transport').boundingBox();
  expect(trash!.y).toBeGreaterThanOrEqual(footer!.y);
  const first = await row.first().boundingBox();
  await page.mouse.move(first!.x + 12, first!.y + 3, { steps: 5 });
  await page.mouse.up();
  await expect(row.first()).toHaveAttribute('data-kind', 'wave');
});

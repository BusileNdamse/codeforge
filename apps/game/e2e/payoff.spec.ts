import { fakeVoice } from './reach-support';
import { enterMission } from './enter-mission';
import { auditHeldScene, advanceTo, holdClock } from './playback-support';
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { awakeningLab } from '@codeforge/content';
import {
  button,
  mapAction,
  openMap,
  brief,
  start,
  executeSolution,
  discoveriesBeforeReward,
} from './region-support';
import { seedLab } from './save-support';
import { teach, train, quiz } from './payoff-support';
const audit = async (page: Page) =>
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('phone Play and dock lead to the next machine and earned-only field notes', async ({
  page,
}) => {
  await openMap(page);
  const next = page.getByRole('button', { name: 'Play 1' });
  await expect(next).toBeVisible();
  await expect(page.locator('.atlas-dock button')).toHaveCount(4);
  await button(page, 'Notes').click();
  await expect(page.locator('.proof-list li')).toHaveCount(5);
  await expect(page.locator('.proof-list b')).toHaveCount(5);
  await audit(page);
  await button(page, 'Map').click();
  await next.click();
  await start(page);
  await expect(button(page, 'wave')).toBeVisible();
});
test('Predict grades the final tile on incomplete plans and pays once across replays', async ({
  page,
}) => {
  await seedLab(page, ['lab-04']);
  await brief(page, 3);
  await start(page);
  await expect(button(page, 'Guess')).toHaveAttribute('aria-pressed', 'false');
  await button(page, 'Guess').click();
  await button(page, 'Add move').click();
  await button(page, 'GO').click();
  await expect(page.getByText('Where will I stop? Tap a tile!')).toBeVisible();
  await audit(page);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(
    page.getByText('You read my plan like a computer!'),
  ).toBeVisible();
  await expect(page.locator('.predicted-tile')).toHaveAttribute(
    'aria-label',
    'Prediction: column 2, row 1',
  );
  for (const [tile, answer] of [
    ['1,1', 'Let’s see where I really went!'],
    ['2,1', 'You read my plan like a computer!'],
  ] as const) {
    await button(page, 'GO').click();
    const cell = button(page, tile);
    await expect(cell).toHaveAccessibleDescription(
      'Column ' + tile[0] + ', row 1',
    );
    await cell.click();
    await expect(page.getByText(answer)).toBeVisible();
  }
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s bay');
  await expect(page.locator('.wallet')).toHaveAccessibleName(/12 crystals/);
  await button(page, 'Bolt’s brain').click();
  await button(page, 'Notes').click();
  await expect(page.locator('.proof-list')).toContainText(
    '1 correct prediction.',
  );
  await openMap(page);
  await brief(page, 3);
  await start(page);
  await expect(button(page, 'Guess')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/Want to guess where/)).toHaveCount(0);
});
for (const i of [5, 8, 11])
  test(
    'Glitch edits ' + awakeningLab[i]!.id + ' and goes into a jar',
    async ({ page }) => {
      await page.clock.install();
      const level = awakeningLab[i]!;
      await seedLab(page, [level.id]);
      await brief(page, i);
      await expect(button(page, "Let's go!")).toBeVisible();
      await holdClock(page);
      await enterMission(page);
      await expect(page.locator('.glitch-plan li')).toHaveText(
        level.referenceSolution
          .split('\n')
          .map((line) => line.replace('()', '').replace(/_/g, ' ')),
      );
      await page.clock.runFor(1350);
      await expect(page.locator('[data-glitch=changed] li')).toHaveText(
        level
          .starterSource!.split('\n')
          .map((line) => line.replace('()', '').replace(/_/g, ' ')),
      );
      if (i === 5)
        await auditHeldScene(page, page.locator('[data-glitch=changed]'));
      await page.clock.resume();
      await expect(page.locator('.hiding-glitch')).toBeAttached();
      await holdClock(page);
      await executeSolution(page, i);
      await advanceTo(
        page,
        page.getByText('Bug caught!', { exact: true }),
        13000,
      );
      await page.clock.resume();
      await discoveriesBeforeReward(page);
      await button(page, 'Map').click();
      await mapAction(page, 'Bolt’s bay');
      await button(page, 'Skills').click();
      await page.locator('summary').filter({ hasText: 'Bugs caught' }).click();
      await expect(
        page.getByRole('img', { name: 'Caught Glitch in ' + level.id }),
      ).toBeAttached();
    },
  );
test('the boss teaches from actual labels and exports the child’s winning plan and certificate', async ({
  page,
}) => {
  test.setTimeout(100000);
  await page.clock.install();
  await page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(readonly text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [{ lang: 'en-ZA', localService: true }],
        speak: (phrase: SpeechSynthesisUtterance) => {
          if (document.querySelector('[data-lesson="guess"]'))
            document.documentElement.dataset.spoken =
              (document.documentElement.dataset.spoken ?? '') +
              '|' +
              phrase.text;
          phrase.onend?.call(phrase, new Event('end') as SpeechSynthesisEvent);
        },
        cancel: () => {},
      },
    });
  });
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await executeSolution(page, 12, 'wave()\n');
  await expect(button(page, 'Collect card')).toBeVisible({ timeout: 20000 });
  await holdClock(page);
  await button(page, 'Collect card').click();
  await advanceTo(page, page.locator('[data-ending="0"]'));
  await expect(page.locator('[data-ending="0"] h1')).toHaveCSS(
    'hyphens',
    'none',
  );
  await auditHeldScene(page, page.locator('[data-ending="0"]'));
  await page.clock.resume();
  await button(page, 'Next moment').click();
  await expect(page.locator('[data-ending="1"]')).toContainText(
    'Nobody told me!',
  );
  await button(page, 'Next moment').click();
  await advanceTo(page, page.locator('[data-lesson=intro] h1'));
  await auditHeldScene(page, page.locator('[data-lesson=intro]'));
  await teach(page, async (stage) => {
    if (stage.endsWith('-guess')) await page.clock.runFor(550);
  });
  await expect(page.locator('html')).toHaveAttribute(
    'data-spoken',
    '|Snack!|Not a snack!|Not yellow... not a snack?|Snack!|Not a snack!|Snack!',
  );
  await expect(page.locator('[data-ending="3"]')).toBeVisible();
  await button(page, 'Next moment').click();
  await expect(page.locator('[data-ending="4"]')).toContainText('Loop Canyon');
  await button(page, 'Continue').click();
  await page.clock.resume();
  await expect(page.locator('.proof-list')).toContainText('17 instructions');
  await expect(page.locator('.proof-list')).toContainText('7 examples');
  await audit(page);
  const file = page.waitForEvent('download');
  await button(page, 'Lab code').click();
  const download = await file;
  expect(download.suggestedFilename()).toBe('bolt_lab.py');
  expect(await readFile(await download.path(), 'utf8')).toContain(
    '# Your program\nwave()\n' + awakeningLab[12]!.referenceSolution,
  );
  // An earned certificate must also export when the idle PNG encoder never runs.
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toBlob = () => {};
  });
  await button(page, 'Certificate').click();
  await expect(button(page, 'Save image')).toBeEnabled();
  await audit(page);
  const png = page.waitForEvent('download');
  await button(page, 'Save image').click();
  const image = await png;
  expect((await readFile(await image.path())).subarray(1, 4).toString()).toBe(
    'PNG',
  );
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: ({ files }: { files: File[] }) =>
        files.length === 1 && files[0]?.type === 'image/png',
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: ({ files }: { files: File[] }) => {
        document.documentElement.dataset.shared = files[0]?.name;
        return Promise.resolve();
      },
    });
  });
  await button(page, 'Back to skills').click();
  await button(page, 'Certificate').click();
  await button(page, 'Share').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-shared',
    'codeforge-certificate.png',
  );
  await button(page, 'Back to skills').click();
  await button(page, 'Continue to reward').click();
  await button(page, 'Map').click();
  await mapAction(page, 'Bolt’s bay');
  await button(page, 'Real robots').click();
  await button(page, 'Face recognition').click();
  await expect(page.locator('[data-card=faces]')).toContainText(
    'More varied examples',
  );
  await openMap(page);
  await mapAction(page, 'Bolt’s brain');
  await page
    .getByRole('button', { name: /Learning Learning Peaks.*First spark/ })
    .click();
  await page.locator('summary').filter({ hasText: 'See more' }).click();
  await button(page, 'Teach Bolt again').click();
  await button(page, 'Start teaching').click();
  await train(page, true);
  await quiz(page, false, true);
  await expect(page.getByText(/only as good as my examples/)).toBeVisible();
  await button(page, 'Teach again').click();
  await train(page);
});

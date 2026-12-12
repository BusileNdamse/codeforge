import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { openMap } from './region-support';
import { enterMission } from './enter-mission';
import { fakeVoice, layoutFonts } from './reach-support';
import { splitWords } from './control-labels';
import { layoutViewports } from './layout-sizes';
const fixture = 'http://127.0.0.1:5179/e2e/fixtures/mission.html?id=';
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
async function capture(page: Page, folder: string, name: string) {
  if (process.env.CODEFORGE_FACTORY_CAPTURE)
    await page.screenshot({
      path: '../../evidence/step-17a/' + folder + '/' + name + '.png',
    });
}
for (const [width, height] of layoutViewports)
  for (const size of ['normal', 'extra'])
    test(
      'Factory notebook taps and playback ' + width + '×' + height + ' ' + size,
      async ({ page }, info) => {
        await layoutFonts(page, info.project.name === 'wide-font');
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(fixture + 'factory-01');
        await expect(
          page.locator('.mission-pattern .made-badge [data-icon=notebook]'),
        ).toHaveCount(1);
        await enterMission(page);
        await page.evaluate((s) => {
          document.documentElement.dataset.textSize = s;
        }, size);
        await page.evaluate(() => document.fonts.ready.then(() => true));
        const folder = width + '-' + size;
        await button(page, 'Make a block').click();
        const naming = page.getByRole('dialog', { name: 'Name your new move' });
        const choices = naming.locator('.name-choices button');
        await expect(choices).toHaveCount(3);
        await expect(choices.locator('[data-icon=notebook]')).toHaveCount(3);
        await expect(choices.locator('.move-sketch')).toHaveCount(3);
        const sheetWords =
          (await naming.innerText()).trim().split(/\s+/).length -
          (await choices.count());
        expect(sheetWords).toBeLessThanOrEqual(11);
        expect(await splitWords(page)).toEqual([]);
        await expect(naming.locator('canvas')).toHaveAttribute(
          'data-paused',
          'true',
        );
        const audit =
          (width === 360 && size === 'extra') ||
          ([390, 1280].includes(width) && size === 'normal');
        if (audit)
          expect(
            (await new AxeBuilder({ page }).analyze()).violations.map(
              (v) => v.id,
            ),
          ).toEqual([]);
        await naming.getByRole('button', { name: 'dance' }).click();
        await capture(page, folder, 'name');
        await naming.getByRole('button', { name: 'Make it!' }).click();
        const editor = page.locator('[data-workbench=dance]');
        await expect(editor).toBeVisible();
        await expect(button(page, 'Use dance')).toBeDisabled();
        for (const command of ['move', 'turn_left'])
          await editor.locator('.palette [data-kind=' + command + ']').click();
        await expect(editor.locator('.book-heading')).toContainText(
          'Inside dance',
        );
        await expect(editor.locator('.tray-destination')).toHaveText(
          'Adding to dance',
        );
        await expect(editor.locator('.tray-destination')).toBeInViewport({
          ratio: 1,
        });
        expect(
          await editor
            .locator('.palette')
            .evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
        await expect(editor.locator('.folded-plan')).toHaveText(
          'Plan · 0 blocks',
        );
        await expect(editor.locator('.finish-block .point-hand')).toHaveCount(
          1,
        );
        await expect(editor.locator('.point-hand')).toHaveCount(1);
        expect(await splitWords(page)).toEqual([]);
        if (audit)
          expect(
            (await new AxeBuilder({ page }).analyze()).violations.map(
              (v) => v.id,
            ),
          ).toEqual([]);
        await capture(page, folder, 'workbench');
        await button(page, 'Done').click();
        await button(page, 'Use dance').click();
        await button(page, 'Edit dance').click();
        await expect(editor.locator('.folded-plan')).toHaveText(
          'Plan · 1 block',
        );
        await editor.locator('.palette [data-kind=wave]').click();
        await expect(editor.locator('.finish-block .point-hand')).toHaveCount(
          0,
        );
        await button(page, 'Done').click();
        await expect(page.locator('.plan-lane [data-kind=call]')).toHaveCount(
          1,
        );
        await expect(button(page, 'GO')).toBeInViewport({ ratio: 1 });
        expect(await splitWords(page)).toEqual([]);
        for (const selector of [
          '.definitions button',
          '.palette [data-made-call]',
          '.plan-lane [data-kind=call]',
        ]) {
          await expect(
            page.locator(selector).locator('[data-icon=notebook]'),
          ).toHaveCount(1);
          await expect(
            page.locator(selector).locator('[data-icon=eye]'),
          ).toHaveCount(0);
        }
        await expect(
          button(page, 'Edit dance').locator('[data-icon=pencil]'),
        ).toHaveCount(1);
        await expect(button(page, 'Guess')).toHaveCount(0);
        await capture(page, folder, 'plan');
        await button(page, 'Make a block').click();
        await expect(
          naming.getByRole('button', { name: 'dance' }),
        ).toBeDisabled();
        await expect(
          naming.getByRole('button', { name: 'twirl' }),
        ).toHaveAttribute('aria-pressed', 'true');
        await naming.getByRole('button', { name: 'Close' }).click();
        await button(page, 'Settings').click();
        await page.getByRole('switch', { name: /Python/ }).click();
        await expect(page.locator('.mission-python code')).toHaveText([
          'def dance():',
          '    move()',
          '    turn_left()',
          '    wave()',
          'dance()',
        ]);
        await expect(
          page.locator('.python-key [data-icon=notebook]'),
        ).toHaveCount(1);
        await capture(page, folder, 'python');
        await page
          .locator('.mission-python')
          .getByRole('button', { name: 'Close' })
          .click();
        await button(page, 'Step').click();
        await expect(page.locator('.playing-workbench')).toBeVisible();
        await button(page, 'Step').click();
        const notebook = page.locator('.playing-workbench');
        await expect(notebook).toBeVisible();
        await expect(notebook.locator('[aria-current=step]')).toHaveCount(1);
        await expect(page.locator('[data-kind=call]')).toHaveAttribute(
          'aria-current',
          'step',
        );
        await expect(notebook.locator('[data-icon=notebook]')).toHaveCount(1);
        await capture(page, folder, 'playback');
        if (audit)
          expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
            [],
          );
      },
    );
test('Factory execution samples active notebook paint at 4x CPU', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(fixture + 'factory-04&solution=1');
  await enterMission(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await button(page, 'GO').click();
  await expect(page.locator('.playing-workbench')).toBeVisible();
  const fps = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let start = 0,
          frames = 0;
        const sample = (t: number) => {
          if (!start) start = t;
          else frames++;
          if (t - start >= 700) resolve((frames * 1000) / (t - start));
          else requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }),
  );
  console.log('FACTORY_FPS', fps);
  expect(fps).toBeGreaterThanOrEqual(30);
});

async function seedGroveWin(page: Page) {
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const q = indexedDB.open('codeforge');
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error ?? Error('Database open failed'));
    });
    const tx = db.transaction(['profiles', 'progress'], 'readwrite'),
      profiles = tx.objectStore('profiles').getAllKeys();
    profiles.onsuccess = () => {
      tx.objectStore('progress').put({
        profileId: profiles.result[0],
        levelId: 'grove-boss',
        bestStars: 3,
        firstSize: 5,
        bestSize: 5,
        hintsUsedOnBest: 0,
        firstSolvedAt: 1,
        solvedAt: 1,
      });
    };
    await new Promise<void>((ok, fail) => {
      tx.oncomplete = () => ok();
      tx.onabort = () => fail(tx.error ?? Error('Seed transaction failed'));
    });
    db.close();
  });
}
test('Factory sky gate, four machine stops and campaign save', async ({
  page,
}) => {
  await fakeVoice(page);
  const preview = 'http://127.0.0.1:5179/';
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap(page, preview);
  const sky = () => button(page, 'Sky map').click();
  const island = page.getByRole('button', { name: /Automation Factory/ });
  await sky();
  await expect(island).toBeDisabled();
  await seedGroveWin(page);
  await openMap(page, preview);
  await sky();
  await island.click();
  await expect(page.locator('.factory-stop')).toHaveCount(4);
  const file = page.waitForEvent('download');
  await button(page, 'Factory file').click();
  const kit = await file;
  expect(kit.suggestedFilename()).toBe('bolt_factory.py');
  if (process.env.CODEFORGE_FACTORY_CAPTURE)
    await kit.saveAs('../../evidence/step-17a/bolt_factory.py');
  await expect(page.locator('[data-level=factory-02]')).toBeDisabled();
  await page.locator('[data-level=factory-01]').click();
  await enterMission(page);
  await button(page, 'Make a block').click();
  const naming = page.getByRole('dialog', { name: 'Name your new move' });
  await button(page, 'Type my own name').click();
  await expect(naming.getByLabel('Block name')).toBeFocused();
  await naming.getByLabel('Block name').fill('move');
  await naming.getByRole('button', { name: 'Make it!' }).click();
  await expect(naming.getByRole('alert')).toContainText('Pick another');
  await naming.getByRole('button', { name: 'dance' }).click();
  await naming.getByRole('button', { name: 'Make it!' }).click();
  for (const action of ['move', 'turn_left', 'wave'])
    await page.locator('.palette [data-kind=' + action + ']').click();
  await button(page, 'Done').click();
  await button(page, 'Use dance').click();
  await expect(button(page, 'Guess')).toHaveCount(0);
  await button(page, 'GO').click();
  await expect(page.locator('.playing-workbench')).toBeVisible();
  await expect(page.locator('#win-title')).toBeVisible({ timeout: 20000 });
  await button(page, 'Next').click();
  await expect(page.getByRole('heading', { name: 'Again!' })).toBeVisible();
  await enterMission(page);
  await button(page, 'Make a block').click();
  await button(page, 'hop').click();
  await button(page, 'Make it!').click();
  for (const action of ['move', 'move', 'pick_up'])
    await page.locator('.palette [data-kind=' + action + ']').click();
  await expect(page.locator('.finish-block .point-hand')).toHaveCount(0);
  await button(page, 'Done').click();
  await button(page, 'Use hop').click();
  await page.locator('.palette [data-kind=turn_right]').click();
  await button(page, 'Use hop').click();
  await button(page, 'Guess').click();
  await expect(button(page, 'Guess')).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'GO').click();
  await button(page, '2,2').click();
  await expect(page.locator('.playing-workbench')).toBeVisible();
  await expect(page.locator('#win-title')).toBeVisible({ timeout: 20000 });
});
test('Factory Python rejects a recursive block and reopens its editable body', async ({
  page,
}) => {
  await page.goto(fixture + 'factory-01&solution=1');
  await enterMission(page);
  await button(page, 'Settings').click();
  await page.getByRole('switch', { name: /Python/ }).click();
  await button(page, 'Edit Python').click();
  const input = page.locator('textarea');
  await input.fill('def dance():\n    dance()\ndance()');
  await button(page, 'GO').click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: "A block can't use itself yet." }),
  ).toBeVisible();
  await input.fill(
    'def dance():\n    move()\n    turn_left()\n    wave()\ndance()',
  );
  await button(page, 'Blocks').click();
  await page.locator('.mission-python .python-line').nth(1).click();
  await page
    .locator('.mission-python')
    .getByRole('button', { name: 'Close' })
    .click();
  await expect(
    page.locator('[data-workbench=dance] [data-kind=move][aria-selected=true]'),
  ).toBeVisible();
});

test('production keeps Factory locked after the Grove boss', async ({
  page,
}) => {
  await openMap(page);
  await seedGroveWin(page);
  await openMap(page);
  await button(page, 'Sky map').click();
  await expect(
    page.getByRole('button', { name: /Automation Factory/ }),
  ).toBeDisabled();
  await expect(page.locator('.factory-floor')).toHaveCount(0);
});

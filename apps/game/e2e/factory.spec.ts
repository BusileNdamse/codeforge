import {
  automationFactory,
  factoryPractice,
} from '@codeforge/content/automation-factory';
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

async function seedGroveWin(page: Page, machines: string[] = []) {
  await page.evaluate(async (machines) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const q = indexedDB.open('codeforge');
      q.onsuccess = () => resolve(q.result);
      q.onerror = () => reject(q.error ?? Error('Database open failed'));
    });
    const tx = db.transaction(['profiles', 'progress'], 'readwrite'),
      profiles = tx.objectStore('profiles').getAllKeys();
    profiles.onsuccess = () => {
      for (const levelId of ['grove-boss', ...machines])
        tx.objectStore('progress').put({
          profileId: profiles.result[0],
          levelId,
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
  }, machines);
}
test('Factory sky gate, thirteen machine stops and campaign save', async ({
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
  await button(page, 'Skip opening').click();
  await expect(page.locator('.factory-stop')).toHaveCount(13);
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

test('production opens Factory after the Grove boss', async ({ page }) => {
  await openMap(page);
  await seedGroveWin(page);
  await openMap(page);
  await button(page, 'Sky map').click();
  await expect(
    page.getByRole('button', { name: /Automation Factory/ }),
  ).toBeEnabled();
  await page.getByRole('button', { name: /Automation Factory/ }).click();
  await button(page, 'Skip opening').click();
  await expect(page.locator('.factory-stop')).toHaveCount(13);
});

test('Factory notebook number slot is authored, adjusted, and bound in playback', async ({
  page,
}, info) => {
  await layoutFonts(page, info.project.name === 'wide-font');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(fixture + 'factory-10');
  await enterMission(page);
  const shot = async (name: string) => {
    if (process.env.CODEFORGE_FACTORY_CAPTURE)
      await page.screenshot({
        path: '../../evidence/step-17b/' + name + '.png',
      });
  };
  await button(page, 'Make a block').click();
  await button(page, 'Make it!').click();
  await button(page, 'Add a number slot').click();
  await expect(page.getByRole('dialog')).toContainText('how_many');
  await shot('add-slot');
  await button(page, 'Make it!').click();
  await button(page, 'Add repeat').click();
  await page.locator('.palette [data-kind=move]').click();
  await button(page, 'steps').click();
  await expect(button(page, 'steps')).toHaveAttribute('aria-pressed', 'true');
  await shot('repeat-slot');
  await button(page, 'Done').click();
  await button(page, 'Use walk').click();
  const arg = page.getByRole('group', { name: 'Number on this use' });
  await arg
    .getByRole('button', { name: 'One time more' })
    .click({ clickCount: 1 });
  await arg.getByRole('button', { name: 'One time more' }).click();
  await expect(arg.locator('output')).toHaveText('3');
  await page.locator('.palette [data-kind=wave]').click();
  await shot('walk-three');
  await button(page, 'Settings').click();
  await page.getByRole('switch', { name: /Python/ }).click();
  await expect(page.locator('.mission-python code')).toHaveText([
    'def walk(steps):',
    '    for i in range(steps):',
    '        move()',
    'walk(3)',
    'wave()',
  ]);
  await shot('python');
  await page
    .locator('.mission-python')
    .getByRole('button', { name: 'Close' })
    .click();
  await button(page, 'Step').click();
  await expect(page.locator('.playing-workbench')).toContainText('steps = 3');
  await shot('playback');
  expect(await splitWords(page)).toEqual([]);
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.flatMap((v) =>
      v.nodes.map((n) => [v.id, n.target, n.failureSummary]),
    ),
  ).toEqual([]);
});

test('Factory boss restarts two worlds, earns the arm, and returns to the repaired control room', async ({
  page,
}, info) => {
  test.setTimeout(120000);
  await layoutFonts(page, info.project.name === 'wide-font');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fakeVoice(page);
  await openMap(page);
  const boss = automationFactory[12]!;
  await seedGroveWin(
    page,
    automationFactory.slice(0, 12).map((l) => l.id),
  );
  await openMap(page);
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Automation Factory/ }).click();
  const shot = async (name: string) => {
    if (process.env.CODEFORGE_FACTORY_CAPTURE)
      await page.screenshot({
        path: '../../evidence/step-17b/' + name + '.png',
      });
  };
  await expect(page.locator('.factory-story')).toContainText('assembly lines');
  await shot('opening');
  await button(page, 'Skip opening').click();
  await expect(page.locator('.factory-stop[data-repaired=true]')).toHaveCount(
    12,
  );
  await shot('machines');
  await page.locator('[data-level=factory-boss]').click();
  await enterMission(page);
  await button(page, 'Settings').click();
  await page.getByRole('switch', { name: /Python/ }).click();
  await button(page, 'Edit Python').click();
  await page.locator('textarea').fill(boss.referenceSolution);
  // Keep the final narration active so Skip stays on screen for layout checks.
  await page.evaluate(() => {
    const voice = window.speechSynthesis;
    const speak = voice.speak.bind(voice);
    voice.speak = (line) => {
      if (!document.querySelector('#win-title')) speak(line);
    };
  });
  await button(page, 'GO').click();
  await expect(page.locator('#win-title')).toBeVisible({ timeout: 60000 });
  await expect(page.getByText('Tool arm', { exact: true })).toBeVisible();
  await expect(page.locator('.success-overlay .skip-reading')).toBeVisible();
  await shot('tool-arm');
  if (process.env.CODEFORGE_FACTORY_WIN_CAPTURE) {
    for (const [width, height, size] of [
      [390, 844, 'normal'],
      [360, 640, 'extra'],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.locator('html').evaluate((root, value) => {
        root.dataset.textSize = value;
      }, size);
      await expect(
        page.locator('.success-overlay .skip-reading'),
      ).toBeVisible();
      await page.screenshot({
        path:
          '../../evidence/step-17b1/' +
          process.env.CODEFORGE_FACTORY_WIN_CAPTURE +
          '-' +
          width +
          '.png',
      });
    }
  }
  await button(page, 'Skip').click();
  await button(page, 'Next').click();
  await expect(page.locator('.factory-story')).toContainText(
    'I can teach myself new moves!',
  );
  await shot('ending');
  await button(page, 'Next').click();
  await expect(page.locator('[data-level=factory-boss]')).toHaveAttribute(
    'data-repaired',
    'true',
  );
});

test('Factory boss practice offers a second job and returns to the child’s original plan', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openMap(page);
  await seedGroveWin(
    page,
    automationFactory.slice(0, 12).map((level) => level.id),
  );
  await openMap(page);
  await button(page, 'Sky map').click();
  await page.getByRole('button', { name: /Automation Factory/ }).click();
  await button(page, 'Skip opening').click();
  await page.locator('[data-level=factory-boss]').click();
  await enterMission(page);
  for (let i = 0; i < 3; i++) {
    await page.locator('.palette [data-kind=wave]').click();
    await button(page, 'GO').click();
    if (i < 2) await button(page, 'Try again').click();
  }
  await button(page, 'Try an easier one').click();
  for (const part of factoryPractice.filter((level) => level.order === 13)) {
    await expect(
      page.getByRole('heading', { name: part.messages!.title! }),
    ).toBeVisible();
    await enterMission(page);
    const editPython = button(page, 'Edit Python');
    if (!(await editPython.isVisible())) {
      await button(page, 'Settings').click();
      await page.getByRole('switch', { name: /Python/ }).click();
    }
    await editPython.click();
    await page.locator('textarea:visible').fill(part.referenceSolution);
    await button(page, 'GO').click();
    await expect(page.locator('#win-title')).toHaveText('Great practice!', {
      timeout: 20000,
    });
    const go = button(
      page,
      part.id === 'factory-boss-small' ? 'Try part 2' : 'Next',
    );
    await expect(go).toBeFocused();
    await expect(button(page, 'Return to full mission')).toBeVisible();
    await go.click();
  }
  await expect(
    page.locator('.mission-shell:visible [role=treeitem]'),
  ).toHaveCount(3);
});

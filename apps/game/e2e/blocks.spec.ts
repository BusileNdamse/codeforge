import { openMap, brief, start, solve } from './region-support';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWorkshop } from './workshop-support';
const button = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true });
async function fresh(page: Page) {
  await openWorkshop(page, 'blocks');
  await button(page, 'Clear').click();
}
async function success(page: Page) {
  await button(page, 'Run').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'success',
  );
}
async function failure(page: Page) {
  await button(page, 'Add pick up').click();
  await button(page, 'Run').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'world_failure',
  );
}
test('palette taps build a corridor solution', async ({ page }) => {
  await fresh(page);
  await button(page, 'Add move').click();
  await button(page, 'Add move').click();
  await success(page);
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-bolt',
    '3,1,E',
  );
});
test('repeat holds three moves and its count can change before running', async ({
  page,
}) => {
  await fresh(page);
  await button(page, 'Add repeat').click();
  for (let i = 0; i < 3; i++) await button(page, 'Add move').click();
  await button(page, 'Decrease repeat count').click();
  await expect(
    page.getByRole('treeitem', { name: /^repeat 2 times/ }),
  ).toBeVisible();
  await expect(
    page.getByRole('group').getByRole('treeitem', { name: /^move,/ }),
  ).toHaveCount(3);
  await success(page);
});
test('keyboard edits move, delete, undo, redo and run blocks', async ({
  page,
}) => {
  await openWorkshop(page, 'blocks');
  // Move focus solely with Tab, including palette activation and tree entry.
  async function reach(target: ReturnType<Page['getByRole']>) {
    for (let i = 0; i < 90; i++) {
      if (await target.evaluate((el) => document.activeElement === el)) return;
      await page.keyboard.press('Tab');
    }
    throw new Error('Control was unreachable by keyboard');
  }
  await reach(button(page, 'Clear'));
  await page.keyboard.press('Enter');
  const add = button(page, 'Add move');
  await reach(add);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  const first = page.getByRole('treeitem').first();
  await reach(page.getByRole('treeitem').last());
  await page.keyboard.press('Alt+ArrowUp');
  await expect(first).toBeFocused();
  await page.keyboard.press('Delete');
  await expect(page.getByRole('treeitem')).toHaveCount(1);
  await page.keyboard.press('Control+z');
  await expect(page.getByRole('treeitem')).toHaveCount(2);
  await page.keyboard.press('Control+Shift+z');
  await expect(page.getByRole('treeitem')).toHaveCount(1);
  await page.keyboard.press('Control+z');
  await reach(button(page, 'Run'));
  await page.keyboard.press('Enter');
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'success',
  );
});
test.describe('touch handles', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  test('phone touch reorders a block and drags it to trash', async ({
    page,
    context,
  }) => {
    await fresh(page);
    await button(page, 'Add move').tap();
    await button(page, 'Add wave').tap();
    const cdp = await context.newCDPSession(page);
    async function drag(
      name: string,
      target: ReturnType<Page['locator']>,
      fraction: number,
    ) {
      await button(page, 'Drag ' + name).scrollIntoViewIfNeeded();
      const start = await button(page, 'Drag ' + name).boundingBox();
      if (!start) throw new Error('Drag endpoints missing');
      const x = start.x + start.width / 2,
        y = start.y + start.height / 2;
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x, y }],
      });
      const end = await target.boundingBox();
      if (!end) throw new Error('Missing drop target');
      const tx = end.x + end.width / 2,
        ty = end.y + end.height * fraction;
      for (let i = 1; i <= 8; i++)
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [
            { x: x + ((tx - x) * i) / 8, y: y + ((ty - y) * i) / 8 },
          ],
        });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
      });
    }
    await drag('wave', page.locator('[data-row]').first(), 0.1);
    await expect(page.getByRole('treeitem').first()).toHaveAccessibleName(
      /^wave,/,
    );
    await drag('wave', page.locator('.transport [data-trash]'), 0.5);
    await expect(page.getByRole('treeitem')).toHaveCount(1);
    await expect(page.getByRole('treeitem')).toHaveAccessibleName(/^move,/);
  });
});
test('running block has an execution marker and a failure keeps its bubble', async ({
  page,
}) => {
  await fresh(page);
  await page.getByLabel('Playback speed').selectOption('0.5');
  await button(page, 'Add move').click();
  await button(page, 'Add pick up').click();
  await button(page, 'Run').click();
  await expect(
    page
      .locator('[role=treeitem][aria-current=step] [data-icon=executing]')
      .first(),
  ).toBeVisible();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-outcome',
    'world_failure',
  );
  await expect(page.locator('.failed>.block-note')).toHaveText(
    'There’s nothing here for Bolt to pick up. Check the tile under Bolt.',
  );
  await button(page, 'Add wave').click();
  await expect(page.locator('.world-view')).toHaveAttribute(
    'data-frame-index',
    '0',
  );
  await expect(page.locator('.failed')).toHaveCount(0);
});
test('empty repeat gives a repair message and disables Run', async ({
  page,
}) => {
  await fresh(page);
  await button(page, 'Add repeat').click();
  await expect(
    page.getByText('Put some blocks inside this repeat.'),
  ).toBeVisible();
  await expect(button(page, 'Run')).toBeDisabled();
});
test('Python matches the built program and Text imports supported changes', async ({
  page,
}) => {
  await fresh(page);
  await button(page, 'Add repeat').click();
  await button(page, 'Add move').click();
  await button(page, 'Show Python').click();
  await expect(page.locator('.python-panel [data-line]')).toHaveCount(2);
  await expect(page.getByLabel('Generated Python')).toHaveValue(
    'for i in range(3):\n    move()\n',
  );
  await button(page, 'Text').click();
  await page.getByRole('textbox').fill('wave()\nmove()');
  await button(page, 'Blocks').click();
  await expect(page.getByRole('treeitem')).toHaveCount(2);
  await button(page, 'Text').click();
  await page.getByRole('textbox').fill('while True:\n    move()');
  await button(page, 'Blocks').click();
  await expect(
    page.getByText('This line needs blocks from a later region.'),
  ).toBeVisible();
  await expect(page.getByRole('textbox')).toBeEditable();
  await page
    .getByLabel('Practice world')
    .selectOption({ label: 'Battery hunt' });
  await button(page, 'Blocks').click();
  await expect(
    page.getByText('This world needs blocks from a later region'),
  ).toBeVisible();
});
test('axe finds no violations in Blocks idle or after failure', async ({
  page,
}) => {
  await fresh(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await button(page, 'Add repeat').click();
  await button(page, 'Add move').click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await button(page, 'Clear').click();
  await failure(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
test('Blocks solves a public mission offline after reload', async ({
  page,
  context,
}) => {
  await openMap(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller)
      await new Promise<void>((r) =>
        navigator.serviceWorker.addEventListener(
          'controllerchange',
          () => r(),
          { once: true },
        ),
      );
  });
  await context.setOffline(true);
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
});

test('keyboard handle lifts, chooses a gap and drops a block', async ({
  page,
}) => {
  await fresh(page);
  await button(page, 'Add move').click();
  await button(page, 'Add wave').click();
  await button(page, 'Drag move').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('treeitem').first()).toHaveAccessibleName(
    /^wave,/,
  );
});

test('mouse handle moves a command into another repeat', async ({ page }) => {
  await fresh(page);
  await button(page, 'Add move').click();
  await button(page, 'Add repeat').click();
  await button(page, 'Drag move').dragTo(page.locator('.repeat>.block-row'), {
    targetPosition: { x: 25, y: 25 },
  });
  await expect(
    page.getByRole('treeitem', { name: /^move,/ }),
  ).toHaveAccessibleName(/inside repeat 3 times/);
});

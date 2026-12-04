import { expect, type Page } from '@playwright/test';
import { button } from './region-support';
export type Capture = (name: string) => Promise<unknown>;
const noop: Capture = () => Promise.resolve();
export async function train(page: Page, wrong = false, shot: Capture = noop) {
  const scene = page.locator('[data-lesson]');
  await expect(scene).toHaveAttribute('data-lesson', 'train');
  for (const [i, label] of [true, false, true, wrong, false, false].entries()) {
    await expect(scene.getByRole('heading')).toHaveText(
      'Example ' + (i + 1) + ' of 6',
    );
    await expect(scene.getByRole('img', { name: /shaped/ })).toBeVisible();
    await shot('training-' + (i + 1));
    await button(page, label ? 'Snack' : 'Not a snack').click();
  }
  await expect(scene).toHaveAttribute('data-lesson', 'rule');
  await expect(scene).toContainText(
    wrong
      ? 'I think snacks are: yellow.'
      : 'I think snacks are: tube-shaped, yellow, with a lightning mark.',
  );
  await shot('learned-rule');
}
export async function quiz(
  page: Page,
  corrected: boolean,
  wrong = false,
  shot: Capture = noop,
) {
  const scene = page.locator('[data-lesson]');
  await button(page, 'Test my rule').click();
  for (let i = 0; i < 3; i++) {
    await expect(scene).toHaveAttribute('data-lesson', 'guess');
    const guessed = i === 0 || (i === 1 && wrong) || (i === 2 && corrected);
    await expect(scene.locator('.stage-bubble p').first()).toHaveText(
      guessed
        ? 'Snack!'
        : i === 2 && !wrong
          ? 'Not yellow... not a snack?'
          : 'Not a snack!',
    );
    const key = (corrected ? 'retest-' : 'test-') + (i + 1);
    await shot(key + '-guess');
    await button(page, 'Check guess').click();
    await expect(scene).toContainText(
      guessed === (i !== 1) ? 'I guessed right!' : 'Oops! My guess was wrong.',
    );
    await shot(key + '-reveal');
    await button(page, 'Continue').click();
  }
}
export async function teach(page: Page, shot: Capture = noop) {
  await expect(page.locator('[data-lesson]')).toHaveAttribute(
    'data-lesson',
    'intro',
  );
  await shot('lesson-intro');
  await button(page, 'Start teaching').click();
  await train(page, false, shot);
  await quiz(page, false, false, shot);
  await expect(page.locator('[data-lesson]')).toHaveAttribute(
    'data-lesson',
    'extra',
  );
  await shot('extra-example');
  await button(page, 'Snack').click();
  await expect(page.locator('.stage-bubble')).toContainText(
    'tube-shaped, with a lightning mark',
  );
  await shot('corrected-rule');
  await quiz(page, true, false, shot);
  await expect(page.locator('[data-lesson]')).toHaveAttribute(
    'data-lesson',
    'close',
  );
  await shot('learning-spark');
  await button(page, 'Keep my learning spark').click();
}

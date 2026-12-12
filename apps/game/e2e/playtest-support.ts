import { checkControlLabels } from './control-labels';
import { visibleWords } from './menu-words';
import { expect, type Page } from '@playwright/test';
import { button } from './region-support';
export async function answerGate(page: Page) {
  const question = page.getByLabel(/What is/);
  const match = (await page.locator('form label').innerText()).match(
    /(\d+) × (\d+)/,
  )!;
  await question.fill(String(Number(match[1]) * Number(match[2])));
  await button(page, 'Enter grown-up area').click();
}
export async function managePlayers(page: Page) {
  await button(page, 'Manage players').click();
  await answerGate(page);
  await expect(
    page.getByRole('heading', { name: 'Manage players' }),
  ).toBeVisible();
}
export async function gate(page: Page) {
  await answerGate(page);
  await expect(page.getByRole('table', { name: 'Regions' })).toBeVisible();
}
export async function quiz(
  page: Page,
  b = false,
  visit: (name: string) => Promise<void> = async () => {},
) {
  await button(page, 'Quiz for Bolt').click();
  const responses = [
    [b ? 'Tile B1' : 'Tile B3'],
    ['2. turn right'],
    [b ? 'turn left' : 'turn right', 'move', 'pick up'],
    [b ? 'turn_right()' : 'turn_left()'],
    [b ? '8' : '6'],
    ['It may miss the new battery'],
    [b ? 'move()' : 'turn_right()'],
    [b ? 'When it finds a battery' : 'When it reaches the glow'],
    ['Every use'],
    [b ? 'glide(4)' : '3'],
  ];
  for (const [i, buttons] of responses.entries()) {
    await expect(
      page.getByText('Quiz for Bolt · ' + (i + 1) + ' of 10'),
    ).toBeVisible();
    await noEmoji(page);
    await checkControlLabels(page);
    if (i === 0) {
      const bolt = button(page, 'Tile A2').getByRole('img', {
        name: 'Bolt facing right',
      });
      await expect(bolt).toBeVisible();
      await expect(bolt).toHaveCSS('width', '40px');
      await expect(bolt).toHaveCSS('height', '40px');
    }
    for (const tile of await page
      .locator('.quiz-options button,.picture-grid button')
      .all()) {
      const size = await tile.boundingBox();
      expect(size?.height).toBeGreaterThanOrEqual(56);
      expect(size?.width).toBeGreaterThanOrEqual(56);
    }
    const question = await page.locator('.quiz-scene h1').innerText();
    const choices = await page
      .locator('.quiz-options button, .picture-grid button')
      .allInnerTexts();
    const words =
      [question, ...choices].join(' ').match(/[\p{L}]+(?:[’'-][\p{L}]+)*/gu) ??
      [];
    expect(words.length, question).toBeLessThanOrEqual(30);
    const screenWords = await visibleWords(page, [], false, true);
    expect(screenWords.length, screenWords.join(' ')).toBeLessThanOrEqual(30);
    console.log(
      'QUIZ_WORDS',
      b ? 'B' : 'A',
      i + 1,
      words.length,
      screenWords.length,
    );
    await visit('quiz-' + (i + 1));
    for (const label of buttons) await button(page, label).click();
  }
  await expect(
    page.getByRole('heading', { name: 'Quiz finisher' }),
  ).toBeVisible();
  await noEmoji(page);
  await visit('badge');
  await button(page, 'Continue').click();
}
export async function noEmoji(page: Page) {
  expect(await page.locator('body').innerText()).not.toMatch(
    /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3\u2190-\u21FF]/u,
  );
}

// Check text as capture journeys navigate between screens, including transient interludes.
declare global {
  interface Window {
    recordEmoji: (text: string) => Promise<void>;
  }
}
export async function watchScreenText(page: Page) {
  const findings = new Set<string>();
  await page.exposeFunction('recordEmoji', (value: string) => {
    findings.add(value);
  });
  await page.addInitScript(() => {
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const symbol = document.body?.innerText.match(
          /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3\u2190-\u21FF]/u,
        );
        if (symbol) void window.recordEmoji(document.title + ' ' + symbol[0]);
      });
    });
    observer.observe(document, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  return () => expect([...findings]).toEqual([]);
}

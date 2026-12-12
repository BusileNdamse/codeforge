import { fakeVoice } from './reach-support';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile, readdir } from 'node:fs/promises';
import { button, mapAction, brief, start, solve } from './region-support';
import { firstOpening } from './hook-support';
import { seedLab } from './save-support';
import { gate, quiz, noEmoji } from './playtest-support';
import type { Saves } from '../src/save/saves';
// ISO timestamps are reserved for machine fields. Human labels can use a written month.
const numericDate =
  /\b(?:\d{1,2}\/\d{1,2}\b|\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}|\d{4}[-/.]\d{1,2}[-/.]\d{1,2})(?!\d)/;
type Results = Awaited<ReturnType<Saves['results']>>;
test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test.use({
  baseURL: 'https://127.0.0.1:4174',
  ignoreHTTPSErrors: true,
  launchOptions: { args: ['--ignore-certificate-errors'] },
  viewport: { width: 390, height: 844 },
});
test('HTTPS local playtest, gate, sound, copy, feedback, exports and private static requests', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(95000);
  const bad: string[] = [],
    violations: string[] = [];
  const files = new Set([
    '/',
    ...(await readdir('dist'))
      .filter((n) => n !== 'assets' && n !== '_headers')
      .map((n) => '/' + n),
    ...(await readdir('dist/assets')).map((n) => '/assets/' + n),
  ]);
  context.on('request', (req) => {
    const u = new URL(req.url());
    if (
      u.origin !== baseURL ||
      req.method() !== 'GET' ||
      u.search ||
      !files.has(u.pathname)
    )
      bad.push(req.method() + ' ' + req.url());
  });
  page.on('console', (msg) => {
    if (/Content Security Policy|violates.*directive/i.test(msg.text()))
      violations.push(msg.text());
  });
  const audit = async () => {
    await expect(page.locator('.playtest h1')).toBeVisible();
    await noEmoji(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  };
  await firstOpening(page);
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await button(page, 'Play 1').click();
  await quiz(page, false, async () => audit());
  await start(page);
  await button(page, 'wave').click();
  await button(page, 'Map').click();
  await mapAction(page, "Tell us how it's going");
  await audit();
  await button(page, 'Happy').click();
  await page.getByRole('textbox').fill('The train was fun');
  await button(page, 'Save feedback').click();
  await mapAction(page, 'Grown-up area');
  await audit();
  await page.getByLabel(/What is/).fill('0');
  await button(page, 'Enter grown-up area').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await gate(page);
  await audit();
  await expect(page.getByRole('table', { name: 'Feedback' })).toContainText(
    'The train was fun',
  );
  await expect(
    page.getByRole('table', { name: 'Skills checks' }),
  ).toContainText('10 / 10');
  expect(await page.locator('main').innerText()).not.toMatch(numericDate);
  await button(page, 'Device check').click();
  await audit();
  await button(page, 'Play test sound').click();
  await button(page, 'Yes').click();
  await button(page, 'Run smoothness test').click();
  await expect(page.getByLabel('Device report')).toHaveValue(
    /Average frame .*worst frame .*average draw/,
    { timeout: 12000 },
  );
  expect(await page.getByLabel('Device report').inputValue()).not.toMatch(
    numericDate,
  );
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await button(page, 'Copy report').click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    'Heard sound: Yes',
  );
  console.log(
    'PLAYTEST_DEVICE ' +
      JSON.stringify(await page.getByLabel('Device report').inputValue()),
  );
  await button(page, 'Grown-ups').click();
  const json = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const jf = await json;
  expect(jf.suggestedFilename()).toMatch(
    /\d{1,2} [A-Z][a-z]+ \d{4}-v0\.1\.0\.json$/,
  );
  const data = JSON.parse(
    await readFile(await jf.path(), 'utf8'),
  ) as Results & { build: { version: string; sha: string; date: string } };
  console.log(
    'PLAYTEST_SAMPLE ' +
      JSON.stringify({
        build: data.build,
        nickname: data.profiles[0]?.nickname,
        attempt: data.attempts[0],
        answer: data.skillsChecks[0]?.answers[0],
      }),
  );
  const { date, ...buildFields } = data.build;
  expect(new Date(date).toISOString()).toBe(date);
  expect(JSON.stringify({ ...data, build: buildFields })).not.toMatch(
    numericDate,
  );
  expect(data.build.sha).toMatch(/^[a-f0-9]{8}$/);
  expect(data.profiles[0]?.nickname).toBe('Bright Fox');
  expect(data.skillsChecks[0]?.answers).toHaveLength(10);
  expect(data.feedback[0]?.text).toBe('The train was fun');
  expect(data.attempts[0]?.levelId).toBe('lab-01');
  expect(data.sessions.some((s) => s.activeMs > 0)).toBe(true);
  const csv = page.waitForEvent('download');
  await button(page, 'Export attempts CSV').click();
  const cf = await csv;
  expect(cf.suggestedFilename()).not.toMatch(numericDate);
  expect(jf.suggestedFilename()).not.toMatch(numericDate);
  const csvText = await readFile(await cf.path(), 'utf8');
  for (const row of csvText.split('\r\n').slice(1)) {
    const cells = row.slice(1, -1).split('","');
    for (const [i, cell] of cells.entries()) {
      if (i === 2 || i === 5) expect(new Date(cell).toISOString()).toBe(cell);
      else expect(cell).not.toMatch(numericDate);
    }
  }
  expect(csvText).toContain('"Bright Fox","lab-01"');
  await expect
    .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
    .toBe(true);
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Play').click();
  await expect(page.locator('.atlas-sky')).toBeVisible();
  await button(page, 'Forge Lab').click();
  await expect(
    page.getByRole('heading', { name: 'Awakening Lab' }),
  ).toBeVisible();
  expect(bad).toEqual([]);
  expect(violations).toEqual([]);
});
test('opening skip and first lab boss offer form B and feedback', async ({
  page,
}) => {
  test.setTimeout(100000);
  await firstOpening(page);
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await button(page, 'Play 1').click();
  await button(page, 'Maybe later').click();
  await expect(button(page, 'Quiz for Bolt')).toHaveCount(0);
  await button(page, 'Map').click();
  await seedLab(page);
  await brief(page, 12);
  await start(page);
  await solve(page, 12);
  await button(page, 'See details').click();
  await quiz(page, true);
  await button(page, 'See details').click();
  await button(page, "Tell us how it's going").click();
  await button(page, 'Okay').click();
  await button(page, 'Save feedback').click();
  await expect(button(page, "Tell us how it's going")).toHaveCount(0);
  await button(page, 'Map').click();
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await expect(page.getByRole('table', { name: 'Regions' })).toContainText(
    '39',
  );
  await expect(
    page.getByRole('table', { name: 'Skills checks' }),
  ).toContainText('lab-bossB10 / 10');
});

test('shared-device tables and exports keep each nickname’s measurements together', async ({
  page,
}) => {
  await firstOpening(page);
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await button(page, 'Play 1').click();
  await button(page, 'Maybe later').click();
  await button(page, 'Map').click();
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('codeforge');
        req.onerror = () => reject(req.error ?? Error('open'));
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction(
              [
                'profiles',
                'attempts',
                'sessions',
                'skillsChecks',
                'feedback',
                'progress',
              ],
              'readwrite',
            ),
            id = 'seeded-owl',
            now = new Date(2026, 11, 5, 12).getTime();
          tx.objectStore('profiles').put({
            id,
            nickname: 'Owl',
            colour: '#009e73',
            createdAt: now,
            lastPlayedAt: now,
            skills: {
              predictions: ['lab-04'],
              bugs: ['can-05'],
              lesson: { count: 5, corrected: true, rule: null },
            },
          });
          tx.objectStore('attempts').add({
            profileId: id,
            at: now,
            levelId: 'lab-04',
            size: 3,
            outcome: 'success',
            hintsUsed: 2,
            predictionCorrect: true,
          });
          tx.objectStore('progress').put({
            profileId: id,
            levelId: 'lab-04',
            bestStars: 2,
            bestSize: 3,
            solvedAt: now,
            firstSolvedAt: now,
            hintsUsedOnBest: 2,
          });
          tx.objectStore('sessions').put({
            id: 'session',
            profileId: id,
            start: now - 90000,
            end: now,
            activeMs: 90000,
          });
          tx.objectStore('skillsChecks').put({
            id: 'quiz',
            profileId: id,
            at: now,
            form: 'A',
            stage: 'opening',
            answers: Array.from({ length: 6 }, (_, i) => ({
              question: i + 1,
              answer: 'choice',
              correct: i < 4,
              ms: 900,
            })),
          });
          tx.objectStore('feedback').put({
            id: 'note',
            profileId: id,
            face: 4,
            at: now,
            text: 'More trains',
            levelId: 'can-01',
            build: '0.1.0 · deadbeef · 2026-12-05T12:00:00.000Z',
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error ?? Error('seed'));
        };
      }),
  );
  await mapAction(page, 'Grown-up area');
  await gate(page);
  await page
    .getByRole('combobox', { name: 'Player', exact: true })
    .selectOption('seeded-owl');
  for (const [name, result] of [
    ['Total', '1 min 30 sec'],
    ['5 December 2026', '1 min 30 sec'],
    ['Awakening Lab', '2'],
    ['Hints used in recorded attempts', '2'],
    ['Correct predictions in recorded attempts', '1'],
    ['Bugs caught', '1'],
    ['Snack lesson', '5 examples · corrected'],
  ])
    await expect(
      page.getByRole('row').filter({ hasText: name! }),
    ).toContainText(result!);
  await expect(
    page.getByRole('table', { name: 'Skills checks' }),
  ).toContainText('4 / 6');
  await expect(page.getByRole('table', { name: 'Feedback' })).toContainText(
    'More trains',
  );
  await page
    .getByRole('combobox', { name: 'Player', exact: true })
    .selectOption({ label: 'Bright Fox' });
  await expect(page.getByText('More trains')).toHaveCount(0);
  const pending = page.waitForEvent('download');
  await button(page, 'Export JSON').click();
  const data = JSON.parse(
    await readFile(await (await pending).path(), 'utf8'),
  ) as Results;
  expect(data.profiles.map((p) => p.nickname).sort()).toEqual([
    'Bright Fox',
    'Owl',
  ]);
  expect(data.feedback[0]?.build).toBe('0.1.0 · deadbeef · 5 December 2026');
  expect(data.feedback[0]?.profileId).toBe('seeded-owl');
});

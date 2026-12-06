import { holdClock } from './playback-support';
import { test, expect } from '@playwright/test';
import { openMap, button, brief } from './region-support';
import { cp, mkdtemp, appendFile, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Session } from '../src/save/database';
test.use({ launchOptions: { args: ['--ignore-certificate-errors'] } });
test('active sessions pause when hidden and after two idle minutes', async ({
  page,
}) => {
  await page.clock.install();
  await openMap(page);
  async function total() {
    return page.evaluate(async () => {
      const req = indexedDB.open('codeforge');
      return await new Promise<number>((ok, fail) => {
        req.onsuccess = () => {
          const db = req.result,
            rows = db
              .transaction('sessions')
              .objectStore('sessions')
              .getAll() as IDBRequest<Session[]>;
          rows.onsuccess = () => {
            db.close();
            ok(rows.result.reduce((a, s) => a + s.activeMs, 0));
          };
          rows.onerror = () => fail(rows.error ?? Error('Session read failed'));
        };
        req.onerror = () =>
          fail(req.error ?? Error('Session database unavailable'));
      });
    });
  }
  const vis = (hidden: boolean) =>
    page.evaluate((v) => {
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        value: v,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await holdClock(page);
  await page.clock.fastForward(10000);
  await vis(true);
  const before = await total();
  expect(before).toBeGreaterThanOrEqual(10000);
  await page.clock.fastForward(30000);
  expect(await total()).toBe(before);
  await vis(false);
  await page.clock.fastForward(150000);
  const idle = await total();
  expect(idle - before).toBeCloseTo(120000, -2);
  await page.clock.fastForward(20000);
  expect(await total()).toBe(idle);
  await button(page, 'Settings').click();
  await page.clock.fastForward(5000);
  expect(await total()).toBeGreaterThanOrEqual(idle + 5000);
});
test('HTTPS waiting worker prompts at the map then reloads with the saved player', async ({
  browser,
  request,
}) => {
  test.setTimeout(45000);
  const dir = await mkdtemp(join(tmpdir(), 'forge-update-'));
  await cp('dist', dir, { recursive: true });
  const server = spawn(process.execPath, [
    'scripts/serve-static.mjs',
    dir,
    '4194',
  ]);
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  try {
    await expect
      .poll(async () => {
        try {
          return (await request.get('http://127.0.0.1:4194')).status();
        } catch {
          return 0;
        }
      })
      .toBe(200);
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Security.setIgnoreCertificateErrors', { ignore: true });
    await openMap(page, 'https://127.0.0.1:4195');
    await expect
      .poll(() => page.evaluate(() => !!navigator.serviceWorker.controller))
      .toBe(true);
    await brief(page, 0);
    await appendFile(join(dir, 'sw.js'), '\n// next deployment\n');
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      await reg.update();
    });
    await expect
      .poll(() =>
        page.evaluate(
          async () => !!(await navigator.serviceWorker.ready).waiting,
        ),
      )
      .toBe(true);
    await expect(button(page, 'Update game')).toHaveCount(0);
    await button(page, 'Map').click();
    await Promise.all([
      page.waitForEvent('load'),
      button(page, 'Update game').click(),
    ]);
    await expect(
      page.getByRole('heading', { name: 'Awakening Lab' }),
    ).toBeVisible();
    await expect(button(page, 'Switch player')).toHaveAccessibleDescription(
      'Bright Fox',
    );
  } finally {
    await context.close();
    server.kill();
    await rm(dir, { recursive: true, force: true });
  }
});

import { holdClock, visibleFrame } from '../e2e/playback-support';
import { mapAction } from '../e2e/region-support';
import { board, contactSheet, type Pair } from './room-sheet';
import { discoveriesBeforeReward } from '../e2e/region-support';
import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { recordReview } from './record-review';
import { awakeningLab, lessons, moods } from '@codeforge/content';
import {
  button,
  openMap,
  brief,
  start,
  executeSolution,
} from '../e2e/region-support';
import { firstOpening, nextScene } from '../e2e/hook-support';
test.describe.configure({ mode: 'parallel' });
const dir = resolve('../../evidence/step-08b');
const sizeOf = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 800 },
};
async function characterSheet(
  page: Page,
  kind: 'moods' | 'views',
  phone: boolean,
) {
  // Serve a plain HTML sheet on the same origin as the production character painter.
  const sheetUrl = 'http://127.0.0.1:5179/review-' + kind + '.html';
  await page.route(sheetUrl, (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><style>*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;--focus:#0b6471}h1{margin:0}</style><body></body>',
    }),
  );
  await page.goto(sheetUrl);
  await page.evaluate(
    async ({ kind, phone, moods }) => {
      const dest = '/src/world/character.ts',
        pal = '/src/world/bolt.ts';
      const { drawCharacter } = (await import(
        /* @vite-ignore */ dest
      )) as typeof import('../src/world/character');
      const { canvasPalette } = (await import(
        /* @vite-ignore */ pal
      )) as typeof import('../src/world/bolt');
      const root = document.createElement('main');
      document.body.replaceChildren(root);
      root.style.cssText =
        'min-height:100vh;padding:18px;background:#19323f;color:#fff1d3;display:grid;align-content:center;gap:10px;grid-template-columns:repeat(' +
        (phone ? 2 : 4) +
        ',1fr)';
      const title = document.createElement('h1');
      title.textContent =
        kind === 'moods' ? 'Bolt’s expressions' : 'Bolt in the workshop';
      title.style.cssText = 'grid-column:1/-1;font-size:30px';
      root.append(title);
      const directions = ['S', 'N', 'E', 'W'] as const;
      for (const [i, label] of (kind === 'moods'
        ? moods
        : ['Front · South', 'Back · North', 'Right · East', 'Left · West']
      ).entries()) {
        const card = document.createElement('section');
        card.style.cssText =
          'border-radius:14px;background:#fff1d6;color:#183942;text-align:center;padding:8px';
        root.append(card);
        for (const portrait of kind === 'moods' ? [true, false] : [false]) {
          const size = portrait
            ? phone
              ? 76
              : 110
            : kind === 'views'
              ? phone
                ? 108
                : 160
              : phone
                ? 48
                : 66;
          const cv = document.createElement('canvas');
          cv.width = cv.height = size * 2;
          cv.style.width = size + 'px';
          card.append(cv);
          const c = cv.getContext('2d')!;
          c.translate(size, size);
          c.scale(size * 2, size * 2);
          drawCharacter(
            c,
            canvasPalette(cv),
            kind === 'moods' ? moods[i]! : 'curious',
            false,
            {
              body: '#24978a',
              gyro: true,
              motor: true,
              eye: true,
              eyes: undefined,
              topper: undefined,
              trail: undefined,
            },
            portrait ? 'S' : kind === 'moods' ? 'E' : directions[i]!,
          );
        }
        const text = document.createElement('strong');
        text.textContent = label;
        text.style.display = 'block';
        card.append(text);
      }
    },
    { kind, phone, moods },
  );
}
for (const device of ['phone', 'desktop'] as const) {
  test(
    device + ' captures all thirteen unrepaired and working rooms',
    async ({ page }) => {
      test.setTimeout(210000);
      await mkdir(dir, { recursive: true });
      await page.setViewportSize(sizeOf[device]);
      await openMap(page);
      await mapAction(page, 'Settings');
      await page.screenshot({ path: join(dir, device + '-settings.png') });
      await button(page, 'Back to map').click();
      const shot = (name: string) =>
        page.screenshot({ path: join(dir, device + '-' + name + '.png') });
      const pairs: Pair[] = [];
      for (const [i, level] of awakeningLab.entries()) {
        await brief(page, i);
        await start(page);
        const world = page.locator('.world-view');
        await expect(world).toHaveAttribute('data-light', 'dim');
        const before = await board(page);
        await shot(level.id + '-before');
        await Promise.all([
          visibleFrame(page, '.world-view[data-repair=animating]', 12000),
          executeSolution(page, i),
        ]);
        await discoveriesBeforeReward(page);
        await expect(page.getByRole('dialog')).toBeVisible();
        if (!i) {
          await expect(page.locator('.reward-summary output')).toHaveText(
            '+25 credits',
          );
          await shot('success');
        }
        await button(page, 'Try for more stars').click();
        await expect(world).toHaveAttribute('data-light', 'lit');
        await shot(level.id + '-after');
        pairs.push({
          label: lessons[i]!.system,
          before,
          after: await board(page),
        });
        await button(page, 'Map').click();
      }
      await contactSheet(page, pairs, device === 'phone');
      await shot('contact-sheet');
      for (const kind of ['views', 'moods'] as const) {
        await characterSheet(page, kind, device === 'phone');
        await shot(kind);
      }
    },
  );
}

test('record the first four missions, pump, bridge and generator with game audio', async ({
  browser,
  baseURL,
}) => {
  test.setTimeout(220000);
  await recordReview(
    browser,
    baseURL!,
    dir,
    'repairs.webm',
    async (page, clips) => {
      const began = Date.now();
      await page.clock.install();
      await firstOpening(page);
      await holdClock(page);
      for (let scene = 0; scene < 3; scene++) {
        await page.clock.runFor(1200);
        await expect(page.locator('.narration h1 [aria-hidden]')).toHaveText(
          await page.locator('.narration .sr-only').innerText(),
        );
        await page.waitForTimeout(650);
        await nextScene(page, scene, true);
      }
      for (let i = 0; i < 4; i++) {
        await page.clock.runFor(1200);
        await expect(page.locator('.narration h1 [aria-hidden]')).toHaveText(
          await page.locator('.narration .sr-only').innerText(),
        );
        await page.waitForTimeout(550);
        await button(page, 'Continue').click();
      }
      await page.clock.resume();
      await button(page, 'Yes!').click();
      for (const [i, l] of awakeningLab.entries()) {
        const entering = Date.now();
        if (i) {
          await brief(page, i);
          await start(page);
        }
        await executeSolution(page, i);
        await discoveriesBeforeReward(page);
        await expect(page.getByRole('dialog')).toBeVisible({ timeout: 14000 });
        await page.waitForTimeout(900);
        if (i === 3) clips.push([began, Date.now()]);
        else if ([6, 9, 12].includes(i)) clips.push([entering, Date.now()]);
        if (!l.boss) await button(page, 'Map').click();
      }
    },
  );
});

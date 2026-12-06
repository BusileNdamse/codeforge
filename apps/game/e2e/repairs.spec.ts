import { fakeVoice } from './reach-support';
import { advanceTo, holdClock } from './playback-support';
import { mapAction } from './region-support';
import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { awakeningLab } from '@codeforge/content';
import { seedLab } from './save-support';
import {
  brief,
  start,
  button,
  executeSolution,
  discoveriesBeforeReward,
  openMap,
} from './region-support';

test.beforeEach(async ({ page }) => {
  await fakeVoice(page);
});
test('a populated version-two profile receives the new story once and keeps its progress and chosen volume', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('./');
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open('codeforge', 2);
      r.onupgradeneeded = () => {
        const d = r.result;
        d.createObjectStore('profiles', { keyPath: 'id' });
        d.createObjectStore('progress', {
          keyPath: ['profileId', 'levelId'],
        }).createIndex('profile', 'profileId');
        const a = d.createObjectStore('attempts', { autoIncrement: true });
        a.createIndex('profile', 'profileId');
        a.createIndex('chronology', ['profileId', 'at']);
        for (const n of ['wallet', 'companion'])
          d.createObjectStore(n, { keyPath: 'profileId' });
        d.createObjectStore('meta');
        d.createObjectStore('settings');
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error ?? Error('Opening fixture failed'));
    });
    const tx = db.transaction([...db.objectStoreNames], 'readwrite'),
      id = 'returning-owl';
    tx.objectStore('profiles').put({
      id,
      nickname: 'Owl',
      colour: '#0072b2',
      createdAt: 1,
      lastPlayedAt: 2,
    });
    tx.objectStore('progress').put({
      profileId: id,
      levelId: 'lab-01',
      bestStars: 3,
      bestSize: 1,
      firstSolvedAt: 1,
      solvedAt: 1,
      hintsUsedOnBest: 0,
    });
    tx.objectStore('wallet').put({ profileId: id, credits: 25, crystals: 1 });
    tx.objectStore('companion').put({
      profileId: id,
      modules: ['motor'],
      owned: [],
      equipped: {},
    });
    for (const [k, v] of [
      ['seenOpening', true],
      ['effects', 0.55],
      ['voice', 0.35],
      ['muted', true],
    ] as const)
      tx.objectStore('settings').put(v, [id, k]);
    await new Promise<void>((res, rej) => {
      tx.oncomplete = () => res();
      tx.onabort = () => rej(tx.error ?? Error('Writing fixture failed'));
    });
    db.close();
  });
  await holdClock(page);
  await button(page, 'Play').click();
  await advanceTo(page, page.locator('.opening'));
  await expect(page.locator('.opening')).toHaveAttribute('data-scene', '1');
  await button(page, 'Skip').click();
  await page.clock.resume();
  await button(page, 'Forge Lab').click();
  await openMap(page);
  await expect(page.getByText('1 of 13 missions solved')).toBeVisible();
  await mapAction(page, 'Story');
  await expect(button(page, 'Skip')).toBeVisible();
  await button(page, 'Skip').click();
  await button(page, 'Forge Lab').click();
  await mapAction(page, 'Settings');
  await expect(page.getByLabel('Music', { exact: true })).toHaveValue('0.5');
  await expect(page.getByLabel('Sound effects')).toHaveValue('0.8');
  await expect(page.getByLabel('Bolt’s voice')).toHaveValue('0.35');
  await expect(
    page.getByRole('switch', { name: 'Sound', exact: true }),
  ).toHaveAttribute('aria-checked', 'false');
  await page.locator('summary').filter({ hasText: 'Sound test' }).click();
  await expect(page.getByText(/AudioContext: running/)).toBeVisible();
  await expect(button(page, 'Play test sound')).toBeVisible();
});
for (const index of [1, 6, 9, 12]) {
  const level = awakeningLab[index]!;
  test(
    level.id + ' animates its repair, saves the lit room and supports replay',
    async ({ page }) => {
      test.setTimeout(60000);
      await page.setViewportSize({ width: 390, height: 844 });
      if (index === 6) await page.clock.install();
      const reduced = index === 9;
      await page.emulateMedia({
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      await seedLab(page, [level.id]);
      await brief(page, index);
      await start(page);
      const world = page.locator('.world-view');
      await expect(world).toHaveAttribute('data-light', 'dim');
      if (index === 1) {
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
          [],
        );
        const ratios = await world.evaluate((el) => {
          const canvas = el.querySelector('canvas')!,
            ctx = canvas.getContext('2d')!,
            rect = canvas.getBoundingClientRect(),
            dpr = canvas.width / rect.width,
            matrix = new DOMMatrix(
              getComputedStyle(el.querySelector('.projected-grid')!).transform,
            );
          function lum(x: number, y: number, offsetX = 0, offsetY = 0) {
            const point = matrix.transformPoint({ x: x * 48, y: y * 48 });
            const rgb = ctx.getImageData(
              Math.round((point.x + offsetX) * dpr),
              Math.round((point.y + offsetY) * dpr),
              1,
              1,
            ).data;
            const linear = (i: number) => {
              const n = rgb[i]! / 255;
              return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
            };
            return linear(0) * 0.2126 + linear(1) * 0.7152 + linear(2) * 0.0722;
          }
          // Sample the ink outlining each upright sprite and the enamel immediately beside it.
          function silhouette(x: number, y: number) {
            const width = 48 * (matrix.a - matrix.c);
            let ink = 1;
            for (let i = -0.2; i <= 0.2; i += 0.025)
              for (let j = -0.28; j <= 0; j += 0.025)
                ink = Math.min(ink, lum(x, y, i * width, j * width));
            return ink;
          }
          function contrast(a: number, b: number) {
            return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          }
          return {
            tile: contrast(lum(1.5, 2.48), lum(0.3, 2.72)),
            bolt: contrast(silhouette(1.5, 3.5), lum(1.5, 2.48)),
            goal: contrast(silhouette(1.5, 1.5), lum(1.5, 2.48)),
          };
        });
        console.log('DIM_CONTRAST ' + JSON.stringify(ratios));
        expect(ratios.tile).toBeGreaterThanOrEqual(4.5);
        expect(ratios.bolt).toBeGreaterThanOrEqual(3);
        expect(ratios.goal).toBeGreaterThanOrEqual(3);
      }
      if (index === 6) {
        const go = await button(page, 'GO').boundingBox(),
          bar = await page.locator('.transport-row').boundingBox();
        expect(go!.width / bar!.width).toBeGreaterThanOrEqual(0.6);
        expect(go!.height).toBeGreaterThanOrEqual(56);
      }
      // Capture the short reduced-motion transition even between Playwright polling intervals.
      await world.evaluate((el) => {
        const observer = new MutationObserver(() => {
          const phase = el.getAttribute('data-repair');
          if (phase) {
            el.setAttribute('data-observed-repair', phase);
            observer.disconnect();
          }
        });
        observer.observe(el, {
          attributes: true,
          attributeFilter: ['data-repair'],
        });
      });
      if (index === 6) await holdClock(page);
      await executeSolution(page, index);
      if (index === 6) await advanceTo(page, page.locator('.repair-skip'));
      await expect(world).toHaveAttribute(
        'data-observed-repair',
        reduced ? 'crossfade' : 'animating',
        { timeout: 12000 },
      );
      if (index === 6) {
        await page.locator('.repair-skip').click();
        await page.clock.resume();
      }
      await discoveriesBeforeReward(page);
      await expect(page.getByRole('dialog')).toBeVisible();
      await expect(world).toHaveAttribute('data-light', 'lit');
      await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1');
      await expect(page.getByRole('dialog')).toHaveCSS(
        'background-color',
        'rgb(16, 47, 59)',
      );
      await expect(page.locator('.win-shade')).toHaveCSS(
        'background-color',
        'rgb(16, 47, 59)',
      );
      if (index === 1)
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
          [],
        );
      await button(page, 'Map').click();
      await brief(page, index);
      await start(page);
      await expect(world).toHaveAttribute('data-light', 'lit');
      if (index === 1)
        expect((await new AxeBuilder({ page }).analyze()).violations).toEqual(
          [],
        );
    },
  );
}

test('a blocked audio device shows a recovery chip after the first gesture', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
  });
  await openMap(page);
  await expect(button(page, 'Tap to turn on sound')).toBeVisible();
  await button(page, 'Tap to turn on sound').click();
  await mapAction(page, 'Settings');
  await page.locator('summary').filter({ hasText: 'Sound test' }).click();
  await expect(
    page.getByText("No sound? Check your phone's volume and silent mode."),
  ).toBeVisible();
});

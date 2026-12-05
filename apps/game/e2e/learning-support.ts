import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir } from 'node:fs/promises';
import { env } from 'node:process';
import { resolve } from 'node:path';
import type { Concept, Reviews } from '@codeforge/learning';
import { button } from './region-support';
export async function auditLearning(page: Page) {
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
}
export async function captureLearning(page: Page, name: string) {
  if (!env.CODEFORGE_LEARNING_EVIDENCE) return;
  const dir = resolve('../../evidence/step-11');
  await mkdir(dir, { recursive: true });
  await page.screenshot({
    path: resolve(
      dir,
      (page.viewportSize()!.width < 600 ? 'phone-' : 'desktop-') +
        name +
        '.png',
    ),
    animations: 'disabled',
  });
}
export async function saveLearningVideo(page: Page, name: string) {
  const video = page.video();
  if (!env.CODEFORGE_LEARNING_EVIDENCE || !video) return;
  await page.close();
  await video.saveAs(resolve('../../evidence/step-11', name + '.webm'));
}
export async function calendar(page: Page, day: number) {
  await page.clock.setFixedTime(new Date(2026, 11, day, 12));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
}
export async function seedReviews(page: Page, concepts: Concept[]) {
  await page.evaluate(async (tags) => {
    const open = indexedDB.open('codeforge');
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error ?? Error('Open failed'));
    });
    const tx = db.transaction(['profiles', 'reviews'], 'readwrite');
    const ids = tx.objectStore('profiles').getAllKeys();
    ids.onsuccess = () => {
      const data: Reviews = { schedule: {}, history: [] };
      for (const c of tags) data.schedule[c] = { due: '2026-12-01', stage: 0 };
      tx.objectStore('reviews').put({ profileId: ids.result[0], data });
    };
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? Error('Seed transaction aborted'));
    });
    db.close();
  }, concepts);
  await page.reload();
  await button(page, 'Play').click();
}

import { mapAction } from './region-support';
import { expect, type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { openMap, brief, start, solve } from './region-support';
import type { Profile } from '../src/save/database';
export async function clearFirst(page: Page) {
  await openMap(page);
  await brief(page, 0);
  await start(page);
  await solve(page, 0);
}
export async function seedLab(page: Page, omit: readonly string[] = []) {
  const setup = await page.context().newPage();
  await openMap(setup);
  await setup.evaluate(
    async (levels) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const r = indexedDB.open('codeforge', 4);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () =>
          reject(r.error ?? Error('Unable to open the test database'));
      });
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(
            ['profiles', 'progress', 'wallet'],
            'readwrite',
          );
          const profile = tx.objectStore('profiles').getAll() as IDBRequest<
            Profile[]
          >;
          profile.onsuccess = () => {
            const profileId = profile.result[0]!.id;
            for (const l of levels)
              tx.objectStore('progress').put({
                profileId,
                levelId: l.id,
                bestStars: 3,
                bestSize: l.size,
                hintsUsedOnBest: 0,
                solvedAt: 1,
                firstSolvedAt: 1,
              });
            tx.objectStore('wallet').put({
              profileId,
              credits: levels.length * 25,
              crystals: levels.length,
            });
          };
          tx.oncomplete = () => resolve();
          tx.onabort = () =>
            reject(tx.error ?? Error('Seed transaction aborted'));
        });
      } finally {
        db.close();
      }
    },
    awakeningLab
      .slice(0, 12)
      .filter((l) => !omit.includes(l.id))
      .map((l) => ({ id: l.id, size: l.starTarget })),
  );
  await setup.close();
  await openMap(page);
  await expect(
    page.getByText(
      12 -
        omit.filter((id) => id !== 'lab-boss').length +
        ' of 13 missions solved',
    ),
  ).toBeVisible();
}
export async function bay(page: Page) {
  await mapAction(page, 'Bolt’s bay');
}

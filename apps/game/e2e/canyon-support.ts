import { type Page } from '@playwright/test';
import { awakeningLab } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { button, openMap } from './region-support';

export async function seedCanyon(
  page: Page,
  solved: number,
  labBoss = true,
  omit: readonly string[] = [],
) {
  await openMap(page);
  await page.evaluate(
    async (levels) => {
      const req = indexedDB.open('codeforge');
      const db = await new Promise<IDBDatabase>((yes, no) => {
        req.onsuccess = () => yes(req.result);
        req.onerror = () => no(req.error ?? Error('Database open failed'));
      });
      try {
        const tx = db.transaction(
          ['profiles', 'progress', 'companion'],
          'readwrite',
        );
        const ids = tx.objectStore('profiles').getAllKeys();
        ids.onsuccess = () => {
          if (levels.some((l) => l.id === 'lab-boss'))
            tx.objectStore('companion').put({
              profileId: ids.result[0],
              modules: ['motor', 'gyro'],
              owned: [],
              equipped: {},
            });
          for (const l of levels)
            tx.objectStore('progress').put({
              profileId: ids.result[0],
              levelId: l.id,
              firstSize: l.size,
              bestSize: l.size,
              bestStars: 3,
              hintsUsedOnBest: 0,
              firstSolvedAt: 1,
              solvedAt: 1,
            });
        };
        await new Promise<void>((yes, no) => {
          tx.oncomplete = () => yes();
          tx.onabort = () => no(tx.error ?? Error('Seed transaction failed'));
        });
      } finally {
        db.close();
      }
    },
    [
      ...awakeningLab.slice(0, labBoss ? 13 : 12),
      ...loopCanyon.slice(0, solved).filter((l) => !omit.includes(l.id)),
    ].map((l) => ({ id: l.id, size: l.starTarget })),
  );
  await openMap(page);
}
export async function island(page: Page) {
  await button(page, 'Sky map').click();
  await page
    .getByRole('button', { name: /Loop Canyon/ })
    .filter({ hasNotText: 'Sensor Grove' })
    .click();
}
export async function canyonStop(page: Page, index: number) {
  await page
    .locator('[data-level="' + loopCanyon[index]!.id + '"] button')
    .click();
  if (loopCanyon[index]!.starterSource) await button(page, 'Start').click();
}
export async function buildLoop(page: Page, source: string) {
  const parents: string[] = [];
  for (const line of source.trimEnd().split('\n')) {
    const depth = line.search(/\S/) / 4;
    if (parents.length > depth) {
      const id = parents[depth]!;
      await page.locator('[data-row="' + id + '"] .block-name').click();
      parents.length = depth;
    }
    const header = /range\((\d+)\)/.exec(line);
    if (header) {
      await button(page, 'Add repeat').click();
      const row = page.locator('.block-node.chosen > [data-row]');
      parents.push((await row.getAttribute('data-row'))!);
      const count = Number(header[1]);
      for (let k = 0; k < Math.abs(count - 3); k++)
        await row
          .getByRole('button', {
            name: count < 3 ? 'Decrease repeat count' : 'Increase repeat count',
          })
          .click();
    } else
      await button(
        page,
        'Add ' + line.trim().replace('()', '').replace(/_/g, ' '),
      ).click();
  }
}

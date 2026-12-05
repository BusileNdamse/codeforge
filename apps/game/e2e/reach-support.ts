import { expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { env } from 'node:process';
import type { Schema } from '../src/save/database';
export async function capture(page: Page, name: string) {
  if (!env.CODEFORGE_REACH_EVIDENCE) return;
  const dir = resolve('../../evidence/step-12');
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
export function fakeVoice(page: Page) {
  return page.addInitScript(() => {
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: class {
        constructor(readonly text: string) {}
      },
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: Object.assign(new EventTarget(), {
        getVoices: () => [
          { lang: 'en', localService: false },
          { lang: 'af', localService: true },
          { lang: 'en-ZA', localService: true },
        ],
        cancel: () => {},
        speak: (utterance: SpeechSynthesisUtterance) => {
          const data = document.documentElement.dataset;
          const events = JSON.parse(data.utterances ?? '[]') as unknown[];
          events.push({
            text: utterance.text,
            rate: utterance.rate,
            lang: utterance.voice?.lang,
            at: performance.now(),
            playing:
              document.querySelector('.go-command')?.textContent?.trim() ===
              'Pause',
          });
          data.utterances = JSON.stringify(events);
          utterance.onend?.call(
            utterance,
            new Event('end') as SpeechSynthesisEvent,
          );
        },
      }),
    });
  });
}
interface Utterance {
  text: string;
  rate: number;
  lang: string;
  at: number;
  playing: boolean;
}
export async function utterances(page: Page): Promise<Utterance[]> {
  return JSON.parse(
    (await page.locator('html').getAttribute('data-utterances')) ?? '[]',
  ) as Utterance[];
}
export async function mastery(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('codeforge');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () =>
        reject(request.error ?? Error('Opening the test database failed'));
    });
    try {
      return await new Promise<Schema['mastery']['value'][]>(
        (resolve, reject) => {
          const read = db
            .transaction('mastery')
            .objectStore('mastery')
            .getAll();
          read.onsuccess = () => resolve(read.result);
          read.onerror = () =>
            reject(read.error ?? Error('Reading mastery failed'));
        },
      );
    } finally {
      db.close();
    }
  });
}
export async function noTextOverflow(page: Page) {
  const issues = await page.evaluate(() => {
    const failures: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth + 1)
      failures.push('document exceeds viewport');
    for (const el of document.querySelectorAll<HTMLElement>(
      'button,.speech-text p,.block-name,.learned-cards p,.discovery p,td,th',
    )) {
      if (!el.getClientRects().length || !el.clientWidth) continue;
      const style = getComputedStyle(el);
      if (
        el.scrollWidth > el.clientWidth + 2 ||
        (el.scrollHeight > el.clientHeight + 2 &&
          ['hidden', 'clip'].includes(style.overflowY)) ||
        (style.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth)
      )
        failures.push(el.textContent?.slice(0, 70) ?? el.tagName);
    }
    return failures;
  });
  expect(issues).toEqual([]);
}

export async function seedFieldNotes(
  page: Page,
  mastery: Schema['mastery']['value']['data'],
  source: string,
) {
  await page.evaluate(
    async ({ mastery, source }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open('codeforge');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () =>
          reject(req.error ?? Error('Opening the test database failed'));
      });
      try {
        const tx = db.transaction(['profiles', 'mastery'], 'readwrite');
        const profiles = tx.objectStore('profiles');
        const req = profiles.getAll() as IDBRequest<
          Schema['profiles']['value'][]
        >;
        req.onsuccess = () => {
          const profile = req.result[0]!;
          profiles.put({
            ...profile,
            skills: { ...profile.skills, bossSource: source },
          });
          tx.objectStore('mastery').put({
            profileId: profile.id,
            data: mastery,
          });
        };
        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onabort = () =>
            reject(tx.error ?? Error('Seeding the field notes failed'));
        });
      } finally {
        db.close();
      }
    },
    { mastery, source },
  );
}

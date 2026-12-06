import { splitWords } from './control-labels';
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
export function fakeVoice(page: Page, hold = false) {
  return page.addInitScript((hold) => {
    let finish: (() => void) | undefined;
    document.addEventListener('finish-speech', () => finish?.());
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
          { name: 'Network English', lang: 'en', localService: false },
          { name: 'Device Afrikaans', lang: 'af', localService: true },
          { name: 'Device English', lang: 'en-ZA', localService: true },
        ],
        cancel: () => {
          finish = undefined;
          document.documentElement.dataset.voiceCancelled = 'true';
        },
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
          finish = () => {
            utterance.onend?.call(
              utterance,
              new Event('end') as SpeechSynthesisEvent,
            );
          };
          if (!hold) finish();
        },
      }),
    });
  }, hold);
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
  expect(await splitWords(page), 'Visible English words stay together').toEqual(
    [],
  );
  const issues = await page.evaluate(() => {
    const failures: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth + 1)
      failures.push('document exceeds viewport');
    for (const el of document.querySelectorAll<HTMLElement>(
      'button,.room-door strong,.room-status,.stop-list small,.stop-list em,.speech-text p,.block-name,.learned-cards p,.discovery p,td,th,h1,h2,h3,label,summary,caption,p',
    )) {
      if (
        !el.getClientRects().length ||
        !el.clientWidth ||
        el.closest('.sr-only')
      )
        continue;
      const style = getComputedStyle(el);
      if (
        el.scrollWidth > el.clientWidth + 2 ||
        (el.scrollHeight > el.clientHeight + 2 &&
          ['hidden', 'clip'].includes(style.overflowY)) ||
        (style.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth)
      )
        failures.push(el.textContent?.slice(0, 70) ?? el.tagName);
    }
    // A child can fit its own box while a fixed-size ancestor clips a line.
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (
        !node.textContent?.trim() ||
        !parent ||
        parent.closest('.sr-only,script,style,textarea,select,svg')
      )
        continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = Array.from(range.getClientRects());
      if (!rects.length) continue;
      let scrollX = false,
        scrollY = false;
      for (let box: HTMLElement | null = parent; box; box = box.parentElement) {
        const css = getComputedStyle(box);
        scrollX ||= ['scroll', 'auto'].includes(css.overflowX);
        scrollY ||= ['scroll', 'auto'].includes(css.overflowY);
        const x = !scrollX && ['hidden', 'clip'].includes(css.overflowX);
        const y = !scrollY && ['hidden', 'clip'].includes(css.overflowY);
        if (!x && !y) continue;
        const frame = box.getBoundingClientRect();
        if (
          rects.some(
            (rect) =>
              rect.width &&
              rect.height &&
              ((x &&
                (rect.left < frame.left - 2 || rect.right > frame.right + 2)) ||
                (y &&
                  (rect.top < frame.top - 2 ||
                    rect.bottom > frame.bottom + 2))),
          )
        ) {
          failures.push(
            node.textContent.trim() + ' clipped by ' + box.className,
          );
          break;
        }
      }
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

export async function layoutFonts(page: Page, wide = false) {
  const mono = wide || env.CODEFORGE_WIDE_FONT === '1';
  if (!mono && env.CODEFORGE_LINUX_FONTS !== '1') return;
  await page.context().addInitScript(
    (mode) => {
      // Insert before app startup so navigation waits for the test stylesheet.
      const observer = new MutationObserver(() => {
        if (!document.head) return;
        observer.disconnect();
        document.documentElement.dataset.layoutFont = mode;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/e2e/fonts/layout.css';
        link.setAttribute('blocking', 'render');
        document.head.appendChild(link);
      });
      observer.observe(document, { childList: true, subtree: true });
    },
    mono ? 'mono' : 'sans',
  );
}

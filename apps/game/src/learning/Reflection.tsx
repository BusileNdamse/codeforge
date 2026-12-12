import { Speaker } from '../audio/Speaker';
import englishCopy from '../i18n/english/Reflection.json';
import { display, message } from '../i18n/messages';
import { useState } from 'react';
import { trickyOptions } from './conceptCards';
import type { IndexedDbProgressStore } from '../save/saves';
import { actionError } from '../lib/actionError';
export default function Reflection({
  store,
  levelId,
  canyon,
}: {
  store: IndexedDbProgressStore;
  levelId: string;
  canyon: boolean;
}) {
  const [face, setFace] = useState(''),
    [done, finish] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState('');
  async function answer(choice?: string, tricky?: string) {
    wait(true);
    try {
      await store.learn({
        type: 'reflect',
        answer: {
          levelId,
          ...(choice && { face: choice }),
          ...(tricky && { tricky }),
        },
      });
      if (choice && !face) setFace(choice);
      else finish(true);
    } catch (e) {
      fail(actionError(e));
    } finally {
      wait(false);
    }
  }
  if (done) return null;
  return (
    <section className="reflection">
      <Speaker />
      <h3>
        {face
          ? message(englishCopy.whatWasTricky)
          : message(englishCopy.howDidThatFeel)}
      </h3>
      <div>
        {face
          ? trickyOptions[
              levelId.startsWith('factory-')
                ? 3
                : levelId.startsWith('grove-')
                  ? 2
                  : canyon
                    ? 1
                    : 0
            ]!.map((v) => (
              <button
                disabled={busy}
                key={v}
                onClick={() => void answer(face, v)}
              >
                {display(v)}
              </button>
            ))
          : ['great', 'good', 'okay', 'tricky'].map((v, i) => (
              <button key={v} disabled={busy} onClick={() => void answer(v)}>
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 32 32"
                  aria-hidden="true"
                >
                  <circle
                    cx="16"
                    cy="16"
                    r="15"
                    fill={['#a5dec3', '#d8dc99', '#f1d18f', '#f6ab87'][i]}
                  />
                  <g fill="#273b40">
                    <circle cx="11" cy="12" r="1.6" />
                    <circle cx="21" cy="12" r="1.6" />
                  </g>
                  <path
                    d={'M8 21 Q16 ' + (34 - i * 6) + ' 24 21'}
                    stroke="#273b40"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
                {display(v)}
              </button>
            ))}
      </div>
      <button disabled={busy} onClick={() => void answer(face || undefined)}>
        {message(englishCopy.skipReflection)}
      </button>
      {error && <p role="alert">{display(error)}</p>}
    </section>
  );
}

import { Speaker } from '../audio/Speaker';
import { useState } from 'react';
import type { IndexedDbProgressStore } from '../save/saves';
import { newId } from '../lib/id';
import { buildLabel } from '../lib/build';
import { actionError } from '../lib/actionError';
import './playtest.css';
const labels = ['Very unhappy', 'Unhappy', 'Okay', 'Happy', 'Very happy'];
export default function Feedback({
  store,
  levelId,
  done,
}: {
  store: IndexedDbProgressStore;
  levelId: string;
  done: () => void;
}) {
  const [face, pick] = useState(0),
    [text, edit] = useState(''),
    [error, fail] = useState(''),
    [busy, wait] = useState(false);
  async function save() {
    wait(true);
    try {
      await store.saves.record({
        id: newId(),
        profileId: store.data.profile.id,
        levelId,
        build: buildLabel(),
        face,
        text: text.trim().slice(0, 280),
        at: Date.now(),
      });
      done();
    } catch (e) {
      fail(actionError(e));
      wait(false);
    }
  }
  return (
    <main className="playtest">
      <article><Speaker />
        <h1>Tell us how it's going</h1>
        <p>How do you feel about playing today?</p>
        <div className="feedback-faces">
          {labels.map((label, i) => (
            <button
              key={label}
              aria-label={label}
              aria-pressed={face === i + 1}
              onClick={() => pick(i + 1)}
            >
              <svg
                viewBox="0 0 44 44"
                width="44"
                height="44"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r="20"
                  fill={
                    ['#f6ab87', '#f3bd8b', '#f1d18f', '#d8dc99', '#a5dec3'][i]
                  }
                />
                <g fill="#273b40">
                  <circle cx="15" cy="17" r="2" />
                  <circle cx="29" cy="17" r="2" />
                </g>
                <path
                  d={`M12 29 Q22 ${15 + i * 6} 32 29`}
                  fill="none"
                  stroke="#273b40"
                  strokeWidth="3"
                />
              </svg>
            </button>
          ))}
        </div>
        <label>
          What do you like? What's hard?
          <textarea
            maxLength={280}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <small>Optional. Leave out names and contact details.</small>
        <p>
          <button disabled={!face || busy} onClick={() => void save()}>
            Save feedback
          </button>
          <button onClick={done}>Back</button>
        </p>
        {error && <p role="alert">{error}</p>}
      </article>
    </main>
  );
}

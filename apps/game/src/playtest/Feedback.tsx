import { BlockIcon } from '../blocks/BlockIcon';
import { Picture } from '../menu/Picture';
import labelsCopy from '../i18n/english/Screens.json';
import englishCopy from '../i18n/english/Feedback.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
import { useState } from 'react';
import type { IndexedDbProgressStore } from '../save/saves';
import { newId } from '../lib/id';
import { buildLabel } from '../lib/build';
import { actionError } from '../lib/actionError';
import './playtest.css';
const labels = [
  labelsCopy.awful,
  labelsCopy.sad,
  englishCopy.okay,
  englishCopy.happy,
  labelsCopy.great,
];
export default function Feedback({
  store,
  levelId,
  destination,
  done,
}: {
  store: IndexedDbProgressStore;
  levelId: string;
  destination: string;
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
    <main className="playtest response-scene">
      <article>
        <Speaker />
        <h1>{message(labelsCopy.feeling)}</h1>

        <div className="feedback-faces">
          {labels.map((label, i) => (
            <button
              key={label}
              aria-label={display(label)}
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
              <strong>{display(label)}</strong>
            </button>
          ))}
        </div>
        <label>
          {message(labelsCopy.tell)}
          <textarea
            aria-describedby="feedback-privacy"
            maxLength={280}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <small className="sr-only" id="feedback-privacy">
          {message(englishCopy.optionalLeaveOutNamesAndContactDetails)}
        </small>
        <p>
          <button
            aria-label={message(englishCopy.saveFeedback)}
            disabled={!face || busy}
            onClick={() => void save()}
          >
            <BlockIcon name="check" />
            {message(labelsCopy.send)}
          </button>
          <button onClick={done}>
            <Picture icon="back" label={destination} />
          </button>
        </p>
        {error && <p role="alert">{display(error)}</p>}
      </article>
    </main>
  );
}

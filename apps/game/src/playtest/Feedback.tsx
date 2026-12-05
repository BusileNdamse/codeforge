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
  englishCopy.veryUnhappy,
  englishCopy.unhappy,
  englishCopy.okay,
  englishCopy.happy,
  englishCopy.veryHappy,
];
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
      <article>
        <Speaker />
        <h1>{message(englishCopy.tellUsHowItsGoing)}</h1>
        <p>{message(englishCopy.howDoYouFeelAboutPlayingToday)}</p>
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
            </button>
          ))}
        </div>
        <label>
          {message(englishCopy.whatDoYouLikeWhatsHard)}
          <textarea
            maxLength={280}
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <small>
          {message(englishCopy.optionalLeaveOutNamesAndContactDetails)}
        </small>
        <p>
          <button disabled={!face || busy} onClick={() => void save()}>
            {message(englishCopy.saveFeedback)}
          </button>
          <button onClick={done}>{message(englishCopy.back)}</button>
        </p>
        {error && <p role="alert">{display(error)}</p>}
      </article>
    </main>
  );
}

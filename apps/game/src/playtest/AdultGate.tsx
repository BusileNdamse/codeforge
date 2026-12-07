import { Picture } from '../menu/Picture';
import { useState } from 'react';
import englishCopy from '../i18n/english/Grown.json';
import { display, message } from '../i18n/messages';
import './playtest.css';
export function AdultGate({
  back,
  destination,
  unlock,
}: {
  back: () => void;
  destination: string;
  unlock: () => void;
}) {
  const [[left, right]] = useState(
      () =>
        [
          3 + Math.floor(Math.random() * 7),
          3 + Math.floor(Math.random() * 7),
        ] as const,
    ),
    [value, type] = useState(''),
    [error, fail] = useState('');
  return (
    <main className="playtest">
      <article>
        <h1>{message(englishCopy.grownUpArea)}</h1>
        <p>{message(englishCopy.askAGrownUpToJoinYou)}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (Number(value) === left * right) {
              fail('');
              unlock();
            } else fail(englishCopy.tryTheQuestionAgain);
          }}
        >
          <label>
            {message(englishCopy.whatIsLeftRight, {
              left: left,
              right: right,
            })}
            <input
              inputMode="numeric"
              autoComplete="off"
              value={value}
              onChange={(e) => type(e.target.value)}
            />
          </label>
          <button>{message(englishCopy.enterGrownUpArea)}</button>
        </form>
        {error && <p role="alert">{display(error)}</p>}
        <button onClick={back}>
          <Picture icon="back" label={destination} />
        </button>
      </article>
    </main>
  );
}

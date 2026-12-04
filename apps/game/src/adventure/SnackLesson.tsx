import { useEffect, useState } from 'react';
import {
  describeRule,
  learnRule,
  predict,
  type Example,
  type LessonResult,
  type SnackObject,
} from '@codeforge/learning';
import { discoveryMessages, type Look } from '@codeforge/content';
import { BoltPortrait } from '../world/BoltPortrait';
import { sound, speak, voiceVolume, duckMusic } from '../audio/audio';
import { Circuits } from './Brain';
import { actionError } from '../lib/actionError';
type Specimen = SnackObject & { name: string; truth: boolean };
const battery: Specimen = {
  name: 'Yellow battery',
  shape: 'tube',
  colour: 'yellow',
  mark: 'lightning',
  truth: true,
};
const ball: Specimen = {
  name: 'Yellow ball',
  shape: 'ball',
  colour: 'yellow',
  mark: 'none',
  truth: false,
};
const blue: Specimen = { ...battery, name: 'Blue battery', colour: 'blue' };
const tray: Specimen[] = [
  battery,
  {
    name: 'Grey crate',
    shape: 'cube',
    colour: 'grey',
    mark: 'none',
    truth: false,
  },
  battery,
  ball,
  {
    name: 'Blue can',
    shape: 'tube',
    colour: 'blue',
    mark: 'none',
    truth: false,
  },
  {
    name: 'Red book',
    shape: 'flat',
    colour: 'red',
    mark: 'none',
    truth: false,
  },
];
const quiz = [
  { ...battery, name: 'Small yellow battery' },
  { ...ball, name: 'Yellow beach ball' },
  blue,
];
function ObjectArt({ item }: { item: Specimen }) {
  const colour = {
    yellow: '#ffcc55',
    blue: '#66abdc',
    red: '#eb7874',
    grey: '#a5b6ba',
  }[item.colour];
  return (
    <svg
      role="img"
      aria-label={item.name + ', ' + describeRule(item)}
      viewBox="0 0 180 110"
      className="snack-object"
    >
      <ellipse cx="90" cy="99" rx="55" ry="7" fill="#294552" />
      <g fill={colour} stroke="#132f3c" strokeWidth="4" strokeLinejoin="round">
        {item.shape === 'ball' ? (
          <>
            <circle cx="90" cy="53" r="42" />
            <path d="M66 18q48 34 12 73m-28-42q43 20 80-8" fill="none" />
          </>
        ) : item.shape === 'cube' ? (
          <>
            <path d="m46 32 40-17 46 17v52l-43 15-43-18z" />
            <path
              d="m46 32 43 17 43-17M89 49v50M54 43l28 36m0-28L54 72"
              fill="none"
            />
          </>
        ) : item.shape === 'flat' ? (
          <>
            <path d="m32 61 71-43 49 31-68 48z" />
            <path d="m32 60 2 12 50 31 68-45V47l-69 47z" fill="#f7e7cb" />
          </>
        ) : (
          <>
            <rect x="62" y="20" width="56" height="76" rx="10" />
            <ellipse cx="90" cy="23" rx="26" ry="7" />
            {item.truth && (
              <rect x="80" y="10" width="20" height="9" rx="3" fill="#b9ceca" />
            )}
          </>
        )}
        {item.mark === 'lightning' && (
          <path
            d="m94 39-16 24h12l-6 18 19-27H91z"
            fill="#263e48"
            strokeWidth="1"
          />
        )}
      </g>
    </svg>
  );
}
type Step =
  | 'intro'
  | 'train'
  | 'rule'
  | 'guess'
  | 'truth'
  | 'extra'
  | 'new-rule'
  | 'review'
  | 'close';
export default function SnackLesson({
  look,
  save,
  done,
  skip,
}: {
  look: Look;
  save: (lesson: LessonResult) => Promise<void>;
  done: () => void;
  skip: () => void;
}) {
  const [step, set] = useState<Step>('intro'),
    [examples, learn] = useState<Example[]>([]),
    [index, at] = useState(0),
    [error, fail] = useState(''),
    [busy, wait] = useState(false);
  const rule = learnRule(examples),
    item =
      (step === 'train'
        ? tray[index]
        : step === 'extra'
          ? blue
          : quiz[index]) ?? blue;
  const guessed = predict(rule, item),
    honest = examples.slice(0, 6).every((e, i) => e.snack === tray[i]!.truth),
    corrected = examples.length === 7;
  const line =
    step === 'intro'
      ? 'I want to spot snacks by myself.'
      : step === 'train'
        ? index === 0
          ? 'Show me some examples!'
          : examples[index - 1]?.snack
            ? 'A snack example! What about this one?'
            : 'I’ll remember that label. Here’s another!'
        : step === 'rule'
          ? 'I think snacks are: ' + describeRule(rule) + '.'
          : step === 'guess'
            ? guessed
              ? 'Snack!'
              : item === blue && honest
                ? 'Not yellow... not a snack?'
                : 'Not a snack!'
            : step === 'truth'
              ? guessed === item.truth
                ? 'I guessed right!'
                : 'Oops! My guess was wrong.'
              : step === 'extra'
                ? 'Oops! All my snack examples were yellow.'
                : step === 'new-rule'
                  ? "Oh! Snacks don't have to be yellow!"
                  : step === 'review'
                    ? 'My guesses are only as good as my examples.'
                    : 'Before, YOU wrote my instructions.';
  useEffect(() => {
    const engine = window.speechSynthesis;
    // Opening the local voice list early lets Android initialise its offline voices.
    if (step === 'intro') engine?.getVoices();
    if (
      step === 'guess' &&
      engine &&
      typeof SpeechSynthesisUtterance === 'function' &&
      voiceVolume() > 0
    ) {
      const voice = engine
        .getVoices()
        .find((v) => v.localService && /^en(?:-|$)/i.test(v.lang));
      if (voice) {
        const phrase = new SpeechSynthesisUtterance(line);
        phrase.voice = voice;
        phrase.volume = voiceVolume();
        phrase.rate = 0.95;
        phrase.pitch = 1.12;
        phrase.onerror = () => speak(line, 'curious');
        duckMusic(line.length > 15 ? 2.4 : 1);
        engine.speak(phrase);
        return () => {
          phrase.onerror = null;
          engine.cancel();
        };
      }
    }
    speak(
      line,
      step === 'truth' && guessed !== item.truth ? 'surprised' : 'curious',
    );
  }, [line, step, guessed, item.truth]);
  function restart() {
    learn([]);
    at(0);
    set('train');
  }
  function label(value: boolean) {
    learn([...examples, { object: item, snack: value }]);
    sound(value ? 'battery' : 'tap');
    if (step === 'extra') {
      at(0);
      set('new-rule');
    } else if (index === 5) {
      at(0);
      set('rule');
    } else at(index + 1);
  }
  async function finish() {
    wait(true);
    try {
      await save({
        rule,
        count: examples.length,
        corrected: corrected && honest,
      });
      done();
    } catch (e) {
      fail(actionError(e));
      wait(false);
    }
  }
  return (
    <main className="payoff-stage" data-lesson={step}>
      <div className="stage-tools">
        <button onClick={skip}>Skip lesson</button>
      </div>
      <div className="stage-content">
        <p className="stage-kicker">Bolt’s learning lab</p>
        <h1>
          {step === 'train'
            ? 'Example ' + (index + 1) + ' of 6'
            : step === 'guess' || step === 'truth'
              ? 'Test ' + (index + 1) + ' of 3'
              : step === 'close'
                ? 'A spark of learning'
                : 'Teach Bolt to spot snacks'}
        </h1>
        <div className="lesson-display">
          <BoltPortrait
            look={look}
            mood={
              step === 'truth' && !guessed && item.truth
                ? 'surprised'
                : 'curious'
            }
            spark
          />
          {['train', 'guess', 'truth', 'extra'].includes(step) && (
            <ObjectArt item={item} />
          )}
          {step === 'close' && <Circuits power={13} learned spark />}
        </div>
        <div className="stage-bubble" aria-live="polite">
          <p>{line}</p>
          {step === 'intro' && <p>Show me some examples!</p>}
          {step === 'truth' && (
            <p>
              {item.name}
              {item.truth
                ? ' is a battery. It IS a snack!'
                : ' is not a snack.'}
            </p>
          )}
          {step === 'extra' && <p>Can you teach me one more?</p>}
          {step === 'new-rule' && <p>My rule now: {describeRule(rule)}.</p>}
          {step === 'review' && <p>Want to teach me again?</p>}
          {step === 'close' && (
            <>
              <p>This time I found the rule from your examples.</p>
              <p>That’s how AI learns!</p>
              <p>{discoveryMessages['robots.faces']}</p>
            </>
          )}
        </div>
        {step === 'rule' && (
          <details>
            <summary>My examples</summary>
            <ol>
              {examples.map((e, i) => (
                <li key={i}>
                  {tray[i]!.name} · {e.snack ? 'Snack' : 'Not a snack'}
                </li>
              ))}
            </ol>
          </details>
        )}
        <div className="stage-buttons">
          {step === 'intro' ? (
            <button onClick={restart}>Start teaching</button>
          ) : step === 'train' || step === 'extra' ? (
            <>
              <button onClick={() => label(true)}>Snack</button>
              {step === 'train' && (
                <button onClick={() => label(false)}>Not a snack</button>
              )}
            </>
          ) : step === 'rule' || step === 'new-rule' ? (
            <button
              onClick={() => {
                at(0);
                set('guess');
              }}
            >
              Test my rule
            </button>
          ) : step === 'guess' ? (
            <button onClick={() => set('truth')}>Check guess</button>
          ) : step === 'truth' ? (
            <button
              onClick={() => {
                if (index < 2) {
                  at(index + 1);
                  set('guess');
                } else set(!honest ? 'review' : corrected ? 'close' : 'extra');
              }}
            >
              Continue
            </button>
          ) : step === 'review' ? (
            <>
              <button onClick={restart}>Teach again</button>
              <button onClick={() => set('close')}>Finish lesson</button>
            </>
          ) : (
            <button disabled={busy} onClick={() => void finish()}>
              Keep my learning spark
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    </main>
  );
}

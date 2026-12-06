import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import englishCopy from '../i18n/english/SnackLesson.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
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
import { sound, speak } from '../audio/audio';
import { Circuits } from './Brain';
import { actionError } from '../lib/actionError';
type Specimen = SnackObject & { name: string; truth: boolean };
const battery: Specimen = {
  name: englishCopy.yellowBattery,
  shape: 'tube',
  colour: 'yellow',
  mark: 'lightning',
  truth: true,
};
const ball: Specimen = {
  name: englishCopy.yellowBall,
  shape: 'ball',
  colour: 'yellow',
  mark: 'none',
  truth: false,
};
const blue: Specimen = {
  ...battery,
  name: englishCopy.blueBattery,
  colour: 'blue',
};
const tray: Specimen[] = [
  battery,
  {
    name: englishCopy.greyCrate,
    shape: 'cube',
    colour: 'grey',
    mark: 'none',
    truth: false,
  },
  battery,
  ball,
  {
    name: englishCopy.blueCan,
    shape: 'tube',
    colour: 'blue',
    mark: 'none',
    truth: false,
  },
  {
    name: englishCopy.redBook,
    shape: 'flat',
    colour: 'red',
    mark: 'none',
    truth: false,
  },
];
const quiz = [
  { ...battery, name: englishCopy.smallYellowBattery },
  { ...ball, name: englishCopy.yellowBeachBall },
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
      aria-label={message(englishCopy.objectDescription, {
        name: message(item.name),
        rule: describeRule(item, message),
      })}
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
      ? englishCopy.iWantToSpotSnacksByMyself
      : step === 'train'
        ? index === 0
          ? englishCopy.showMeSomeExamples
          : examples[index - 1]?.snack
            ? englishCopy.aSnackExampleWhatAboutThisOne
            : englishCopy.illRememberThatLabelHeresAnother
        : step === 'rule'
          ? message(englishCopy.iThinkSnacksAreRule, {
              rule: describeRule(rule, message),
            })
          : step === 'guess'
            ? guessed
              ? englishCopy.snack2
              : item === blue && honest
                ? englishCopy.notYellowNotASnack
                : englishCopy.notASnack2
            : step === 'truth'
              ? guessed === item.truth
                ? englishCopy.iGuessedRight
                : englishCopy.oopsMyGuessWasWrong
              : step === 'extra'
                ? englishCopy.oopsAllMySnackExamplesWereYellow
                : step === 'new-rule'
                  ? englishCopy.ohSnacksDontHaveToBeYellow
                  : step === 'review'
                    ? englishCopy.myGuessesAreOnlyAsGoodAsMyExamples
                    : englishCopy.beforeYOUWroteMyInstructions;
  useEffect(() => {
    speak(
      line,
      step === 'truth' && guessed !== item.truth ? 'surprised' : 'curious',
    );
  }, [line, step, guessed, item.truth]);
  const proceed = useNarratedAdvance(line);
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
        <button onClick={() => proceed(skip, true)}>
          {message(englishCopy.skipLesson)}
        </button>
      </div>
      <div className="stage-content">
        <Speaker />
        <p className="stage-kicker">{message(englishCopy.robotSLearningLab)}</p>
        <h1>
          {step === 'train'
            ? message(englishCopy.exampleValueOf6, { value: index + 1 })
            : step === 'guess' || step === 'truth'
              ? message(englishCopy.testValueOf3, { value: index + 1 })
              : step === 'close'
                ? message(englishCopy.aSparkOfLearning)
                : message(englishCopy.teachRobotToSpotSnacks)}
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
          <Speaker text={line} />
          <p>{display(line)}</p>
          {step === 'intro' && <p>{message(englishCopy.showMeSomeExamples)}</p>}
          {step === 'truth' && (
            <p>
              {message(
                item.truth
                  ? englishCopy.isABatteryItISASnack
                  : englishCopy.isNotASnack,
                { name: message(item.name) },
              )}
            </p>
          )}
          {step === 'extra' && (
            <p>{message(englishCopy.canYouTeachMeOneMore)}</p>
          )}
          {step === 'new-rule' && (
            <p>
              {message(englishCopy.myRuleNowValue, {
                value: describeRule(rule, message),
              })}
            </p>
          )}
          {step === 'review' && (
            <p>{message(englishCopy.wantToTeachMeAgain)}</p>
          )}
          {step === 'close' && (
            <>
              <p>
                {message(englishCopy.thisTimeIFoundTheRuleFromYourExamples)}
              </p>
              <p>{message(englishCopy.thatsHowAILearns)}</p>
              <p>{display(discoveryMessages['robots.faces'])}</p>
            </>
          )}
        </div>
        {step === 'rule' && (
          <details>
            <summary>{message(englishCopy.myExamples)}</summary>
            <ol>
              {examples.map((e, i) => (
                <li key={i}>
                  {display(tray[i]!.name)} ·{' '}
                  {e.snack
                    ? message(englishCopy.snack)
                    : message(englishCopy.notASnack)}
                </li>
              ))}
            </ol>
          </details>
        )}
        <div className="stage-buttons">
          {step === 'intro' ? (
            <button onClick={() => proceed(restart)}>
              {message(englishCopy.startTeaching)}
            </button>
          ) : step === 'train' || step === 'extra' ? (
            <>
              <button onClick={() => proceed(() => label(true))}>
                {message(englishCopy.snack)}
              </button>
              {step === 'train' && (
                <button onClick={() => proceed(() => label(false))}>
                  {message(englishCopy.notASnack)}
                </button>
              )}
            </>
          ) : step === 'rule' || step === 'new-rule' ? (
            <button
              onClick={() =>
                proceed(() => {
                  at(0);
                  set('guess');
                })
              }
            >
              {message(englishCopy.testMyRule)}
            </button>
          ) : step === 'guess' ? (
            <button onClick={() => proceed(() => set('truth'))}>
              {message(englishCopy.checkGuess)}
            </button>
          ) : step === 'truth' ? (
            <button
              onClick={() =>
                proceed(() => {
                  if (index < 2) {
                    at(index + 1);
                    set('guess');
                  } else
                    set(!honest ? 'review' : corrected ? 'close' : 'extra');
                })
              }
            >
              {message(englishCopy.continue)}
            </button>
          ) : step === 'review' ? (
            <>
              <button onClick={() => proceed(restart)}>
                {message(englishCopy.teachAgain)}
              </button>
              <button onClick={() => proceed(() => set('close'))}>
                {message(englishCopy.finishLesson)}
              </button>
            </>
          ) : (
            <button
              disabled={busy}
              onClick={() => proceed(() => void finish())}
            >
              {message(englishCopy.keepMyLearningSpark)}
            </button>
          )}
        </div>
        {error && <p role="alert">{display(error)}</p>}
      </div>
    </main>
  );
}

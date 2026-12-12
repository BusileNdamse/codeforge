import { BoltPortrait } from '../world/BoltPortrait';
import labels from '../i18n/english/Screens.json';
import { appearance } from '@codeforge/content';
import englishCopy from '../i18n/english/Quiz.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
import { canvasPalette, drawBolt } from '../world/bolt';
import { useLayoutEffect, useRef, useState } from 'react';
import { BlockIcon } from '../blocks/BlockIcon';
import { PlanBlock } from '../blocks/PlanBlock';
import type { Answer } from '../save/database';
import type { IndexedDbProgressStore } from '../save/saves';
import { newId } from '../lib/id';
import { actionError } from '../lib/actionError';
import './playtest.css';
export type Stage = 'opening' | 'lab-boss' | 'can-boss';
const cells = ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'];
function QuizBolt() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(80, 0, 0, 80, 40, 40);
    ctx.clearRect(-0.5, -0.5, 1, 1);
    drawBolt(
      ctx,
      canvasPalette(canvas),
      false,
      0,
      false,
      undefined,
      'idle',
      false,
      'E',
    );
  }, []);
  return (
    <canvas
      ref={ref}
      width={80}
      height={80}
      style={{ width: 40, height: 40 }}
      role="img"
      aria-label={message(englishCopy.robotFacingRight)}
    />
  );
}
function PictureGrid({
  start,
  target,
  wave = false,
  pick,
}: {
  start: string;
  target: string;
  wave?: boolean;
  pick?: (cell: string) => void;
}) {
  return (
    <div
      className="picture-grid"
      aria-label={message(englishCopy.threeByThreeGrid)}
    >
      {cells.map((cell) => {
        const inside =
          cell === start ? (
            <QuizBolt />
          ) : cell === target ? (
            <BlockIcon name={wave ? 'wave' : 'power'} />
          ) : (
            cell
          );
        return pick ? (
          <button
            key={cell}
            aria-label={message(englishCopy.tileCell, { cell: cell })}
            onClick={() => pick(cell)}
          >
            {inside}
            {(cell === start || cell === target) && <small>{cell}</small>}
          </button>
        ) : (
          <span key={cell}>{inside}</span>
        );
      })}
    </div>
  );
}
export default function Quiz({
  stage,
  store,
  done,
}: {
  stage: Stage;
  store: IndexedDbProgressStore;
  done: () => void;
}) {
  const b = stage === 'lab-boss',
    form = b ? 'B' : 'A';
  const [answers, setAnswers] = useState<Answer[]>([]),
    [order, setOrder] = useState<string[]>([]),
    [error, fail] = useState(''),
    [busy, wait] = useState(false);
  const [id] = useState(newId),
    [opened] = useState(() => performance.now()),
    since = useRef(opened);
  const n = answers.length;
  const plans = b
    ? ['move()', 'turn_left()', 'move()']
    : ['move()', 'turn_right()', 'move()'];
  const keys = [
    b ? 'B1' : 'B3',
    '2',
    b ? 'turn_left(),move(),pick_up()' : 'turn_right(),move(),pick_up()',
    b ? 'turn_right()' : 'turn_left()',
    b ? '8' : '6',
    englishCopy.itMayMissTheNewBattery,
    b ? 'move()' : 'turn_right()',
    b ? englishCopy.batteryFound : englishCopy.reachesGlow,
    englishCopy.every,
    b ? 'glide(4)' : '3',
  ];
  const prompts = [
    englishCopy.whereWillRobotStop,
    englishCopy.whichBlockIsTheBug,
    englishCopy.tapTheThreeBlocksInOrderToCollectTheBattery,
    b
      ? englishCopy.whichLineMakesRobotTurnRight
      : englishCopy.whichLineMakesRobotTurnLeft,
    message(englishCopy.repeatMoves, { count: b ? 4 : 3 }),
    message(englishCopy.unfamiliarBattery, {
      training: message(b ? englishCopy.green : englishCopy.yellow),
      newColour: message(b ? englishCopy.red : englishCopy.blue),
    }),
    b ? englishCopy.branchB : englishCopy.branchA,
    b ? englishCopy.whileB : englishCopy.whileA,
    b ? englishCopy.routineB : englishCopy.routineA,
    b ? englishCopy.slotB : englishCopy.slotA,
  ];
  async function answer(value: string) {
    if (busy) return;
    const now = performance.now(),
      next = [
        ...answers,
        {
          question: n + 1,
          answer: value,
          correct: value === keys[n],
          ms: Math.round(now - since.current),
        },
      ];
    if (n === keys.length - 1) {
      wait(true);
      try {
        await store.saves.record({
          id,
          profileId: store.data.profile.id,
          form,
          stage,
          at: Date.now(),
          answers: next,
        });
      } catch (e) {
        fail(actionError(e));
        wait(false);
        return;
      }
    }
    since.current = performance.now();
    setOrder([]);
    setAnswers(next);
  }
  const start = n === 0 ? 'A2' : 'B2',
    target = b ? 'B1' : 'B3';
  return (
    <main className="playtest quiz-scene">
      <article>
        <Speaker />
        <div className="quiz-guide" data-react={n > 0} key={n}>
          <BoltPortrait
            still
            look={appearance(
              store.data.companion,
              store.data.profile.colour,
              store.data.levels,
            )}
            mood={n ? 'happy' : 'curious'}
          />
        </div>
        {n === keys.length ? (
          <>
            <BlockIcon name="star" />
            <h1>{message(englishCopy.quizFinisher)}</h1>
            <p>{message(englishCopy.thanksRobotLearnedALotAboutYou)}</p>
            <button onClick={done}>{message(englishCopy.continue)}</button>
          </>
        ) : (
          <>
            <div className="quiz-dots" aria-hidden="true">
              {keys.map((_, i) => (
                <i
                  key={i}
                  className={i === n ? 'current' : i < n ? 'done' : ''}
                />
              ))}
            </div>
            <small className="sr-only">
              {message(englishCopy.quizProgress, {
                value: n + 1,
                total: keys.length,
              })}
            </small>
            <h1>{display(prompts[n])}</h1>
            {n < 3 && (
              <p className="sr-only">
                {message(englishCopy.robotStartsAtStartFacingRight, {
                  start: display(start),
                })}
                {n === 1
                  ? message(englishCopy.reachTargetThenWave, { target: target })
                  : n === 2
                    ? message(englishCopy.theBatteryIsAtTarget, {
                        target: target,
                      })
                    : ''}
              </p>
            )}
            {n === 0 && (
              <>
                <div className="quiz-plan">
                  {plans.map((line, i) => (
                    <PlanBlock key={i} line={line} />
                  ))}
                </div>
                <PictureGrid
                  start={start}
                  target=""
                  pick={(cell) => void answer(cell)}
                />
              </>
            )}
            {n === 1 && (
              <>
                <PictureGrid start={start} target={target} wave />
                <p>
                  {message(labels.moveFirst, {
                    direction: message(
                      b ? englishCopy.left : englishCopy.right,
                    ),
                  })}
                </p>
                <div className="quiz-options">
                  {[
                    b ? 'turn_left()' : 'turn_right()',
                    'turn_right()',
                    'wave()',
                  ].map((line, i) => (
                    <button key={i} onClick={() => void answer(String(i + 1))}>
                      {i + 1}. <PlanBlock line={line} />
                    </button>
                  ))}
                </div>
              </>
            )}
            {n === 2 && (
              <>
                <PictureGrid start={start} target={target} />
                <p>
                  {message(englishCopy.yourPlanValue, {
                    value: display(
                      order.join(', then ') || englishCopy.chooseTheFirstBlock,
                    ),
                  })}
                </p>
                <div className="quiz-options">
                  {[
                    'pick_up()',
                    'move()',
                    b ? 'turn_left()' : 'turn_right()',
                  ].map((line) => (
                    <button
                      key={line}
                      disabled={order.includes(line)}
                      onClick={() => {
                        const next = [...order, line];
                        if (next.length === 3) void answer(next.join(','));
                        else setOrder(next);
                      }}
                    >
                      <PlanBlock line={line} />
                    </button>
                  ))}
                </div>
                <button disabled={!order.length} onClick={() => setOrder([])}>
                  {message(englishCopy.startAgain)}
                </button>
              </>
            )}
            {n === 4 && (
              <div className="quiz-plan">
                {[
                  'for i in range(' + (b ? 4 : 3) + '):',
                  'move()',
                  'move()',
                ].map((line, i) => (
                  <PlanBlock key={i} line={line} />
                ))}
              </div>
            )}
            {n === 5 && (
              <svg
                role="img"
                aria-label={message(
                  englishCopy.threeTrainingBatteriesAndANewBattery,
                )}
                width="236"
                height="66"
                viewBox="0 0 236 66"
              >
                {[0, 1, 2, 3].map((i) => (
                  <g
                    key={i}
                    transform={
                      'translate(' + (i * 47 + (i === 3 ? 24 : 0)) + ',5)'
                    }
                  >
                    <rect
                      x="13"
                      y="0"
                      width="14"
                      height="6"
                      rx="2"
                      fill="#314952"
                    />
                    <rect
                      x="4"
                      y="6"
                      width="32"
                      height="44"
                      rx="6"
                      stroke="#314952"
                      strokeWidth="3"
                      fill={
                        i === 3
                          ? b
                            ? '#d77a69'
                            : '#63abd0'
                          : b
                            ? '#83bb8b'
                            : '#ffd46a'
                      }
                    />
                    <path d="m22 13-10 17h7l-2 12 11-19h-8z" fill="#314952" />
                  </g>
                ))}
              </svg>
            )}
            {n >= 3 && (
              <div className="quiz-options">
                {(n === 3 || n >= 6) && (
                  <span className="question-pic">
                    <BlockIcon
                      name={
                        n >= 8
                          ? 'notebook'
                          : n === 3
                            ? b
                              ? 'turn_right'
                              : 'turn_left'
                            : n === 6
                              ? 'eye'
                              : 'repeat'
                      }
                    />
                  </span>
                )}
                {(n === 9
                  ? b
                    ? ['glide(1)', 'glide(2)', 'glide(4)']
                    : ['1', '3', '5']
                  : n === 8
                    ? [englishCopy.first, englishCopy.every, englishCopy.last]
                    : n === 7
                      ? [
                          englishCopy.afterOneStep,
                          englishCopy.batteryFound,
                          englishCopy.reachesGlow,
                        ]
                      : n === 6
                        ? ['turn_right()', 'wave()', 'move()']
                        : n === 3
                          ? ['move()', 'turn_left()', 'turn_right()']
                          : n === 4
                            ? b
                              ? ['2', '4', '6', '8']
                              : ['2', '3', '5', '6']
                            : [
                                englishCopy.itKnowsEveryBattery,
                                englishCopy.itMayMissTheNewBattery,
                                englishCopy.itChangesTheBatteryColour,
                              ]
                ).map((v) => (
                  <button
                    disabled={busy}
                    key={v}
                    onClick={() => void answer(v)}
                  >
                    {n === 3 ? <code>{v}</code> : display(v)}
                  </button>
                ))}
              </div>
            )}
            {error && <p role="alert">{display(error)}</p>}
          </>
        )}
      </article>
    </main>
  );
}

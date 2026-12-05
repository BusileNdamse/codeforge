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
      aria-label="Bolt facing right"
    />
  );
}
function PictureGrid({
  start,
  target,
  pick,
}: {
  start: string;
  target: string;
  pick?: (cell: string) => void;
}) {
  return (
    <div className="picture-grid" aria-label="Three by three grid">
      {cells.map((cell) => {
        const inside =
          cell === start ? (
            <QuizBolt />
          ) : cell === target ? (
            <BlockIcon name="power" />
          ) : (
            cell
          );
        return pick ? (
          <button
            key={cell}
            aria-label={'Tile ' + cell}
            onClick={() => pick(cell)}
          >
            {inside}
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
    'It may miss the new battery',
  ];
  const prompts = [
    'Where will Bolt stop?',
    'Which block is the bug?',
    'Tap the three blocks in order to collect the battery.',
    b
      ? 'Which line makes Bolt turn right?'
      : 'Which line makes Bolt turn left?',
    `Repeat ${b ? 4 : 3} times: move, move. How many steps?`,
    `Bolt only ever saw ${b ? 'green' : 'yellow'} batteries. What will he think of a ${b ? 'red' : 'blue'} battery?`,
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
    if (n === 5) {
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
    <main className="playtest">
      <article><Speaker />
        {n === 6 ? (
          <>
            <BlockIcon name="star" />
            <h1>Quiz finisher</h1>
            <p>Thanks! Bolt learned a lot about you.</p>
            <button onClick={done}>Continue</button>
          </>
        ) : (
          <>
            <small>Quiz for Bolt · {n + 1} of 6</small>
            <h1>{prompts[n]}</h1>
            {n < 3 && (
              <p>
                Bolt starts at {start}, facing right.
                {n === 1
                  ? ' Reach ' + target + ', then wave.'
                  : n === 2
                    ? ' The battery is at ' + target + '.'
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
                <PictureGrid start={start} target={target} />
                <p>
                  Bolt turns {b ? 'left' : 'right'} toward the goal. Find the
                  next block to fix.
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
                  Your plan: {order.join(', then ') || 'Choose the first block'}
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
                  Start again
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
                aria-label="Three training batteries and a new battery"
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
                {(n === 3
                  ? ['move()', 'turn_left()', 'turn_right()']
                  : n === 4
                    ? b
                      ? ['2', '4', '6', '8']
                      : ['2', '3', '5', '6']
                    : [
                        'It knows every battery',
                        'It may miss the new battery',
                        'It changes the battery colour',
                      ]
                ).map((v) => (
                  <button
                    disabled={busy}
                    key={v}
                    onClick={() => void answer(v)}
                  >
                    {n === 3 ? <code>{v}</code> : v}
                  </button>
                ))}
              </div>
            )}
            {error && <p role="alert">{error}</p>}
          </>
        )}
      </article>
    </main>
  );
}

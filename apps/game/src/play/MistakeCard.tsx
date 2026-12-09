import { useEffect } from 'react';
import { speak } from '../audio/audio';
import { stopReading } from '../audio/narration';
import { BlockIcon } from '../blocks/BlockIcon';
import { message } from '../i18n/messages';
import play from '../i18n/english/Play.json';
import canyon from '../i18n/english/Railway.json';
import grove from '../i18n/english/Grove.json';
import type { Mistake } from './mistake';

export function mistakeLine(p: Mistake) {
  if (p.sensor) {
    const clues = {
      path_clear: [grove.pathNo, grove.pathYes],
      on_battery: [grove.batteryNo, grove.batteryYes],
      on_crate: [grove.crateNo, grove.crateYes],
      carrying_crate: [grove.handsNo, grove.handsYes],
      at_goal: [grove.goalNo, grove.goalYes],
    };
    const key = p.sensor.command;
    if (key in clues) {
      const pair = clues[key as keyof typeof clues];
      return message(grove.eyeReport, {
        world: p.world,
        clue: message(pair[Number(p.sensor.answer)]!),
      });
    }
  }
  const lines = {
    turn: p.turn === 'turn_right' ? play.rightHand : play.leftHand,
    short: play.shortPath,
    long: play.longPath,
    wall: play.wallStep,
    hole: play.holeStep,
    repeatCount: canyon.countPass,
    repeatBody: canyon.chunkBlocks,
    grab: play.grabHere,
    drop: play.dropHere,
    sensor: play.watch,
    while: play.watch,
  };
  return message(lines[p.kind], { step: p.step });
}
export function MistakeCard({
  picture: p,
  board,
  done,
  hints,
  retry,
  smaller,
}: {
  picture: Mistake;
  board: readonly string[];
  done: () => void;
  hints: () => void;
  retry?: (() => void) | undefined;
  smaller?: (() => void) | undefined;
}) {
  const line = mistakeLine(p);
  useEffect(() => {
    speak(line, 'curious');
    return stopReading;
  }, [line]);
  const cell = 20,
    cx = (n: number) => cell * n + 10;
  const marks =
    p.kind === 'short' || p.kind === 'long'
      ? [
          ...p.path.slice(1).map((pos, i) => ({ ...pos, number: i + 1 })),
          ...(p.marks ?? []),
        ]
      : p.marks;
  const w = board[0]!.length * cell,
    h = board.length * cell;
  const angle = { N: 0, E: 90, S: 180, W: 270 }[p.robot.facing];
  // At phone size the hands need a close-up. Other diagrams keep the full route in view.
  const bounds =
    p.kind === 'turn'
      ? [cx(p.robot.x) - 25, cx(p.robot.y) - 23, 50, 46]
      : [-3, -3, w + 6, h + 6];
  const hand = p.kind === 'grab' || p.kind === 'drop';
  return (
    <section
      className={retry ? 'mistake-card board-toast' : 'mistake-card'}
      data-mistake={p.kind}
      aria-label={line}
    >
      <div className="mistake-picture">
        <svg viewBox={bounds.join(' ')} role="img" aria-label={line}>
          {board.flatMap((row, y) =>
            [...row].map((tile, x) => (
              <g key={y + ',' + x}>
                <rect
                  x={x * cell}
                  y={y * cell}
                  width="19"
                  height="19"
                  rx="3"
                  fill={
                    tile === '#'
                      ? '#586d79'
                      : tile === 'o'
                        ? '#080f17'
                        : '#264c50'
                  }
                />
                {tile === 'b' && (
                  <path
                    d="m11 3-6 8h4l-1 6 7-10h-5z"
                    transform={'translate(' + x * cell + ' ' + y * cell + ')'}
                    fill="#ffcc58"
                  />
                )}
                {tile === 'c' && (
                  <rect
                    x={x * cell + 4}
                    y={y * cell + 4}
                    width="12"
                    height="12"
                    fill="#cb845a"
                    stroke="#ffdd9d"
                  />
                )}
                {tile === 'P' && (
                  <path
                    d="m2 13 11-11m-6 16 11-11"
                    transform={'translate(' + x * cell + ' ' + y * cell + ')'}
                    stroke="#ffdc86"
                    strokeWidth="2"
                  />
                )}
              </g>
            )),
          )}
          <polyline
            points={p.path.map((v) => cx(v.x) + ',' + cx(v.y)).join(' ')}
            stroke="#9af3b4"
            fill="none"
            strokeWidth="3"
            strokeDasharray="4 2"
          />
          <rect
            className={hand ? 'mistake-pulse' : undefined}
            x={cx(p.target.x) - 8}
            y={cx(p.target.y) - 8}
            width="16"
            height="16"
            rx="4"
            fill="none"
            stroke="#ffd56a"
            strokeWidth="3"
          />
          <g
            transform={
              'translate(' +
              cx(p.robot.x) +
              ' ' +
              cx(p.robot.y) +
              ') rotate(' +
              angle +
              ')'
            }
          >
            <g
              className={
                p.kind === 'turn' ? 'mistake-turn ' + p.turn : undefined
              }
            >
              <rect
                x="-7"
                y="-7"
                width="14"
                height="14"
                rx="4"
                fill="#79e7d4"
              />
              <path
                d="m-3 -2 3 -3 3 3"
                fill="none"
                stroke="#12383e"
                strokeWidth="2"
              />
              {(p.kind === 'turn' || hand) && (
                <g
                  className={hand ? 'mistake-pulse' : undefined}
                  fill="#ffd56a"
                >
                  <circle cx="-10" cy="0" r="4" />
                  <circle cx="10" cy="0" r="4" />
                </g>
              )}
              {p.kind === 'turn' && (
                <g fontSize="7" textAnchor="middle" fontWeight="bold">
                  <path
                    d="m-13 -4-5 4 5 4m26-8 5 4-5 4"
                    fill="none"
                    stroke="#ffd56a"
                    strokeWidth="2"
                  />
                  <text
                    x="-10"
                    y="2"
                    transform={'rotate(' + -angle + ' -10 0)'}
                  >
                    {message(play.leftMark)}
                  </text>
                  <text x="10" y="2" transform={'rotate(' + -angle + ' 10 0)'}>
                    {message(play.rightMark)}
                  </text>
                </g>
              )}
            </g>
          </g>
          {p.expectedStops
            ?.filter(
              (s) =>
                !p.marks?.some(
                  (m) => m.number === s.number && m.x === s.x && m.y === s.y,
                ),
            )
            .map((s) => (
              <g key={s.number}>
                <circle
                  cx={cx(s.x)}
                  cy={cx(s.y)}
                  r="7"
                  stroke="#ffdc86"
                  fill="#18353b"
                  strokeDasharray="2 1"
                />
                <text
                  x={cx(s.x)}
                  y={cx(s.y) + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#fff2c6"
                >
                  {s.number}
                </text>
              </g>
            ))}
          {marks?.map((m, i) => (
            <g key={i}>
              <circle cx={cx(m.x)} cy={cx(m.y)} r="6" fill="#fff1bf" />
              <text
                x={cx(m.x)}
                y={cx(m.y) + 4}
                textAnchor="middle"
                fontSize="11"
                fill="#142932"
              >
                {m.number}
              </text>
            </g>
          ))}
        </svg>
        {p.sensor && <BlockIcon name="eye" />}
        {hand && <BlockIcon name={p.kind === 'grab' ? 'pick_up' : 'drop'} />}
        {p.blocks && (
          <span>
            {p.blocks.map((b, i) => (
              <BlockIcon key={i} name={b === 'move_forward' ? 'move' : b} />
            ))}
          </span>
        )}
      </div>
      <div>
        <strong>{retry ? message(play.again, { goal: line }) : line}</strong>
        <div className="mistake-actions">
          <button onClick={hints}>{message(play.next)}</button>
          {retry && <button onClick={retry}>{message(play.retry)}</button>}
          {smaller && <button onClick={smaller}>{message(play.easier)}</button>}
          <button onClick={done}>{message(play.done)}</button>
        </div>
      </div>
    </section>
  );
}

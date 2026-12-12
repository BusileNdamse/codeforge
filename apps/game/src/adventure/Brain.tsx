import grove from '../i18n/english/Grove.json';
import englishCopy from '../i18n/english/Brain.json';
import { display, message } from '../i18n/messages';
import { useEffect, useRef, useState } from 'react';
import { brainParts } from '@codeforge/content';
import { Picture } from '../menu/Picture';
import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
const nodes = [
  [48, 64],
  [76, 33],
  [115, 26],
  [153, 42],
  [169, 76],
  [129, 89],
  [88, 80],
] as const;
export function Circuits({
  sensing = 0,
  repeating = 0,
  power,
  learned,
  spark = false,
}: {
  sensing?: number;
  repeating?: number;
  power: number;
  learned: boolean;
  spark?: boolean;
}) {
  return (
    <svg viewBox="0 0 220 116" className="circuits" aria-hidden="true">
      <path
        d="M32 72Q17 42 49 33Q53 9 84 17Q109 1 132 16Q164 6 175 30Q209 38 196 66Q205 100 170 102L146 96Q108 117 86 100Q43 112 32 72Z"
        fill="#243f49"
        stroke="#a1c6af"
        strokeWidth="3"
      />
      <path
        d="M48 64L76 33 115 26 153 42 169 76 129 89 88 80 48 64M76 33L88 80 153 42"
        fill="none"
        stroke="#88ada2"
        strokeWidth="2"
      />
      {nodes.map(([x, y], i) => (
        <g key={x} className={spark && i === 6 ? 'spark-node' : ''}>
          <circle
            cx={x}
            cy={y}
            r="12"
            fill={
              (i === 2 && sensing > 0) ||
              (i === 1 && repeating > 0) ||
              (i === 0 && power > 0) ||
              (i === 6 && spark)
                ? '#f6c16f'
                : '#28444f'
            }
            stroke="#ebd6a8"
            strokeWidth="2"
          />
          {(i === 0 ||
            (i === 2 && sensing > 0) ||
            (i === 1 && repeating > 0)) && (
            <circle
              cx={x}
              cy={y}
              r="16"
              fill="none"
              stroke="#ffca73"
              pathLength="13"
              strokeDasharray={
                (i === 2
                  ? sensing
                  : i === 1
                    ? repeating
                    : learned
                      ? 13
                      : power) + ' 13'
              }
            />
          )}
          <text
            x={x}
            y={y + 4}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill={
              (i === 2 && sensing > 0) ||
              (i === 1 && repeating > 0) ||
              (i === 0 && power > 0) ||
              (i === 6 && spark)
                ? '#243943'
                : '#fff5df'
            }
          >
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
export default function Brain({
  routines = false,
  sensing = 0,
  repeating = 0,
  power,
  learned,
  back,
  destination,
  teach,
  skills,
  spark = false,
}: {
  repeating?: number;
  power: number;
  learned: boolean;
  back: () => void;
  destination?: string;
  routines?: boolean;
  sensing?: number;
  teach: () => void;
  skills: () => void;
  spark?: boolean;
}) {
  const [selected, select] = useState<number | null>(null);
  const icons = [
    'move',
    'repeat',
    'eye',
    'gear',
    'notes',
    'target',
    'spark',
  ] as const;
  const reveal = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selected !== null) reveal.current?.scrollIntoView({ block: 'nearest' });
  }, [selected]);
  const state = (i: number) =>
    i === 3 && routines
      ? message(englishCopy.learned)
      : i === 2 && sensing
        ? sensing === 13
          ? message(englishCopy.learned)
          : message(grove.sensingProgress, { count: sensing })
        : i
          ? i === 1 && repeating
            ? repeating === 13
              ? message(englishCopy.learned)
              : message(englishCopy.learningNowRepeating13, {
                  repeating: repeating,
                })
            : i === 6 && spark
              ? message(englishCopy.firstSpark)
              : message(englishCopy.ahead)
          : learned
            ? message(englishCopy.learned)
            : message(englishCopy.learningNowPower13, {
                power: power,
              });
  return (
    <main className="scene-page neural-scene">
      <header className="picture-actions">
        <button onClick={back}>
          <Picture
            icon="back"
            label={destination ?? message(englishCopy.back)}
          />
        </button>
        <button onClick={skills}>
          <Picture icon="notes" label={message(labels.notes)} />
        </button>
      </header>
      <h1>{message(englishCopy.robotSBrain)}</h1>
      <div className="neural-board">
        <svg
          viewBox="0 0 300 350"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M150 19C112 4 85 24 80 48 32 41 10 80 24 122 0 159 19 192 33 200 12 264 65 298 97 285 102 331 135 341 150 326 183 344 210 321 214 293 260 298 285 265 268 228 303 188 291 151 276 136 292 80 263 48 226 49 215 15 176 8 150 19Z"
            fill="#315e65"
            stroke="#87bdab"
            strokeWidth="5"
          />
          <path
            d="m150 48-77 62 154 0-77 61-77 63h154l-77 64V48M73 110v124m154-124v124"
            fill="none"
            stroke="#99b99c"
            strokeWidth="3"
          />
        </svg>
        <ol className="skills-route">
          {brainParts.map(([name, region], i) => (
            <li key={name}>
              <button
                className={
                  (i === 0 && power) ||
                  (i === 1 && repeating) ||
                  (i === 3 && routines) ||
                  (i === 2 && sensing) ||
                  (i === 6 && spark)
                    ? 'lit'
                    : ''
                }
                aria-expanded={selected === i}
                aria-label={[display(name), display(region), state(i)].join(
                  ' ',
                )}
                onClick={() => select(selected === i ? null : i)}
              >
                <BlockIcon name={icons[i]!} />
                <span>{display(name)}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {selected !== null && (
        <section ref={reveal} className="brain-reveal" key={selected}>
          <BlockIcon name={icons[selected]!} />
          <h2>{display(brainParts[selected]![0])}</h2>
          <p>{display(brainParts[selected]![2])}</p>
          <details>
            <summary>{message(labels.more)}</summary>
            <p className="example">{display(brainParts[selected]![3])}</p>
            {learned && selected === 6 && (
              <button onClick={teach}>
                {message(englishCopy.teachRobotAgain)}
              </button>
            )}
          </details>
        </section>
      )}
    </main>
  );
}

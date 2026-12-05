import grove from '../i18n/english/Grove.json';
import englishCopy from '../i18n/english/Brain.json';
import { display, message } from '../i18n/messages';
import { useState } from 'react';
import { brainParts, type Look } from '@codeforge/content';
import { BoltPortrait } from '../world/BoltPortrait';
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
  sensing = 0,
  repeating = 0,
  power,
  learned,
  back,
  look,
  teach,
  skills,
  spark = false,
}: {
  repeating?: number;
  power: number;
  learned: boolean;
  back: () => void;
  sensing?: number;
  teach: () => void;
  skills: () => void;
  spark?: boolean;
  look: Look;
}) {
  const [selected, select] = useState<number | null>(null);
  return (
    <main className="adventure-page">
      <article>
        <button onClick={back}>{message(englishCopy.back)}</button>
        <h1>{message(englishCopy.robotSBrain)}</h1>
        <div className="brain-intro">
          <BoltPortrait look={look} mood="curious" />
          <p>
            {message(englishCopy.everySkillYouTeachMeBecomesPartOfMyBrain)}
            <br />
            {message(englishCopy.withAllOfThemICanLearnByMyselfThatsAI)}
          </p>
        </div>
        <Circuits
          sensing={sensing}
          repeating={repeating}
          power={power}
          learned={learned}
          spark={spark}
        />
        <button onClick={skills}>{message(englishCopy.whatYouCanDoNow)}</button>
        {learned && (
          <button onClick={teach}>
            {message(englishCopy.teachRobotAgain)}
          </button>
        )}
        <ol className="skills-route">
          {brainParts.map(([name, region, skill, example], i) => (
            <li key={name}>
              <button
                aria-expanded={selected === i}
                onClick={() => select(selected === i ? null : i)}
              >
                <strong>{display(name)}</strong>
                <span>{display(region)}</span>
                <em>
                  {i === 2 && sensing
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
                          })}
                </em>
              </button>
              <p>{display(skill)}</p>
              {selected === i && <p className="example">{display(example)}</p>}
            </li>
          ))}
        </ol>
      </article>
    </main>
  );
}

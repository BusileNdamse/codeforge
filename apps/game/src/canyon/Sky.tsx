import copy from '../i18n/english/Menu.json';
import grove from '../i18n/english/Grove.json';

import englishCopy from '../i18n/english/Sky.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import { brainParts } from '@codeforge/content';
import './canyon.css';
import { PointHand } from '../story/PointHand';
const islands = [
  [25, 12],
  [73, 25],
  [32, 40],
  [72, 54],
  [24, 67],
  [71, 78],
  [34, 91],
] as const;
export default function Sky({
  guide,
  current,
  due,
  power,
  unlocked,
  enter,
  groveUnlocked,
  factoryOpen,
  enterFactory,
  enterGrove,
}: {
  factoryOpen: boolean;
  enterFactory: () => void;
  groveUnlocked: boolean;
  enterGrove: () => void;
  due: boolean[];
  guide: boolean;
  current: number;
  power: number;
  unlocked: boolean;
  enter: (canyon: boolean) => void;
}) {
  return (
    <div className="sky-route">
      <svg
        className="sky-chart"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[
          [8, 20],
          [81, 8],
          [49, 46],
          [11, 58],
          [88, 65],
          [5, 80],
          [68, 96],
        ].map(([x, y]) => (
          <path
            key={x}
            transform={`translate(${x} ${y})`}
            d="M-13 0q2-2 5-1 2-3 5-2 3-3 6 0 4-1 6 1l4 2z"
            fill="#ffe6c4"
            opacity=".42"
          />
        ))}
        <polyline
          points={islands.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke="#ffe0a3"
          strokeWidth="0.6"
          strokeDasharray="1.2 1.1"
        />
      </svg>
      {brainParts.map(([, region], i) => (
        <button
          key={region}
          className={current === i ? 'sky-current' : undefined}
          aria-current={current === i ? 'location' : undefined}
          aria-describedby={
            (i === 1 && !unlocked) || (i === 2 && !groveUnlocked)
              ? 'unlock-' + i
              : undefined
          }
          aria-label={[
            i === 0 ? message(englishCopy.forgeLab) : display(region),
            i === 1 && unlocked
              ? message(englishCopy.boardTheAirship)
              : i === 2 && groveUnlocked
                ? message(grove.enter)
                : (i > 2 && !(i === 3 && factoryOpen)) ||
                    (i === 1 && !unlocked) ||
                    (i === 2 && !groveUnlocked)
                  ? message(copy.locked)
                  : '',
          ]
            .filter(Boolean)
            .join(' · ')}
          style={{ left: islands[i]![0] + '%', top: islands[i]![1] + '%' }}
          aria-disabled={
            (i > 1 &&
              !(i === 2 && groveUnlocked) &&
              !(i === 3 && factoryOpen)) ||
            (i === 1 && !unlocked)
          }
          onClick={() => {
            if (i === 3 && factoryOpen) enterFactory();
            if (i === 2 && groveUnlocked) enterGrove();
            if (i === 0 || (i === 1 && unlocked)) enter(i === 1);
          }}
        >
          <svg viewBox="0 0 142 75" aria-hidden="true">
            <path
              d="M6 38l21 8 12 17 9-8 21 19 9-15 10 7 10-14 17-2 18-13-68-7z"
              fill={i === 1 ? '#844d4e' : '#526073'}
            />
            <path
              d="M7 38l24-8 13 2 24-7 15 2 19-2 32 12-19 9-53 3z"
              fill={i === 1 ? '#dc945e' : '#90af8f'}
            />
            {i === 0 ? (
              <g>
                <path d="M37 35V20l18-5 14 6v15l-18 4z" fill="#315867" />
                <path d="M62 35V10l19-6 20 9v23l-20 5z" fill="#456473" />
                {Array.from({ length: 13 }, (_, j) => (
                  <rect
                    key={j}
                    x={j < 4 ? 42 + (j % 2) * 8 : 69 + ((j - 4) % 3) * 8}
                    y={
                      j < 4
                        ? 23 + Math.floor(j / 2) * 6
                        : 14 + Math.floor((j - 4) / 3) * 7
                    }
                    width="4"
                    height="4"
                    fill={j < power ? '#ffe38f' : '#233f4a'}
                  />
                ))}
              </g>
            ) : i === 1 ? (
              <g>
                <path
                  d="M28 34l9-16 19-1 7 14 10-16 19-5 13 22z"
                  fill="#a75a48"
                />
                <path
                  d="M37 38q27-12 61-4t-5 7"
                  fill="none"
                  stroke="#ffe08d"
                  strokeWidth="2"
                />
              </g>
            ) : i === 2 ? (
              <g fill="#305e45" stroke="#224d42">
                <path d="M32 39l12-23 12 23zm18-4 15-29 16 29zm24 5 12-22 14 22z" />
              </g>
            ) : i === 3 && factoryOpen ? (
              <g fill="#496579" stroke="#eac580" strokeWidth="2">
                <path d="M30 38V24l13 5V17l18 9V12l16 12h20v16z" />
                <path d="M84 24V3h9v21" />
                <path d="M40 33h7m8 0h7m8 0h7" />
              </g>
            ) : (
              <text
                x="70"
                y="35"
                fontSize="26"
                fontWeight="bold"
                fill="#fff7d9"
                textAnchor="middle"
              >
                ?
              </text>
            )}
          </svg>
          {((i === 1 && !unlocked) || (i === 2 && !groveUnlocked)) && (
            <span id={'unlock-' + i} className="sr-only">
              {message(
                i === 1 ? englishCopy.restoreTheLabGenerator : grove.unlock,
              )}
            </span>
          )}
          {due[i] && (
            <span
              className="wrench"
              role="img"
              aria-label={message(englishCopy.maintenanceMissionAvailable)}
            >
              <svg
                width="23"
                height="23"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M21 3a7 7 0 0 1-8 9L5 21a2 2 0 0 1-3-3l9-8a7 7 0 0 1 8-9l-4 5 3 2z"
                />
              </svg>
            </span>
          )}
          {i === 0 && guide && <PointHand />}
          {i === current && (
            <svg className="sky-airship" viewBox="0 0 78 48" aria-hidden="true">
              <path
                d="M5 19Q7-1 38 2q29 1 35 18-4 13-35 13T5 19"
                fill="#efb85e"
                stroke="#654b45"
                strokeWidth="2"
              />
              <path
                d="M11 18q26-12 55 1m-36 9 3 9h15l5-10"
                fill="none"
                stroke="#9f6f4b"
                strokeWidth="3"
              />
              <path d="m25 36 33-2-7 9H30z" fill="#4c6770" />
              <rect x="35" y="27" width="12" height="8" rx="3" fill="#7ce0cb" />
            </svg>
          )}
          {i === 0 ||
          (i === 1 && unlocked) ||
          (i === 2 && groveUnlocked) ||
          (i === 3 && factoryOpen) ? (
            <strong>
              {message([copy.lab, copy.canyon, copy.grove, region][i]!)}
            </strong>
          ) : (
            <span className="sky-lock">
              <BlockIcon name="lock" />
              {message(copy.locked)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

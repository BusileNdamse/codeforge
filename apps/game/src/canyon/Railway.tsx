import englishCopy from '../i18n/english/Railway.json';
import { display, message } from '../i18n/messages';
import { BlockIcon } from '../blocks/BlockIcon';
import type { Progress } from '../region/progress';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { levelText } from '@codeforge/content';
import './canyon.css';

const stops = loopCanyon.map((_, i) => {
  const angle = (Math.PI * 2 * i) / 13 - Math.PI / 2;
  return [180 + Math.cos(angle) * 131, 170 + Math.sin(angle) * 124] as const;
});
export function Railway({
  progress,
  train = false,
  ride = false,
}: {
  progress: Progress;
  train?: boolean;
  ride?: boolean;
}) {
  return (
    <svg className="railway" viewBox="0 0 360 330" aria-hidden="true">
      <rect width="360" height="330" rx="22" fill="#ab604a" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d={`M-5 ${26 + i * 63}l43 -17 28 4 29 -13 35 12 24 -6 41 8 38 -12 27 9 38 -11 64 4`}
          fill="none"
          stroke="#d6956c"
          strokeWidth="9"
        />
      ))}
      <path
        d="M120 102l62-17 67 18-13 60-31 15-18 74-33-9 6-64-55-24z"
        fill="#794552"
      />
      <path
        d="M108 115l64-13 59 13-11 33-41 20-14 61-13-6 7-66-45-23z"
        fill="#563c50"
      />
      <path d="M163 212l7-25 6 8 4-17 6 22z" fill="#c9a2fc" />
      <ellipse
        cx="180"
        cy="170"
        rx="131"
        ry="124"
        fill="none"
        stroke="#553f3e"
        strokeWidth="12"
      />
      <ellipse
        cx="180"
        cy="170"
        rx="131"
        ry="124"
        fill="none"
        stroke="#edd7ab"
        strokeWidth="8"
        strokeDasharray="2 7"
      />
      {stops.map(([x, y], i) => {
        const [nx, ny] = stops[(i + 1) % 13]!;
        const lit = !!progress[loopCanyon[i]!.id];
        return (
          <g key={x} className={lit ? 'lit-stop' : ''}>
            <path
              d={`M${x} ${y}A131 124 0 0 1 ${nx} ${ny}`}
              stroke={lit ? '#ffe69b' : '#523c38'}
              strokeWidth="4"
              fill="none"
            />
            <circle
              cx={x}
              cy={y}
              r="10"
              fill={lit ? '#fff2a0' : '#67433e'}
              stroke="#fff1ce"
            />
            <text
              x={x}
              y={y + 3.5}
              fontSize="10"
              fontWeight="bold"
              textAnchor="middle"
              fill={lit ? '#3f3435' : 'white'}
            >
              {i + 1}
            </text>
            {i % 3 === 1 && (
              <g transform={`translate(${x * 0.85 + 27},${y * 0.83 + 28})`}>
                <path d="M0 0l-2 15h4z" fill="#f4c49d" />
                <g className="turbine-blades">
                  <path
                    d="M0 0l1-14 3 3zM0 0l12 7-4 1zM0 0l-12 6 1-4z"
                    fill="#fff1cf"
                  />
                </g>
              </g>
            )}
          </g>
        );
      })}
      <g transform="translate(155 18)">
        <path d="M0 10l25-13 25 13z" fill="#533d43" />
        <path d="M5 10h40v13H5z" fill="#f7c485" />
        <circle cx="25" cy="10" r="6" fill="#fff0bd" />
        <path d="M25 6v4l3 2" stroke="#44343c" fill="none" />
      </g>
      {train && (
        <g transform="translate(180 170) scale(1 0.946565)">
          <g className="train" data-train="running">
            <g transform="translate(0 -131)">
              <rect
                x="-13"
                y="-8"
                width="22"
                height="10"
                rx="3"
                fill="#234b51"
              />
              <path d="M-10-8v-6h9v6m6 0v-5h4v5" fill="#ffd370" />
              <circle cx="-7" cy="3" r="3.5" fill="#2a2734" />
              <circle cx="5" cy="3" r="3.5" fill="#2a2734" />
              {ride && (
                <g fill="#81e6c8">
                  <rect x="-12" y="-20" width="12" height="9" rx="3" />
                  <path d="M-9-16h2m2 0h2" stroke="#203c43" />
                </g>
              )}
            </g>
          </g>
        </g>
      )}
    </svg>
  );
}
export default function CanyonMap({
  progress,
  enter,
  openStops = false,
}: {
  openStops?: boolean;
  progress: Progress;
  enter: (i: number) => void;
}) {
  return (
    <section
      className="canyon-map"
      aria-label={message(englishCopy.loopLineStations)}
    >
      <Railway progress={progress} train={!!progress['can-boss']} />
      <div className="stop-list">
        {loopCanyon.map((level, i) => {
          const locked =
            !openStops && i > 0 && !progress[loopCanyon[i - 1]!.id];
          return (
            <div key={level.id} data-level={level.id}>
              {i % 4 === 0 && (
                <h2>
                  {message(englishCopy.chapterValue, {
                    value: Math.floor(i / 4) + 1,
                  })}
                </h2>
              )}
              <button
                aria-disabled={locked}
                onClick={() => !locked && enter(i)}
              >
                <b>{display(String(i + 1).padStart(2, '0'))}</b>
                <span>
                  {display(levelText(level, level.titleKey))}
                  <small>{display(level.story?.system)}</small>
                </span>
                <em>
                  {locked ? (
                    message(englishCopy.locked)
                  ) : progress[level.id] ? (
                    <span
                      aria-label={message(englishCopy.progressStars, {
                        progress: progress[level.id],
                      })}
                    >
                      {Array.from({ length: progress[level.id]! }, (_, i) => (
                        <BlockIcon key={i} name="star" />
                      ))}
                    </span>
                  ) : (
                    message(englishCopy.play)
                  )}
                </em>
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

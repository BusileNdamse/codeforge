import type { LevelDefinition, Look } from '@codeforge/content';
import { message } from '../i18n/messages';
import groveCopy from '../i18n/english/Grove.json';
import { BlockIcon } from '../blocks/BlockIcon';
import { Bed } from '../grove/Bed';
import { StopBadge, Stars, stopName } from './MapKit';
import type { Progress } from '../region/progress';
import copy from '../i18n/english/Menu.json';
const cols = [45, 71, 76, 52, 23, 29, 57, 76, 57, 28, 23, 49, 66];
const stepY = (i: number) => 1030 - i * 77;
const path = cols.reduce((d, p, i) => {
  const x = p * 3.6,
    y = stepY(i);
  return i
    ? d + ` C${cols[i - 1]! * 3.6} ${y + 36} ${x} ${y + 40} ${x} ${y}`
    : `M${x} ${y}`;
}, '');
function Scenery({ grove, train }: { grove: boolean; train: boolean }) {
  return (
    <svg
      className="trail-land"
      viewBox="0 0 360 1100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="valley" x2=".18" y2="1">
          <stop stopColor={grove ? '#6aa995' : '#dc9a6b'} />
          <stop offset=".5" stopColor={grove ? '#96b785' : '#d79466'} />
          <stop offset="1" stopColor={grove ? '#467b72' : '#a86553'} />
        </linearGradient>
      </defs>
      <rect width="360" height="1100" fill="url(#valley)" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={'translate(0 ' + (i * 99 - 50) + ')'}>
          {grove ? (
            <>
              <path
                d="M-20 40Q45 1 110 35T237 32T389 9"
                fill="none"
                stroke="#b6c68c"
                strokeWidth="16"
              />
              <path
                d="M-20 51Q45 12 110 46T237 43T389 20"
                fill="none"
                stroke="#719a75"
                strokeWidth="4"
              />
            </>
          ) : (
            <>
              <path
                d="M-10 94l53-39 32 4 20-23 45 10 19-18 38 15 58-24 39 8 78-36v25l-66 39-49-10-54 22-41-12-24 18-48-10-22 26-31-5-47 40z"
                fill={i % 2 ? '#a55e4f' : '#b77255'}
              />
              <path
                d="M1 91l44-35 28 4 22-23 44 11 20-20"
                fill="none"
                stroke="#ecc09a"
                strokeWidth="4"
              />
            </>
          )}
        </g>
      ))}
      {Array.from({ length: 52 }, (_, i) => {
        const x = (i * 73 + 19) % 360,
          y = (i * 137 + 40) % 1100;
        return (
          <g
            key={i}
            transform={
              'translate(' +
              x +
              ' ' +
              y +
              ') scale(' +
              (0.6 + (i % 4) * 0.16) +
              ')'
            }
          >
            {grove ? (
              <>
                <ellipse cy="9" rx="15" ry="4" fill="#476e64" />
                <path d="M-1-27L-16 0l9-3-6 9h13z" fill="#2c6659" />
                <path d="M-1-27L14 0l-8-3 8 9H0z" fill="#44846a" />
                <path d="M-2 6h4v7h-4" fill="#634c3e" />
              </>
            ) : (
              <>
                <path d="M-14 6l5-13 14-4 9 13-9 7z" fill="#9b6654" />
                <path d="M-9-7l14-4 9 13-12 1z" fill="#e3ab7c" />
              </>
            )}
          </g>
        );
      })}
      {grove ? (
        <>
          <g
            transform="translate(230 57)"
            stroke="#284f50"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            <ellipse cy="27" rx="53" ry="9" fill="#547966" stroke="none" />
            <path d="M-44 19v-32l29-21 40 8 18 24v29l-44 9z" fill="#467672" />
            <path
              d="M-44-13l29-21 1 16-30 17zm30-5 39-8 18 24-42 11z"
              fill="#a6c9ac"
            />
            <path d="M-30-6v22m13-31v34m36-38 9 21v24m-26-20v26" fill="none" />
            <path d="M-6 28v-15q4-17 13-2v17" fill="#253e43" />
          </g>
          {[
            [48, 255],
            [306, 590],
            [45, 935],
          ].map(([x, y]) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <path
                d="M-45 0q9-13 29-11 8 0 18-6 21-5 31 8 20 17-10 22-29 6-52 1-18-2-16-14z"
                fill="#508980"
                stroke="#b5be8a"
                strokeWidth="4"
              />
              <path
                d="M-25 0q16 5 29 0m-2 8 15-2"
                fill="none"
                stroke="#96c9ac"
                strokeWidth="2"
              />
              <path d="m10-9-3-16m5 15 4-13" stroke="#417657" strokeWidth="2" />
            </g>
          ))}
        </>
      ) : (
        <>
          {[
            [38, 376],
            [300, 690],
            [45, 908],
          ].map(([x, y]) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <path d="m-27 10 17-30 24 3 16 21-13 18-36-3z" fill="#86584e" />
              <path d="m-27 10 17-30 24 3-12 20z" fill="#e8b785" />
              <path d="m-7 17 2-8q3-13 14-11 8 2 9 15l-7 3z" fill="#55424a" />
              <path
                d="m-9 13 4-13 19-4 6 14m-24-12 1 11"
                fill="none"
                stroke="#ad805a"
                strokeWidth="3"
              />
            </g>
          ))}
        </>
      )}
      <path
        d={path}
        fill="none"
        stroke={grove ? '#65836a' : '#704a42'}
        strokeWidth={grove ? 23 : 19}
      />
      <path
        d={path}
        fill="none"
        stroke={grove ? '#e4c992' : '#dcb187'}
        strokeWidth={16}
        strokeDasharray={grove ? undefined : '4 8'}
      />
      {!grove && (
        <>
          <path d={path} fill="none" stroke="#514846" strokeWidth="9" />
          <path d={path} fill="none" stroke="#dac7a6" strokeWidth="5" />
          <g transform="translate(235 48)">
            <path d="M-20 44V-6h40v50" fill="#774e4c" />
            <path d="M-28-5L0-27 29-5z" fill="#473d4b" />
            <circle r="10" cy="7" fill="#ffdb8d" />
            <path d="M0 0v7l5 3" fill="none" stroke="#483b49" strokeWidth="2" />
          </g>
          <g transform="translate(78 180)">
            <path d="M-4 34h8L0 0z" fill="#665955" />
            <g className="turbine-blades">
              <path
                d="M0 0l-1-20 5 4zM0 0l18 8-6 2zM0 0l-13 14-1-6z"
                fill="#fff2bc"
              />
            </g>
          </g>
          {train && (
            <g transform="translate(180 1010)" data-train="running">
              <g className="trail-train">
                <rect x="-16" width="32" height="13" rx="4" fill="#315a61" />
                <rect x="-11" y="-9" width="12" height="10" fill="#f1b563" />
                <circle cx="-9" cy="14" r="4" fill="#28383c" />
                <circle cx="9" cy="14" r="4" fill="#28383c" />
              </g>
            </g>
          )}
        </>
      )}
    </svg>
  );
}
export function Trail({
  levels,
  progress,
  enter,
  look,
  openAll = false,
  grove = false,
  bonus = false,
}: {
  levels: readonly LevelDefinition[];
  progress: Progress;
  enter: (i: number) => void;
  look: Look;
  openAll?: boolean;
  grove?: boolean;
  bonus?: boolean;
}) {
  const next = levels.findIndex((l) => !progress[l.id]);
  return (
    <div className={'trail ' + (grove ? 'garden' : 'canyon-map')}>
      <Scenery grove={grove} train={!!progress['can-boss']} />
      <ol className="route-stops">
        {levels.map((l, i) => {
          const stars = progress[l.id] ?? 0,
            locked = !openAll && i > 0 && !progress[levels[i - 1]!.id],
            active = i === next && !locked;
          const state = stars
            ? 'repaired'
            : locked
              ? 'locked'
              : active
                ? 'next'
                : 'open';
          return (
            <li
              key={l.id}
              data-level={l.id}
              data-state={state}
              data-next={active}
              data-lit={!!stars}
              data-boss={!!l.boss}
              style={{ left: cols[i] + '%', top: stepY(i) / 11 + '%' }}
            >
              <button
                aria-current={active ? 'step' : undefined}
                aria-disabled={locked}
                onClick={() => {
                  if (!locked) enter(i);
                }}
                aria-label={stopName(
                  l,
                  stars
                    ? copy.done
                    : locked
                      ? copy.locked
                      : active
                        ? copy.next
                        : copy.open,
                )}
              >
                {grove && <Bed lit={!!stars} />}
                <StopBadge
                  number={i + 1}
                  locked={!!locked}
                  active={active}
                  boss={!!l.boss}
                  look={look}
                />
                {stars > 0 && <Stars count={stars} />}
                {l.boss && bonus && (
                  <span
                    className="bonus-star"
                    role="img"
                    aria-label={message(groveCopy.bonus)}
                  >
                    <BlockIcon name="star" />
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

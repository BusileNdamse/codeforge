import type { Facing } from '@codeforge/engine';
import type { Mistake } from './mistake';
import { message } from '../i18n/messages';
import play from '../i18n/english/Play.json';
import { BlockIcon } from '../blocks/BlockIcon';
import { mistakeLine } from './MistakeCard';
import type { layoutWorld } from '../world/drawWorld';

// Fit the recorded evidence, including an off-board collision, with room for the hand labels.
export function mistakeBounds(p: Mistake) {
  const points = [
    p.robot,
    p.target,
    ...p.path,
    ...(p.marks ?? []),
    ...(p.expectedStops ?? []),
  ];
  const xs = points.map((v) => v.x),
    ys = points.map((v) => v.y);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const mx = Math.max(0.3, (3 - x1 + x0) / 2),
    my = Math.max(0.25, (1.8 - y1 + y0) / 2);
  return { left: x0 - mx, right: x1 + mx, top: y0 - my, bottom: y1 + my };
}
export function MistakeMarks({
  picture: p,
  layout,
  facing,
}: {
  picture: Mistake;
  layout: ReturnType<typeof layoutWorld>;
  facing: Facing;
}) {
  const { ox, oy, tile, width, height } = layout;
  if (!tile) return null;
  const cx = (n: number) => 20 * n + 10;
  const marks =
    p.kind === 'short' || p.kind === 'long'
      ? [
          ...p.path.slice(1).map((v, i) => ({ ...v, number: i + 1 })),
          ...(p.marks ?? []),
        ]
      : (p.marks ?? []);
  const expected = (p.expectedStops ?? []).filter(
    (s) =>
      !marks.some((m) => m.number === s.number && m.x === s.x && m.y === s.y),
  );
  const hand = p.kind === 'grab' || p.kind === 'drop';
  const angle = { N: 0, E: 90, S: 180, W: 270 }[facing];
  return (
    <svg
      className="mistake-marks"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={mistakeLine(p)}
    >
      <g transform={`translate(${ox} ${oy}) scale(${tile / 20})`}>
        {p.path.length > 1 && (
          <polyline
            points={p.path.map((v) => cx(v.x) + ',' + cx(v.y)).join(' ')}
            stroke="#08524b"
            strokeWidth="3.4"
            fill="none"
          />
        )}
        <polyline
          points={p.path.map((v) => cx(v.x) + ',' + cx(v.y)).join(' ')}
          stroke="#9af3b4"
          fill="none"
          strokeWidth="1.9"
          strokeDasharray="3 2"
        />
        <rect
          data-mark="target"
          className={hand ? 'mistake-pulse' : undefined}
          x={20 * p.target.x + 1}
          y={20 * p.target.y + 1}
          width="18"
          height="18"
          rx="3"
          fill="none"
          stroke="#533a0c"
          strokeWidth="2.7"
        />
        <rect
          x={20 * p.target.x + 1}
          y={20 * p.target.y + 1}
          width="18"
          height="18"
          rx="3"
          fill="none"
          stroke="#ffd56a"
          strokeWidth="1.5"
        />
        <g
          transform={`translate(${cx(p.robot.x)} ${cx(p.robot.y)}) rotate(${angle})`}
        >
          <rect
            data-mark="bolt"
            x="-7"
            y="-7"
            width="14"
            height="14"
            fill="none"
          />
          {(p.kind === 'turn' || hand) &&
            [-1, 1].map((side) => (
              <g key={side} className={hand ? 'mistake-pulse' : undefined}>
                <circle
                  cx={side * 9}
                  cy="0"
                  r="3.8"
                  fill="#ffe195"
                  stroke="#553b17"
                  strokeWidth=".8"
                />
                {p.kind === 'turn' && (
                  <>
                    <path
                      d={side < 0 ? 'm-13 -3-4 3 4 3' : 'm13 -3 4 3-4 3'}
                      fill="none"
                      stroke="#714709"
                      strokeWidth="2"
                    />
                    <text
                      x={side * 9}
                      y="2"
                      transform={`rotate(${-angle} ${side * 9} 0)`}
                      textAnchor="middle"
                      fontSize="6"
                      fontWeight="bold"
                      fill="#182b30"
                    >
                      {message(side < 0 ? play.leftMark : play.rightMark)}
                    </text>
                  </>
                )}
              </g>
            ))}
        </g>
        {[...marks, ...expected].map((m, i) => {
          const extra = expected.includes(m),
            x = cx(m.x),
            y = cx(m.y) - (m.x === p.robot.x && m.y === p.robot.y ? 7 : 0);
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={y}
                r="4.7"
                stroke="#533a0c"
                strokeWidth=".8"
                strokeDasharray={extra ? '1 1' : undefined}
                fill={extra ? '#19424a' : '#fff0bf'}
              />
              <text
                x={x}
                y={y + 2.7}
                textAnchor="middle"
                fontWeight="bold"
                fontSize="8"
                fill={extra ? '#fff0bf' : '#182b30'}
              >
                {m.number}
              </text>
            </g>
          );
        })}
        {p.sensor && (
          <svg
            x={cx(p.target.x) - 4}
            y={20 * p.target.y - 2}
            width="8"
            height="8"
            viewBox="0 0 24 24"
            color="#12383e"
          >
            <circle cx="12" cy="12" r="12" fill="#ffe195" />
            <BlockIcon name="eye" />
          </svg>
        )}
      </g>
    </svg>
  );
}

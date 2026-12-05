export function Bed({ lit }: { lit: boolean }) {
  return (
    <svg className="grove-bed" viewBox="0 0 108 60" aria-hidden="true">
      <path d="M3 45Q52 28 96 44L87 53Q44 62 10 53Z" fill="#754c3e" />
      <path
        d="M17 44Q28 33 40 42T72 42"
        fill="none"
        stroke="#9cc783"
        strokeWidth="3"
      />
      {[24, 48, 71].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 22 : 27})`}>
          <path
            d="M0 17V0Q-14 -2 -4 8M0 10Q14 -3 9 6Z"
            fill="#368355"
            stroke="#205a41"
            strokeWidth="2"
          />
          {lit && (
            <>
              <path
                d="M0 -2C-14 2 -13 -12 -4 -9C-4 -22 9 -18 6 -8C19 -12 19 2 7 2C12 12 -4 13 0 -2"
                fill={i % 2 ? '#ffc875' : '#ef97a8'}
                stroke="#714c51"
                strokeWidth="1.8"
              />
              <circle r="3.5" fill="#ffe890" />
            </>
          )}
        </g>
      ))}
      <path d="M94 44V19" stroke="#354545" strokeWidth="4" />
      <circle
        cx="94"
        cy="16"
        r="7"
        fill={lit ? '#ffdc79' : '#50605a'}
        stroke="#334b47"
        strokeWidth="3"
      />
    </svg>
  );
}

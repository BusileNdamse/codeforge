const track =
  'M60 260 C20 225 65 194 135 194 C200 194 258 206 275 235 C317 305 115 314 60 260Z';
export function CanyonRide({ scene, rails }: { scene: number; rails: number }) {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <>
      <svg
        className="canyon-landscape"
        viewBox="0 0 340 390"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sunset" x2="0" y2="1">
            <stop stopColor="#968cc8" />
            <stop offset=".5" stopColor="#ffc597" />
            <stop offset="1" stopColor="#eca15f" />
          </linearGradient>
        </defs>
        <rect width="340" height="390" fill="url(#sunset)" />
        <circle cx="238" cy="106" r="31" fill="#fff1ad" />
        <path
          d="M0 175l39-38 14-41 32-3 13 40 33 7 27-22 13-38 22-3 9 56 47 14 24-34 31-5 15 40 31-5v142H0z"
          fill="#bc7974"
        />
        <path
          d="m0 152 36 12 49 36 62-28 54 18 83-48 56-5v253H0z"
          fill="#ad634e"
        />
        <path
          d="m0 202 39-18 20-27 70 8 48-16 63 16 26 18 74 9v96l-88 19-60 17-86-5L0 281z"
          fill="#eba973"
        />
        <path
          d="m0 282 106 39 86 5 148-39v12l-145 44-91-10L0 295z"
          fill="#753e42"
        />
      </svg>
      {scene < 2 ? (
        <svg
          className="canyon-rail-scene"
          viewBox="10 154 320 168"
          aria-hidden="true"
        >
          <path d={track} fill="none" stroke="#423e43" strokeWidth="9" />
          <path
            d={track}
            fill="none"
            stroke="#e5c19a"
            strokeDasharray="2 5"
            strokeWidth="7"
          />
          <path
            d={track}
            fill="none"
            pathLength="13"
            strokeDasharray={(scene === 1 ? 13 : rails) + ' 14'}
            stroke="#fff0ab"
            strokeWidth="3"
          />
          {scene === 1 && (
            <g
              data-train="running"
              transform={quiet ? 'translate(135 194)' : undefined}
            >
              {!quiet && (
                <animateMotion
                  dur="4.4s"
                  path={track}
                  rotate="0"
                  repeatCount="indefinite"
                />
              )}
              <path d="M-14-19h10v8h13v-7h4v8l4 5H-16z" fill="#245460" />
              <rect
                x="-12"
                y="-26"
                width="11"
                height="10"
                rx="3"
                fill="#a8f2d5"
              />
              <path d="M-10-22h2m3 0h2" stroke="#26424a" />
              <circle cx="-9" cy="-4" r="4" fill="#302935" />
              <circle cx="8" cy="-4" r="4" fill="#302935" />
            </g>
          )}
        </svg>
      ) : (
        <svg className="grove-scene" viewBox="42 68 242 190" aria-hidden="true">
          <path
            d="m57 170 66-24 46-35 48 21 55 27-50 33-39 55-36-43z"
            fill="#596d62"
          />
          <path d="m57 170 79-55 54-10 82 54-75 18-48 5z" fill="#779a70" />
          {[105, 132, 176, 206, 223].map((x, i) => (
            <path
              key={x}
              d={`M${x} ${157 - (i % 2) * 10}l12-37 11 36z`}
              fill="#315f57"
            />
          ))}
          <path
            d="M135 143q35-38 70 0-35 34-70 0z"
            fill="#f9da94"
            stroke="#3b5153"
            strokeWidth="4"
          />
          <circle cx="170" cy="142" r="13" fill="#52afb2" />
          <circle cx="170" cy="142" r="7" fill="#233848" />
          <path
            className="lens-glint"
            d="m176 121 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"
            fill="white"
          />
        </svg>
      )}
    </>
  );
}

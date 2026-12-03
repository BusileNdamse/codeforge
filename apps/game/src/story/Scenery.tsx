function Windowbank({ x, y, count }: { x: number; y: number; count: number }) {
  return (
    <g fill="#f2cc77">
      {Array.from({ length: count }, (_, i) => (
        <rect
          key={i}
          x={x + i * 15}
          y={y}
          width="6"
          height="12"
          rx="2"
          opacity={i % 3 === 0 ? 0.8 : 0.23}
        />
      ))}
    </g>
  );
}
export function Scenery({ outside }: { outside: boolean }) {
  return (
    <svg
      viewBox="0 0 800 480"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="scene-art"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#101d3c" />
          <stop offset=".56" stopColor="#315470" />
          <stop offset="1" stopColor="#eb9a78" />
        </linearGradient>
        <linearGradient id="rock" x2=".8" y2="1">
          <stop stopColor="#38575c" />
          <stop offset="1" stopColor="#17243e" />
        </linearGradient>
        <radialGradient id="lamp">
          <stop stopColor="#e9b76e" stopOpacity=".45" />
          <stop offset="1" stopColor="#e9b76e" stopOpacity="0" />
        </radialGradient>
        <pattern
          id="bricks"
          width="84"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <rect width="84" height="40" fill="#203d47" />
          <path
            d="M0 39h84M42 0v20M0 20h84M0 20v20"
            stroke="#122c37"
            fill="none"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      {outside ? (
        <>
          <rect width="800" height="480" fill="url(#sky)" />
          <circle cx="580" cy="108" r="47" fill="#ffdb98" />
          <circle cx="567" cy="96" r="45" fill="#253d58" />
          {Array.from({ length: 70 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 137 + 43) % 800}
              cy={(i * 53) % 255}
              r={i % 5 === 0 ? 2 : 1}
              fill="#f9e7be"
              opacity={0.4 + (i % 4) * 0.15}
            />
          ))}
          <path
            d="M0 315q50-67 104-22 70-73 118-12 80-15 106 21 155-52 234-12 130-70 238-20v200H0"
            fill="#adb2bb"
            opacity=".5"
          />
          <g strokeLinejoin="round" className="islet">
            <path
              d="M152 271l90 49 62 16 32 66 29-22 34 56 32-42 32 8 27-69 64-23 68-46-164-39z"
              fill="url(#rock)"
              stroke="#182b3a"
              strokeWidth="4"
            />
            <path
              d="m240 313 68-24 28 113-51-78m62-24 29 24 23 111 24-128m60-12-20 105 38-84"
              fill="#466169"
              opacity=".65"
            />
            <path
              d="m149 270 77-24 92-9 77-14 135 15 91 24-61 22-111 19-91-7-107 4z"
              fill="#547e71"
              stroke="#19373b"
              strokeWidth="4"
            />
            <g fill="#263844" stroke="#152632" strokeWidth="4">
              <path d="M278 251v-63l53-27 54 28v65z" />
              <path d="m270 190 61-41 68 38-11 8-58-25-52 30z" fill="#42606a" />
              <path d="M391 254v-89h78v88z" />
              <path d="m379 171 14-18h76l15 17z" fill="#54717b" />
              <path d="M405 155v-26q25-41 49 0v26z" />
              <path d="M429 118V85m0 7h17" />
              <path d="M476 250v-36h55v33zM488 213v-64h15l6 64z" />
              <path d="M302 166v-47h12v41z" />
            </g>
            <Windowbank x={288} y={210} count={6} />
            <Windowbank x={399} y={188} count={5} />
            <path
              d="M242 266q100-36 153 9l24 6-68 9"
              fill="none"
              stroke="#c0a67d"
              strokeWidth="6"
            />
            <g fill="#223f43">
              {[180, 212, 244, 537, 562, 579].map((x, i) => (
                <path
                  key={x}
                  d={`M${x} 267l-12-1 9-20-6 2 10-25 11 24-6-1 10 19z`}
                  transform={`translate(0 ${(i % 2) * -7})`}
                />
              ))}
            </g>
          </g>
          <path
            className="cloud-drift"
            d="M-60 368q61-62 119-20 53-67 111-22 95-8 125 44-78 38-355 29zm600 39q66-74 121-32 58-69 106-26 59-23 113 28v48z"
            fill="#e6d3c4"
            opacity=".87"
          />
        </>
      ) : (
        <>
          <rect width="800" height="480" fill="url(#bricks)" />
          <path d="M0 333 800 318v162H0" fill="#293c43" />
          <path
            d="M80 480 300 327m145 153-21-154m315 154L545 323"
            stroke="#496069"
            strokeWidth="3"
          />
          <g fill="none" strokeLinecap="round">
            <path
              d="M-20 94h132q25 0 25 25v99h90M579 0v112q0 23 24 23h216"
              stroke="#102635"
              strokeWidth="23"
            />
            <path
              d="M-20 90h132q25 0 25 25v99h90M579 0v112q0 18 24 18h216"
              stroke="#607779"
              strokeWidth="12"
            />
          </g>
          <rect
            x="208"
            y="54"
            width="110"
            height="208"
            rx="52"
            fill="#142935"
            stroke="#876e52"
            strokeWidth="10"
          />
          <path d="M220 191q55-66 87-23v69h-87z" fill="#476272" />
          <path d="M263 62v192m-45-98h91" stroke="#233946" strokeWidth="10" />
          <ellipse cx="432" cy="250" rx="210" ry="206" fill="url(#lamp)" />
          <path
            d="m340 346 157-4 32 15-23 16-157-1-31-15z"
            fill="#8e795c"
            stroke="#192e36"
            strokeWidth="4"
          />
          {Array.from({ length: 35 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 139) % 800}
              cy={85 + ((i * 73) % 240)}
              r={1 + (i % 2)}
              fill="#d5bb80"
              opacity=".5"
            />
          ))}
        </>
      )}
    </svg>
  );
}

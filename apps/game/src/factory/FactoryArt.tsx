// The belts and the four machines share the same rivets, enamel and amber glass.
export function FactoryWalls() {
  return (
    <g strokeLinejoin="round">
      <defs>
        <pattern
          id="factory-steel"
          width="72"
          height="73"
          patternUnits="userSpaceOnUse"
        >
          <path fill="#526a70" stroke="#3b545c" d="M0 0h72v73H0z" />
          <path d="M3 69V3h66" fill="none" stroke="#73908b" />
          {[
            [6, 7],
            [65, 65],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="1.5" fill="#314a53" />
          ))}
        </pattern>
        <pattern
          id="factory-stripe"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <rect width="16" height="16" fill="#d49a51" />
          <path d="m-4 16 16-16m0 16 16-16" stroke="#384952" strokeWidth="7" />
        </pattern>
      </defs>
      <rect width="340" height="600" fill="url(#factory-steel)" />
      <path
        d="M14 600V60q0-14 14-14h92q16 0 16 16v38h62M321 600V351q0-15-14-15h-45M319 0v151h-35"
        stroke="#273e4a"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M14 600V60q0-14 14-14h92q16 0 16 16v38h62M321 600V351q0-15-14-15h-45M319 0v151h-35"
        stroke="#b38a69"
        strokeWidth="6"
        fill="none"
      />
      {[78, 323, 475].map((y) => (
        <g key={y} transform={'translate(21 ' + y + ')'}>
          <rect width="46" height="26" rx="4" fill="#344d57" stroke="#99aca2" />
          {[6, 13, 20].map((n) => (
            <path
              key={n}
              d={'m5 ' + n + 'h36'}
              stroke="#91a8a3"
              strokeWidth="3"
            />
          ))}
        </g>
      ))}
      {[27, 258, 481].map((y) => (
        <g key={y} transform={'translate(292 ' + y + ')'}>
          <path
            d="M-2 4 15-2l13 5v18l-15 6-15-6z"
            fill="#b37a49"
            stroke="#4b4840"
          />
          <path d="m-2 4 15 5 15-6M13 9v18" stroke="#e5b97c" fill="none" />
        </g>
      ))}
      <path
        d="M171 2h121v40l-9 11H180l-9-11z"
        fill="#344958"
        stroke="#243943"
        strokeWidth="3"
      />
      <rect x="174" y="40" width="115" height="5" fill="url(#factory-stripe)" />
      <rect x="184" y="9" width="88" height="23" rx="4" fill="#88ada5" />
    </g>
  );
}
export function Machine({ station, lit }: { station: number; lit: boolean }) {
  return (
    <svg
      viewBox="0 0 64 42"
      aria-hidden="true"
      stroke="#294450"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      <path d="M4 27 13 21h38l9 4-8 13H9z" fill="#657e82" />
      <rect x="5" y="24" width="49" height="11" rx="5" fill="#aec5bb" />
      {station === 4 ? (
        <g>
          <rect x="10" y="5" width="36" height="21" rx="3" fill="#335860" />
          <path d="M14 11h15v8H14z" fill={lit ? '#b0f8a3' : '#749b9c'} />
          {[10, 15, 20].map((y) => (
            <circle
              key={y}
              cx="39"
              cy={y}
              r="2"
              fill={lit ? '#ffdf71' : '#adc6c4'}
            />
          ))}
        </g>
      ) : station === 0 ? (
        <path d="M14 23V11l10-4 11 5v12z" fill="#d98d4d" />
      ) : station === 1 ? (
        <g>
          <path d="M14 24V9h23v15" fill="#4c7979" />
          <circle cx="25" cy="13" r="5" fill={lit ? '#e4ff9a' : '#f7ce68'} />
        </g>
      ) : station === 2 ? (
        <path d="M11 24v-5h9v-6h9V7h10v17z" fill="#dfb55b" />
      ) : (
        <g>
          <path d="M11 5h31l-9 12v7H21v-7z" fill="#c77e5a" />
          <path d="M16 9h20" stroke="#ffe2aa" />
        </g>
      )}
      {[13, 28, 43].map((x) => (
        <g key={x} transform={'translate(' + x + ' 29)'}>
          <circle r="4" fill="#354e5a" />
          <path
            className="factory-hub"
            d="M-2.5 0h5M0-2.5v5"
            stroke={lit ? '#ffda75' : '#a3b6ad'}
            strokeWidth="1.5"
          />
        </g>
      ))}
    </svg>
  );
}

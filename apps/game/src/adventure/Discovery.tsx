import {
  discoveryMessages,
  discoveries,
  type DiscoveryKey,
} from '@codeforge/content';
function Illustration({ kind }: { kind: string }) {
  return (
    <svg className="discovery-art" aria-hidden="true" viewBox="0 0 320 145">
      <rect
        width="320"
        height="145"
        rx="14"
        fill={kind === 'rover' ? '#533e58' : '#305466'}
      />
      <circle cx="258" cy="33" r="21" fill="#f4b680" />
      <path
        d="M0 94L47 68 92 89 145 64 192 79 269 55 320 71V145H0Z"
        fill={kind === 'rover' ? '#b77358' : '#688e8b'}
      />
      <path
        d="M0 114Q87 90 174 109T320 95V145H0Z"
        fill={kind === 'rover' ? '#ddb184' : '#aac1ab'}
      />
      <g stroke="#193b43" strokeWidth="4" strokeLinejoin="round">
        {kind === 'city' ? (
          <g>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <g key={i}>
                <rect
                  x={22 + i * 40}
                  y={55 + (i % 3) * 12}
                  width="32"
                  height={75 - (i % 3) * 12}
                  fill="#405867"
                />
                {[0, 1, 2].map((j) => (
                  <path
                    key={j}
                    d={
                      'M' +
                      (28 + i * 40) +
                      ' ' +
                      (65 + (i % 3) * 12 + j * 12) +
                      'h7m4 0h6'
                    }
                    stroke="#ffe28c"
                  />
                ))}
              </g>
            ))}
          </g>
        ) : kind === 'faces' ? (
          <g>
            <rect
              x="94"
              y="11"
              rx="8"
              width="132"
              height="122"
              fill="#243f51"
            />
            <rect x="102" y="22" width="116" height="95" fill="#8cc3b7" />
            {[137, 185].map((x) => (
              <g key={x}>
                <circle
                  cx={x}
                  cy="69"
                  r="19"
                  fill={x === 137 ? '#e5ab76' : '#c68e69'}
                />
                <path
                  d={'M' + (x - 8) + ' 73q8 9 16 0m-14-12h3m8 0h3'}
                  fill="none"
                  strokeWidth="2"
                />
                <path
                  d={
                    'M' +
                    (x - 22) +
                    ' 56v-10h10m23 0h10v10m0 27v10h-10m-23 0h-10v-10'
                  }
                  fill="none"
                  stroke="#316960"
                  strokeWidth="2"
                />
              </g>
            ))}
          </g>
        ) : kind === 'moth' ? (
          <g>
            <rect x="73" y="27" width="175" height="87" rx="6" fill="#d8c598" />
            <rect x="85" y="39" width="70" height="59" fill="#325257" />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={'M168 ' + (49 + i * 15) + 'h63'}
                stroke="#876f53"
              />
            ))}
            <path
              d="M179 66Q142 33 149 69Q161 91 180 76Q207 103 215 68Q214 49 181 66Z"
              fill="#df9b62"
            />
            <path d="M180 59l2 24" />
          </g>
        ) : kind === 'vacuum' ? (
          <g>
            <path
              d="M29 113q29-18 57 0t58 0"
              fill="none"
              strokeDasharray="5 5"
            />
            <ellipse cx="186" cy="98" rx="55" ry="19" fill="#477680" />
            <ellipse cx="186" cy="89" rx="55" ry="20" fill="#dbd9bb" />
            <ellipse cx="193" cy="84" rx="16" ry="6" fill="#69b8a5" />
          </g>
        ) : (
          <g>
            <path d="M78 89L110 75H202L223 99H85Z" fill="#e9be6e" />
            {[98, 151, 209].map((x) => (
              <circle key={x} cx={x} cy="105" r="13" fill="#324751" />
            ))}
            {kind === 'rover' ? (
              <>
                <path d="M155 78V52L169 45" fill="none" />
                <rect
                  x="158"
                  y="32"
                  width="34"
                  height="16"
                  rx="4"
                  fill="#bce7dd"
                />
                <path d="M98 81l-21-28 12-17" fill="none" />
              </>
            ) : kind === 'warehouse' ? (
              <>
                <path d="M111 75V29m83 46V29m-87 14h92m-92 23h92" />
                <path d="M118 39V22h21v17m11 22V47h31v14" fill="#d39260" />
              </>
            ) : (
              <>
                <rect
                  x="111"
                  y="43"
                  width="78"
                  height="39"
                  rx="6"
                  fill="#e0a06d"
                />
                <path d="M150 43v18m33-17V20l15 6-15 6" fill="#ffcf71" />
              </>
            )}
          </g>
        )}
      </g>
    </svg>
  );
}
export default function Discovery({
  id,
  count,
  next,
  back,
}: {
  id: DiscoveryKey | 'faces';
  count: number | null;
  next?: () => void;
  back?: () => void;
}) {
  const [kind, title, key] =
    id === 'faces'
      ? (['faces', 'Face recognition', 'robots.faces'] as const)
      : discoveries[id];
  const copy = discoveryMessages[key];
  return (
    <main className="adventure-page discovery" data-card={id}>
      <article>
        <p className="eyebrow">Real robots do this</p>
        <h1>{title}</h1>
        <Illustration kind={kind} />
        <p>
          {count === null && id === 'lab-boss'
            ? 'Real programs can have millions of instructions!'
            : copy.replace('{count}', String(count))}
        </p>
        <button className="go" onClick={next ?? back}>
          {next ? 'Collect card' : 'Back to gallery'}
        </button>
      </article>
    </main>
  );
}

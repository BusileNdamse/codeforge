import englishCopy from '../i18n/english/Discovery.json';
import { display, message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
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
        {kind === 'washer' ? (
          <g>
            <rect x="108" y="25" width="99" height="98" rx="7" fill="#efe1ba" />
            <circle cx="157" cy="81" r="29" fill="#649fa9" />
            <path d="M140 84q13-25 34-6t-20 22" fill="#afddd6" />
            <path d="M119 38h24m40 0h12" />
          </g>
        ) : kind === 'welder' ? (
          <g>
            <path d="M109 112h53l-7-16h-36z" fill="#eab56b" />
            <path
              d="M135 96l-17-48 56-18 22 39"
              fill="none"
              stroke="#d18d47"
              strokeWidth="15"
            />
            {[
              [118, 48],
              [174, 30],
              [196, 69],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="8" fill="#6599a3" />
            ))}
            <path d="M198 81l7 12m-18-9-6 9" stroke="#ffe0a0" />
          </g>
        ) : kind === 'cartoon' ? (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={'translate(' + (40 + i * 81) + ' 47)'}>
                <rect width="76" height="59" fill="#ffe7b5" />
                <circle
                  cx={24 + i * 12}
                  cy={34 - i * 7}
                  r="10"
                  fill="#ad6875"
                />
              </g>
            ))}
          </g>
        ) : kind === 'training' ? (
          <g>
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <path
                  d={'M75 ' + (48 + i * 22) + 'L156 73 225 ' + (48 + i * 22)}
                  fill="none"
                  stroke="#e6d3a0"
                />
                <circle cx="75" cy={48 + i * 22} r="8" fill="#f5bd79" />
                <circle cx="225" cy={48 + i * 22} r="8" fill="#90dcc6" />
              </g>
            ))}
            <circle cx="156" cy="73" r="17" fill="#b695de" />
          </g>
        ) : kind === 'city' ? (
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
      ? (['faces', englishCopy.faceRecognition, 'robots.faces'] as const)
      : discoveries[id];
  const copy = discoveryMessages[key];
  return (
    <main className="adventure-page discovery" data-card={id}>
      <article>
        <Speaker />
        <p className="eyebrow">{message(englishCopy.realRobotsDoThis)}</p>
        <h1>{display(title)}</h1>
        <Illustration kind={kind} />
        <p>
          {count === null && id === 'lab-boss'
            ? message(englishCopy.realProgramsCanHaveMillionsOfInstructions)
            : message(copy, { count })}
        </p>
        <button className="go" onClick={next ?? back}>
          {next
            ? message(englishCopy.collectCard)
            : message(englishCopy.backToGallery)}
        </button>
      </article>
    </main>
  );
}

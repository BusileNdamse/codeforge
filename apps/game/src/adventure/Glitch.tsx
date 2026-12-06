import { useNarratedAdvance } from '../audio/useNarratedAdvance';
import englishCopy from '../i18n/english/Glitch.json';
import { message } from '../i18n/messages';
import { Speaker } from '../audio/Speaker';
import { bugInstructions, type BugKind } from '@codeforge/content';
import { PointHand } from '../story/PointHand';
import { useEffect, useState } from 'react';
import { PlanBlock } from '../blocks/PlanBlock';
import { sound, speak } from '../audio/audio';
export function Gremlin({ jar = false }: { jar?: boolean }) {
  return (
    <svg
      viewBox="0 0 80 84"
      className={jar ? 'glitch-jar' : 'gremlin'}
      aria-hidden="true"
      strokeLinejoin="round"
    >
      {jar && (
        <>
          <rect
            x="10"
            y="14"
            width="60"
            height="64"
            rx="9"
            fill="#8ab9c7"
            stroke="#314852"
            strokeWidth="4"
          />
          <path d="M13 8h54v10H13z" fill="#887155" />
        </>
      )}
      <g stroke="#352542" strokeWidth="3" strokeLinecap="round">
        <path
          fill="none"
          d="M28 37Q24 18 15 19m36 18q6-21 16-22M20 48l-11-4m13 12L9 60m18 2-9 10m40-24 12-6m-12 14 13 4m-16 4 8 9"
        />
        <circle cx="14" cy="18" r="4" fill="#ffbc6b" />
        <circle cx="67" cy="15" r="4" fill="#ffbc6b" />
        <path
          d="M15 48q0-20 21-22 25-5 30 17 5 25-20 29-24 3-31-17z"
          fill="#9564cb"
        />
        <path
          d="M20 52q24 12 43-4-2 20-21 21-15 1-22-17z"
          fill="#754ba8"
          stroke="none"
        />
        <ellipse cx="30" cy="41" rx="11" ry="13" fill="#fff1c9" />
        <ellipse cx="52" cy="38" rx="11" ry="13" fill="#fff1c9" />
        <ellipse cx="33" cy="42" rx="4" ry="6" fill="#342a48" />
        <ellipse cx="50" cy="40" rx="4" ry="6" fill="#342a48" />
        <path d="M32 56q12 5 21-5-2 13-13 12z" fill="#40263f" />
        <path d="m44 56 4-2-1 5z" fill="#fff1c9" stroke="none" />
      </g>
    </svg>
  );
}
// A longest common subsequence keeps all unchanged commands in place.
export function planEdits(correct: string, buggy: string) {
  const a = correct.trim().split('\n'),
    b = buggy.trim().split('\n');
  const lengths = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      lengths[i]![j] =
        a[i] === b[j]
          ? 1 + lengths[i + 1]![j + 1]!
          : Math.max(lengths[i + 1]![j]!, lengths[i]![j + 1]!);
  const rows: { line: string; kind: 'keep' | 'remove' | 'add' }[] = [];
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && a[i] === b[j]) {
      rows.push({ line: a[i++]!, kind: 'keep' });
      j++;
    } else if (
      i < a.length &&
      (j === b.length || lengths[i + 1]![j]! >= lengths[i]![j + 1]!)
    )
      rows.push({ line: a[i++]!, kind: 'remove' });
    else rows.push({ line: b[j++]!, kind: 'add' });
  }
  return rows;
}
export function GlitchScene({
  kind,
  correct,
  starter,
  done,
}: {
  kind: BugKind;
  correct: string;
  starter: string;
  done: () => void;
}) {
  const [swapped, swap] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const proceed = useNarratedAdvance(kind);
  useEffect(() => {
    speak(englishCopy.heheGoodLuck, 'happy');
    let end: ReturnType<typeof setTimeout>;
    const change = setTimeout(
      () =>
        proceed(() => {
          swap(true);
          sound('turn');
          speak(bugInstructions[kind], 'curious');
          end = setTimeout(() => proceed(done), 1650);
        }),
      1350,
    );
    return () => {
      clearTimeout(change);
      clearTimeout(end);
    };
  }, [done, kind, proceed]);
  return (
    <main
      className="payoff-stage glitch-scene"
      data-glitch={swapped ? 'changed' : 'original'}
    >
      <div className="stage-content">
        <p className="stage-kicker">{message(englishCopy.fixIt)}</p>
        <h1>{message(englishCopy.glitchMessedWithMyPlan)}</h1>
        <Speaker
          text={swapped ? bugInstructions[kind] : englishCopy.heheGoodLuck}
        />
        <Gremlin />
        <ol className="glitch-plan">
          {planEdits(correct, starter)
            .filter((row) =>
              swapped ? row.kind !== 'remove' : row.kind !== 'add',
            )
            .map((row, i) => (
              <li key={i} data-edit={row.kind}>
                <PlanBlock line={row.line} />
                {swapped && i === 0 && <PointHand />}
              </li>
            ))}
        </ol>
        <p>
          {swapped
            ? message(englishCopy.robotBugInstructions, {
                bugInstructions: message(bugInstructions[kind]),
              })
            : message(englishCopy.heheGoodLuck)}
        </p>
        <button onClick={() => proceed(done, true)}>
          {message(englishCopy.skipGlitch)}
        </button>
      </div>
    </main>
  );
}

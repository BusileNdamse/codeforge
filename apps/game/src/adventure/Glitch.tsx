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
      shapeRendering="crispEdges"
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
      <path
        d="M14 32h9V20h7v9h19v-9h8v13h8v24h-8v9H46v-8H32v8H21v-9h-8z"
        fill="#ac7bef"
        stroke="#38294f"
        strokeWidth="3"
      />
      <path d="M23 37h11v8H23zm21 0h12v8H44z" fill="#fff2cf" />
      <path d="M27 39h6v6h-6zm17 0h6v6h-6zm-11 9h15v4H33z" fill="#33294b" />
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
  useEffect(() => {
    speak(englishCopy.heheGoodLuck, 'happy');
    const change = setTimeout(() => {
        swap(true);
        sound('turn');
        speak(bugInstructions[kind], 'curious');
      }, 1350),
      end = setTimeout(done, 3000);
    return () => {
      clearTimeout(change);
      clearTimeout(end);
    };
  }, [done, kind]);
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
        <button onClick={done}>{message(englishCopy.skipGlitch)}</button>
      </div>
    </main>
  );
}

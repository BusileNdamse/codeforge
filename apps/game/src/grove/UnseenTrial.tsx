import { useEffect, useMemo, useRef, useState } from 'react';
import { createWorld } from '@codeforge/engine';
import { type Look } from '@codeforge/content';
import { unseenGrove } from '@codeforge/content/sensor-grove';
import { type Timeline } from '@codeforge/runner';
import { WorldView } from '../world/WorldView';
import { BlockIcon } from '../blocks/BlockIcon';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Grove.json';

export function UnseenTrial({
  run,
  look,
  done,
}: {
  run: Timeline;
  look: Look;
  done: () => void;
}) {
  const initial = useMemo(() => createWorld(unseenGrove), []);
  const frames = useMemo(
    () => [
      0,
      ...run.frames.filter((f) => f.kind === 'action').map((f) => f.index),
      run.frames.length - 1,
    ],
    [run],
  );
  const [step, setStep] = useState(() =>
    matchMedia('(prefers-reduced-motion: reduce)').matches
      ? frames.length - 1
      : 0,
  );
  const complete = step === frames.length - 1,
    solved = run.outcome.kind === 'success';
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  useEffect(() => {
    if (complete) return;
    const timer = setTimeout(() => setStep((n) => n + 1), 260);
    return () => clearTimeout(timer);
  }, [step, complete]);
  return (
    <main className="grove-story">
      <article>
        <h1 ref={title} tabIndex={-1}>
          {message(copy.newWorld)}
        </h1>
        <WorldView
          initial={initial}
          timeline={run}
          index={frames[step]!}
          progress={1}
          playing={false}
          finished={complete}
          look={look}
          announcement={message(copy.newWorld)}
        />
        {complete ? (
          <>
            <div role="status">
              {solved && (
                <h2>
                  <BlockIcon name="star" />
                  {message(copy.bonus)}
                </h2>
              )}
              <p>{message(solved ? copy.bonusWin : copy.miss)}</p>
            </div>
            <button onClick={done}>{message(copy.next)}</button>
          </>
        ) : (
          <button onClick={() => setStep(frames.length - 1)}>
            {message(copy.seeResult)}
          </button>
        )}
      </article>
    </main>
  );
}

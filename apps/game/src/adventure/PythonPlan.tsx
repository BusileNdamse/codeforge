import { useState } from 'react';
import { PlanLines } from './PlanLines';
export default function Reveal({
  canyon = false,
  source,
  done,
  show,
  onShow,
}: {
  canyon?: boolean;
  source: string;
  done: () => void;
  show: boolean;
  onShow: () => void;
}) {
  const [line, select] = useState(0);
  return (
    <main className="adventure-page" data-reveal={show ? 'python' : 'offer'}>
      <article>
        <h1>
          {show
            ? 'Your plan in Python'
            : 'Want to see how real programmers write your plan?'}
        </h1>
        {show ? (
          <>
            <p>
              {canyon
                ? 'range(' +
                  (source.match(/range\((\d+)\)/)?.[1] ?? '6') +
                  ') means: do it ' +
                  (source.match(/range\((\d+)\)/)?.[1] ?? '6') +
                  ' times!'
                : 'This is Python, a real language for games, websites and AI!'}
            </p>
            {canyon && (
              <aside>
                <h2>Loops</h2>
                <p>Doing something again without writing it again.</p>
                <p>Programmers call this a loop.</p>
              </aside>
            )}
            <PlanLines source={source} selected={line} select={select} paired />
            <button onClick={done}>Continue</button>
          </>
        ) : (
          <>
            <button onClick={onShow}>Show me!</button>
            <button onClick={done}>Later</button>
          </>
        )}
      </article>
    </main>
  );
}

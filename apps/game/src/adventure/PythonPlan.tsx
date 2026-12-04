import { useState } from 'react';
import { PlanLines } from './PlanLines';
export default function Reveal({
  source,
  done,
  show,
  onShow,
}: {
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
            <p>This is Python, a real language for games, websites and AI!</p>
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

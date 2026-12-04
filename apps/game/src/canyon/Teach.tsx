import { useEffect, useState } from 'react';
import { PlanBlock } from '../blocks/PlanBlock';
import { PointHand } from '../story/PointHand';
import { speak } from '../audio/audio';
import './canyon.css';
export default function Teach({ done }: { done: () => void }) {
  const [fold, set] = useState(false);
  useEffect(() => {
    speak("Six moves? That's a lot of blocks. Watch this!", 'curious');
    const id = setTimeout(() => {
      set(true);
      speak('My Gyro Spinner can repeat things!', 'happy');
    }, 2200);
    return () => clearTimeout(id);
  }, []);
  return (
    <main className="payoff-stage repeat-teaching">
      <article className="stage-content">
        <h1>Six moves? That's a lot of blocks.</h1>
        <p>Watch this!</p>
        <div className="fold-plan" data-fold={fold ? 'repeat' : 'moves'}>
          {fold ? (
            <>
              <PlanBlock line="for i in range(6):" />
              <PlanBlock line="    move()" />
            </>
          ) : (
            Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                style={
                  {
                    transformOrigin: 'top',
                    animationDelay: i * 25 + 'ms',
                    '--fold-y': -i * 36 + 'px',
                  } as React.CSSProperties
                }
              >
                <PlanBlock line="move()" />
              </div>
            ))
          )}
        </div>
        {fold && (
          <>
            <p>My Gyro Spinner can repeat things!</p>
            <p>
              <PointHand /> Tap repeat, then put move inside. Use + to change
              the count.
            </p>
          </>
        )}
        <button onClick={done}>Build my loop</button>
      </article>
    </main>
  );
}

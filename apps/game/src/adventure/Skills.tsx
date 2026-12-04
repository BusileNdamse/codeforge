import { lazy, useState } from 'react';
import type { PlayerData } from '../save/saves';
import { appearance } from '@codeforge/content';
import { actionError } from '../lib/actionError';
const Certificate = lazy(() => import('./Certificate'));
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export default function Skills({
  data,
  done,
  ending = false,
}: {
  data: PlayerData;
  done: () => void;
  ending?: boolean;
}) {
  const [cert, show] = useState(false),
    [error, fail] = useState('');
  const e = data.profile.skills;
  const longest = Math.max(
    e?.longest ?? 0,
    ...data.levels
      .filter((l) => !['lab-01', 'lab-02'].includes(l.levelId))
      .map((l) => l.bestSize ?? 0),
  );
  const skills = [
    [
      longest > 0,
      'You can write an algorithm: your longest saved plan had ' +
        longest +
        ' instructions.',
      'Build a plan and run it.',
    ],
    [
      !!e?.python?.length,
      'You can read real Python: ' + e?.python?.join(', ') + '.',
      'Explore your plan in Python.',
    ],
    [
      !!e?.bugs?.length,
      'You can debug: you caught ' +
        e?.bugs?.length +
        ' ' +
        (e?.bugs?.length === 1 ? 'bug.' : 'bugs.'),
      'Catch Glitch in a Fix it mission.',
    ],
    [
      !!e?.predictions?.length,
      'You can predict code: ' +
        e?.predictions?.length +
        ' correct ' +
        (e?.predictions?.length === 1 ? 'prediction.' : 'predictions.'),
      'Predict where Bolt will stop.',
    ],
    [
      !!e?.lesson,
      'You know how AI learns: you taught Bolt from ' +
        e?.lesson?.count +
        ' examples.',
      'Teach Bolt to spot snacks.',
    ],
  ] as const;
  if (cert)
    return (
      <Certificate
        name={data.profile.nickname}
        look={appearance(data.companion)}
        skills={skills.filter(([ok]) => ok).map(([, line]) => line)}
        back={() => show(false)}
      />
    );
  return (
    <main className="payoff-stage" data-skills>
      <div className="stage-content">
        <p className="stage-kicker">Inventor field notes</p>
        <h1>What you can do now</h1>
        <ul className="proof-list">
          {skills.map(([earned, line, goal]) => (
            <li key={goal}>
              {earned ? (
                line
              ) : (
                <>
                  <b>Next: </b>
                  {goal}
                </>
              )}
            </li>
          ))}
        </ul>
        <div className="stage-buttons">
          <button onClick={() => show(true)}>Certificate</button>
          {e?.bossSource && (
            <button
              onClick={() =>
                void import('./takeHome')
                  .then(({ takeHome }) =>
                    download(
                      new Blob([takeHome(e.bossSource!)], {
                        type: 'text/x-python',
                      }),
                      'bolt_lab.py',
                    ),
                  )
                  .catch((e) => fail(actionError(e)))
              }
            >
              Take your code home
            </button>
          )}
          <button onClick={done}>
            {ending ? 'Continue to reward' : 'Back to brain'}
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </div>
    </main>
  );
}

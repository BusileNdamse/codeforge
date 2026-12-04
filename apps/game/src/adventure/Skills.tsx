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
  const boss = data.levels.find((row) => row.levelId === 'lab-boss');
  const winningSize =
    e?.bossSource?.trim().split('\n').length ??
    boss?.firstSize ??
    boss?.bestSize;
  const skills = [
    [
      !!winningSize,
      'You can write an algorithm: your winning plan restored the generator in ' +
        winningSize +
        ' instructions.',
      'Restore the generator with your plan.',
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
  const loopSkills = [
    ...(e?.saving
      ? [`You can use loops: one repeat block replaced ${e.saving} blocks.`]
      : []),
    ...(e?.nested
      ? ['You can nest loops: you repeated a pattern inside another repeat.']
      : []),
  ];
  if (cert)
    return (
      <Certificate
        name={data.profile.nickname}
        look={appearance(data.companion)}
        loopSkills={loopSkills}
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
        {loopSkills.length > 0 && (
          <section>
            <h2>Loop Canyon</h2>
            <ul className="proof-list">
              {loopSkills.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        )}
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
          {e?.canyonSource && (
            <button
              onClick={() =>
                void Promise.all([
                  import('./takeHome'),
                  import('@codeforge/content/loop-canyon'),
                ])
                  .then(([{ takeHome }, { loopCanyon }]) =>
                    download(
                      new Blob(
                        [
                          takeHome(
                            e.canyonSource!,
                            loopCanyon.find((level) => level.boss),
                          ),
                        ],
                        {
                          type: 'text/x-python',
                        },
                      ),
                      'bolt_canyon.py',
                    ),
                  )
                  .catch((err) => fail(actionError(err)))
              }
            >
              Take home bolt_canyon.py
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

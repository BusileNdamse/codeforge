import settingsCopy from '../i18n/english/Settings.json';
import englishCopy from '../i18n/english/Skills.json';
import { display, message, quantity } from '../i18n/messages';
import { TakeHomeButtons } from './TakeHomeButtons';
import { lazy, useState } from 'react';
import type { PlayerData } from '../save/saves';
import { appearance } from '@codeforge/content';
const Certificate = lazy(() => import('./Certificate'));
export default function Skills({
  data,
  done,
  ending = false,
  fromMap = false,
}: {
  data: PlayerData;
  done: () => void;
  ending?: boolean;
  fromMap?: boolean;
}) {
  const [cert, show] = useState(false);
  const e = data.profile.skills;
  const boss = data.levels.find((row) => row.levelId === 'lab-boss');
  const winningSize =
    e?.bossSource?.trim().split('\n').length ??
    boss?.firstSize ??
    boss?.bestSize;
  const skills = [
    [
      !!winningSize,
      message(englishCopy.algorithm, { count: winningSize }),
      englishCopy.restoreTheGeneratorWithYourPlan,
    ],
    [
      !!e?.python?.length,
      message(englishCopy.realPython, { commands: e?.python?.join(', ') }),
      englishCopy.exploreYourPlanInPython,
    ],
    [
      !!e?.bugs?.length,
      quantity(
        e?.bugs?.length ?? 0,
        englishCopy.bugsOne,
        englishCopy.bugsOther,
      ),
      englishCopy.catchGlitchInAFixItMission,
    ],
    [
      !!e?.predictions?.length,
      quantity(
        e?.predictions?.length ?? 0,
        englishCopy.predictionOne,
        englishCopy.predictionOther,
      ),
      englishCopy.predictWhereRobotWillStop,
    ],
    [
      !!e?.lesson,
      message(englishCopy.teachExamples, { count: e?.lesson?.count }),
      englishCopy.teachRobotToSpotSnacks,
    ],
  ] as const;
  const loopSkills = [
    ...(e?.saving ? [message(englishCopy.saving, { count: e.saving })] : []),
    ...(e?.nested
      ? [englishCopy.youCanNestLoopsYouRepeatedAPatternInsideAnotherRepeat]
      : []),
  ];
  if (cert)
    return (
      <Certificate
        name={data.profile.nickname}
        look={appearance(data.companion, data.profile.colour)}
        loopSkills={loopSkills}
        skills={skills.filter(([ok]) => ok).map(([, line]) => line)}
        back={() => show(false)}
      />
    );
  return (
    <main className="payoff-stage" data-skills>
      <div className="stage-content">
        <p className="stage-kicker">
          {message(englishCopy.inventorFieldNotes)}
        </p>
        <h1>{message(englishCopy.whatYouCanDoNow)}</h1>
        <ul className="proof-list">
          {skills.map(([earned, line, goal]) => (
            <li key={goal}>
              {earned ? (
                display(line)
              ) : (
                <>
                  <b>{message(englishCopy.next)}</b>
                  {display(goal)}
                </>
              )}
            </li>
          ))}
        </ul>
        {loopSkills.length > 0 && (
          <section>
            <h2>{message(englishCopy.loopCanyon)}</h2>
            <ul className="proof-list">
              {loopSkills.map((line) => (
                <li key={line}>{display(line)}</li>
              ))}
            </ul>
          </section>
        )}
        <div className="stage-buttons">
          <button onClick={() => show(true)}>
            {message(englishCopy.certificate)}
          </button>
          <TakeHomeButtons data={data} />
          <button onClick={done}>
            {ending
              ? message(englishCopy.continueToReward)
              : message(
                  fromMap ? settingsCopy.backToMap : englishCopy.backToBrain,
                )}
          </button>
        </div>
      </div>
    </main>
  );
}

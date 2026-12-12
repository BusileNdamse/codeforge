import { cards } from '../learning/conceptCards';
import { Picture } from '../menu/Picture';
import { BlockIcon } from '../blocks/BlockIcon';
import labels from '../i18n/english/Screens.json';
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
  destination,
}: {
  data: PlayerData;
  done: () => void;
  ending?: boolean;
  fromMap?: boolean;
  destination?: string;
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
        look={appearance(data.companion, data.profile.colour, data.levels)}
        loopSkills={loopSkills}
        skills={skills.filter(([ok]) => ok).map(([, line]) => line)}
        back={() => show(false)}
      />
    );
  return (
    <main
      className="scene-page scrapbook"
      data-ending-notes={ending}
      data-skills
    >
      <header className="picture-actions">
        {!ending && (
          <button onClick={done}>
            <Picture
              icon="back"
              label={
                destination ??
                message(
                  fromMap ? settingsCopy.backToMap : englishCopy.backToBrain,
                )
              }
            />
          </button>
        )}

        {(
          [
            'lab',
            'can',
            'grove',
            ...(data.levels.some((l) => l.levelId.startsWith('factory-'))
              ? ['factory']
              : []),
          ] as const
        ).map((region, i) => {
          const count = data.levels
            .filter((l) => l.levelId.startsWith(region + '-'))
            .reduce((sum, l) => sum + l.bestStars, 0);
          return (
            <span
              key={region}
              role="img"
              aria-label={message(labels.stars, {
                region: display(
                  [
                    'Awakening Lab',
                    'Loop Canyon',
                    'Sensor Grove',
                    'Automation Factory',
                  ][i],
                ),
                count,
              })}
              className={'region-stamp stamp-' + region}
            >
              <BlockIcon
                name={(['power', 'repeat', 'eye', 'notebook'] as const)[i]!}
              />
              <BlockIcon name="star" />
              {count}
            </span>
          );
        })}
      </header>
      <h1>
        {message(
          ending ? englishCopy.whatYouCanDoNow : englishCopy.inventorFieldNotes,
        )}
      </h1>
      <ul className="proof-list sticker-grid">
        {skills.map(([earned, line, goal], i) => (
          <li key={goal}>
            <details>
              <summary>
                <BlockIcon
                  name={
                    (['move', 'notes', 'wrench', 'eye', 'spark'] as const)[i]!
                  }
                />
                <strong>
                  {message(
                    [
                      labels.algorithm,
                      labels.python,
                      labels.bugs,
                      labels.predictions,
                      labels.examples,
                    ][i]!,
                  )}
                </strong>
                <BlockIcon name={earned ? 'star' : 'lock'} />
              </summary>
              {!earned && <b>{message(englishCopy.next)}</b>}
              <p>{display(earned ? line : goal)}</p>
            </details>
          </li>
        ))}
        {loopSkills.map((line) => (
          <li key={line}>
            <details>
              <summary>
                <BlockIcon name="repeat" />
                {message(englishCopy.loopCanyon)}
              </summary>
              <p>{display(line)}</p>
            </details>
          </li>
        ))}
      </ul>
      {data.mastery.learned.length > 0 && (
        <details className="learned-album">
          <summary>{message(labels.more)}</summary>
          <ul className="sticker-grid">
            {data.mastery.learned.map((tag) => (
              <li key={tag}>
                <details>
                  <summary>
                    <BlockIcon
                      name={
                        tag.startsWith('loop')
                          ? 'repeat'
                          : tag.startsWith('debug')
                            ? 'wrench'
                            : tag.startsWith('function.')
                              ? 'notebook'
                              : tag === 'condition.branch'
                                ? 'eye'
                                : 'bolt'
                      }
                    />
                    {message(cards[tag][0])}
                  </summary>
                  <p>{message(cards[tag][1])}</p>
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
      <div className="picture-actions">
        {ending && (
          <button onClick={done}>
            {message(englishCopy.continueToReward)}
          </button>
        )}
        {!!winningSize && (
          <button className="trophy-card" onClick={() => show(true)}>
            <BlockIcon name="trophy" />
            {message(englishCopy.certificate)}
          </button>
        )}
        <TakeHomeButtons
          data={data}
          withGrove={
            data.levels.some(
              (l) => l.levelId === 'can-boss' && l.bestStars > 0,
            ) || data.profile.playtestRegion === 'sensor-grove'
          }
        />
      </div>
    </main>
  );
}

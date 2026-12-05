import { MissionCard } from '../play/MissionCard';
import winText from '../i18n/english/Win.json';
import englishCopy from '../i18n/english/Practice.json';
import { display, message } from '../i18n/messages';
import { useCallback, useLayoutEffect, useMemo, useState, useRef } from 'react';
import { createWorld } from '@codeforge/engine';
import {
  rewards,
  watchingBug,
  appearance,
  levelText,
  type LevelDefinition,
  type Rewards,
} from '@codeforge/content';
import { RoomContext } from '../world/RoomContext';
import { LevelPlayer } from '../play/LevelPlayer';
import type { IndexedDbProgressStore, Submission } from '../save/saves';
import { actionError } from '../lib/actionError';
import Cards from './Cards';
export default function Practice({
  mission,
  store,
  id,
  back,
  painter,
}: {
  mission: LevelDefinition;
  store: IndexedDbProgressStore;
  id: string;
  back: () => void;
  painter?: typeof import('../canyon/machines').canyonMachine | undefined;
}) {
  const [briefing, showCard] = useState(true);
  const [paid, finish] = useState<Rewards>(),
    [error, fail] = useState('');
  const nextButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (paid) nextButton.current?.focus({ preventScroll: true });
  }, [paid]);
  const config = useMemo(
    () => ({
      definition: mission.world,
      initial: createWorld(mission.world),
      name: levelText(mission, mission.titleKey)!,
      goal: levelText(mission, mission.missionKey)!,
      source: mission.starterSource ?? '',
    }),
    [mission],
  );
  const submit = useCallback(
    (run: Submission) =>
      watchingBug(mission.starterSource, run.source)
        ? Promise.resolve(rewards(0, 0, false))
        : store.learn(
            {
              type: 'run',
              id,
              concepts: mission.concepts,
              ...(run.failedWorld && {
                failedWorld: run.failedWorld,
                levelId: mission.id,
              }),
              solved: run.outcome === 'success',
              hints: run.hintsUsed,
            },
            run,
          ),
    [store, id, mission],
  );
  const solved = useCallback(
    (_size: number, _hint: boolean, result: Rewards) => finish(result),
    [],
  );
  const review = mission.kind === 'review';
  async function leave() {
    try {
      await store.learn({ type: 'leave', id });
      back();
    } catch (e) {
      fail(actionError(e));
    }
  }
  return (
    <>
      {error && <p role="alert">{display(error)}</p>}
      {briefing ? (
        <MissionCard
          level={mission}
          look={appearance(store.data.companion)}
          back={() => void leave()}
          start={() => showCard(false)}
        />
      ) : paid ? (
        <main className="win-shade">
          <article
            className="station-card success-overlay"
            aria-labelledby="practice-win"
          >
            <h1 id="practice-win">
              {review
                ? message(englishCopy.maintenanceComplete)
                : message(englishCopy.niceNowTryTheFullMission)}
            </h1>
            <button className="go" ref={nextButton} onClick={back}>
              {message(winText.next)}
            </button>
            <div className="reward-details">
              {review && (
                <p>
                  {message(englishCopy.creditsCredits, {
                    credits: paid.credits,
                  })}
                </p>
              )}
              <Cards
                tags={paid.learned ?? []}
                title={message(englishCopy.whatYouJustLearned)}
              />
            </div>
          </article>
        </main>
      ) : (
        <RoomContext.Provider
          value={{ room: mission.room, lit: false, repairStart: null, painter }}
        >
          <LevelPlayer
            mission={mission}
            level={config}
            options={{
              maxBlocks: mission.blockLimit,
              unlockedCommands: mission.commands,
            }}
            unlocks={{
              unlockedCommands: mission.commands,
              features: mission.features,
            }}
            look={appearance(store.data.companion)}
            muted={store.settings.muted}
            onMute={() =>
              void store
                .configure({ muted: !store.settings.muted })
                .catch((e) => fail(actionError(e)))
            }
            codeVisible={store.settings.codeVisible}
            toggleCode={() =>
              void store
                .configure({ codeVisible: !store.settings.codeVisible })
                .catch((e) => fail(actionError(e)))
            }
            onBack={() => void leave()}
            onAttempt={submit}
            onSolved={solved}
          />
        </RoomContext.Provider>
      )}
    </>
  );
}

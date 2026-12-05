import englishCopy from '../i18n/english/Practice.json';
import { display, message } from '../i18n/messages';
import { useCallback, useMemo, useState } from 'react';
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
  const [paid, finish] = useState<Rewards>(),
    [error, fail] = useState('');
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
        : store.learn({
            type: 'run',
            id,
            concepts: mission.concepts,
            solved: run.outcome === 'success',
            hints: run.hintsUsed,
          }),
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
      {paid ? (
        <main className="region station-page">
          <article className="station-card">
            <h1>
              {review
                ? message(englishCopy.maintenanceComplete)
                : message(englishCopy.niceNowTryTheFullMission)}
            </h1>
            {review && (
              <p>
                {message(englishCopy.creditsCredits, { credits: paid.credits })}
              </p>
            )}
            <Cards
              tags={paid.learned ?? []}
              title={message(englishCopy.whatYouJustLearned)}
            />
            <button onClick={back}>
              {review
                ? message(englishCopy.backToMap)
                : message(englishCopy.returnToFullMission)}
            </button>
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
            onBack={() => void leave()}
            onAttempt={submit}
            onSolved={solved}
          />
        </RoomContext.Provider>
      )}
    </>
  );
}

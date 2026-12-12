import { MissionCard } from '../play/MissionCard';
import { Win, type Award } from '../story/Win';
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
  followUp,
}: {
  mission: LevelDefinition;
  store: IndexedDbProgressStore;
  id: string;
  back: () => void;
  followUp?: { label: string; start: () => void } | undefined;
  painter?: typeof import('../canyon/machines').canyonMachine | undefined;
}) {
  const [briefing, showCard] = useState(true);
  const [award, finish] = useState<Award>(),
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
    (
      size: number,
      hints: boolean,
      paid: Rewards,
      source: string,
      world: import('@codeforge/engine').WorldState,
    ) =>
      finish({
        stars: 0,
        efficient: size <= mission.starTarget,
        independent: !hints,
        paid,
        source,
        world,
      }),
    [mission.starTarget],
  );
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
          look={appearance(
            store.data.companion,
            store.data.profile.colour,
            store.data.levels,
          )}
          back={() => void leave()}
          start={() => showCard(false)}
        />
      ) : award ? (
        <Win
          level={mission}
          award={award}
          painter={painter}
          look={appearance(
            store.data.companion,
            store.data.profile.colour,
            store.data.levels,
          )}
          next={followUp?.start ?? back}
          nextLabel={followUp?.label}
          map={back}
          retry={() => {
            finish(undefined);
            showCard(true);
          }}
          invite={
            <Cards
              tags={award.paid.learned ?? []}
              title={message(englishCopy.whatYouJustLearned)}
            />
          }
        />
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
            look={appearance(
              store.data.companion,
              store.data.profile.colour,
              store.data.levels,
            )}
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
            coaching={store.data.profile.coaching?.[mission.id]}
            onAttempt={submit}
            onSolved={solved}
          />
        </RoomContext.Provider>
      )}
    </>
  );
}

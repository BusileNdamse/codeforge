import { useState, useCallback, useMemo, useSyncExternalStore } from 'react';
import { createWorld } from '@codeforge/engine';
import { sensorGrove, grovePractice } from '@codeforge/content/sensor-grove';
import { appearance, levelText, type Rewards } from '@codeforge/content';
import { LevelPlayer } from '../play/LevelPlayer';
import { Win, type Award } from '../story/Win';
import { GlitchScene } from '../adventure/Glitch';
import Practice from '../learning/Practice';
import { RoomContext } from '../world/RoomContext';
import { newEpisode } from '../save/episode';
import { actionError } from '../lib/actionError';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Grove.json';
import { download } from '../lib/download';
import type { Submission, IndexedDbProgressStore } from '../save/saves';
import './grove.css';

export default function Grove({
  store,
  back,
}: {
  store: IndexedDbProgressStore;
  back: () => void;
}) {
  const [index, select] = useState(0),
    [view, show] = useState<'map' | 'player' | 'glitch'>('map');
  const [episode, visit] = useState(newEpisode),
    [practice, practise] = useState<string>();
  const [award, win] = useState<Award>(),
    [error, fail] = useState('');
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const settings = useSyncExternalStore(store.subscribe, store.getSettings);
  const level = sensorGrove[index]!;
  const config = useMemo(
    () => ({
      definition: level.world,
      initial: createWorld(level.world),
      name: levelText(level, 'title')!,
      goal: levelText(level, 'goal')!,
      source: level.starterSource ?? '',
    }),
    [level],
  );
  const smaller = useMemo(() => grovePractice(level), [level]);
  const start = useCallback(() => show('player'), []);
  function enter(i: number) {
    const next = sensorGrove[i];
    if (!next || (i > 0 && !progress[sensorGrove[i - 1]!.id])) return;
    select(i);
    visit(newEpisode());
    win(undefined);
    show(next.bugKind ? 'glitch' : 'player');
  }
  const submit = useCallback(
    (s: Submission) => store.submit({ ...s, episodeId: episode }),
    [store, episode],
  );
  const finish = useCallback(
    (size: number, hints: boolean, paid: Rewards) =>
      win({
        efficient: size <= level.starTarget,
        independent: !hints,
        stars: 1 + Number(size <= level.starTarget) + Number(!hints),
        paid,
      }),
    [level],
  );
  const report = (e: unknown) => fail(actionError(e));
  const notice = error && <p role="alert">{message(error)}</p>;
  if (view === 'map')
    return (
      <main className="grove-map">
        <header>
          <button onClick={back}>{message(copy.sky)}</button>
          <h1>{message(copy.title)}</h1>
          <p>{message(copy.instruction)}</p>
        </header>
        {notice}
        <ol>
          {Array.from({ length: 13 }, (_, i) => {
            const l = sensorGrove[i];
            return (
              <li key={i} data-level={l?.id}>
                <button
                  disabled={
                    !l || (i > 0 && !progress[sensorGrove[i - 1]?.id ?? ''])
                  }
                  onClick={() => enter(i)}
                >
                  <span>{i + 1}</span>
                  {l ? message(levelText(l, 'title')!) : message(copy.waiting)}
                </button>
              </li>
            );
          })}
        </ol>
        <button
          onClick={() =>
            void import('./takeHome')
              .then(({ groveKit }) =>
                download(
                  new Blob([groveKit()], { type: 'text/plain' }),
                  'bolt_grove.py',
                ),
              )
              .catch(report)
          }
        >
          {message(copy.kit)}
        </button>
      </main>
    );
  if (view === 'glitch' && level.bugKind)
    return (
      <GlitchScene
        kind={level.bugKind}
        starter={level.starterSource!}
        correct={level.referenceSolution}
        done={start}
      />
    );
  if (award)
    return (
      <Win
        level={level}
        award={award}
        retry={() => enter(index)}
        map={() => show('map')}
        next={() =>
          index + 1 < sensorGrove.length ? enter(index + 1) : show('map')
        }
      />
    );
  return (
    <>
      {notice}
      <RoomContext.Provider
        value={{ room: level.room, lit: false, repairStart: null }}
      >
        <div className="mission-shell" hidden={!!practice} inert={!!practice}>
          <LevelPlayer
            key={episode}
            level={config}
            mission={level}
            look={appearance(store.data.companion)}
            options={{
              maxBlocks: level.blockLimit,
              unlockedCommands: level.commands,
            }}
            unlocks={{
              features: level.features,
              unlockedCommands: level.commands,
            }}
            muted={settings.muted}
            onMute={() =>
              void store.configure({ muted: !settings.muted }).catch(report)
            }
            codeAvailable
            codeVisible={settings.codeVisible}
            toggleCode={() =>
              void store
                .configure({ codeVisible: !settings.codeVisible })
                .catch(report)
            }
            suspended={!!practice}
            onAttempt={submit}
            onSolved={finish}
            onBack={() =>
              void store
                .learn({ type: 'leave', id: episode })
                .then(() => show('map'))
                .catch(report)
            }
            smaller={() =>
              void store
                .learn({ type: 'easier', levelId: smaller.id })
                .then(() => practise(newEpisode()))
                .catch(report)
            }
          />
        </div>
      </RoomContext.Provider>
      {practice && (
        <Practice
          id={practice}
          mission={smaller}
          store={store}
          back={() => practise(undefined)}
        />
      )}
    </>
  );
}

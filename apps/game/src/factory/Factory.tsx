import { useMemo, useCallback, useState, useSyncExternalStore } from 'react';
import {
  automationFactory as levels,
  factoryPractice,
} from '@codeforge/content/automation-factory';
import { createWorld } from '@codeforge/engine';
import { levelText, type Rewards } from '@codeforge/content';
import {
  MapKit,
  StopBadge,
  Stars,
  stopName,
  type Navigation,
} from '../menu/MapKit';
import { BlockIcon } from '../blocks/BlockIcon';
import { Gremlin, GlitchScene } from '../adventure/Glitch';
import { MissionCard } from '../play/MissionCard';
import { LevelPlayer } from '../play/LevelPlayer';
import { Win, type Award } from '../story/Win';
import Practice from '../learning/Practice';
import { RoomContext } from '../world/RoomContext';
import { newEpisode } from '../save/episode';
import type { IndexedDbProgressStore, Submission } from '../save/saves';
import { message } from '../i18n/messages';
import copy from '../i18n/english/Factory.json';
import menu from '../i18n/english/Menu.json';
import grove from '../i18n/english/Grove.json';
import { actionError } from '../lib/actionError';
import { download } from '../lib/download';
import { Machine, FactoryWalls } from './FactoryArt';
import './factory.css';
export default function Factory({
  store,
  nav,
  startIndex,
  back,
}: {
  store: IndexedDbProgressStore;
  nav: Navigation;
  startIndex?: number | undefined;
  back: () => void;
}) {
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const settings = useSyncExternalStore(store.subscribe, store.getSettings);
  const [index, select] = useState(startIndex ?? 0),
    [view, show] = useState<'map' | 'card' | 'glitch' | 'play'>(
      startIndex === undefined ? 'map' : 'card',
    );
  const [episode, visit] = useState(newEpisode),
    [practice, practise] = useState<string>(),
    [award, win] = useState<Award>(),
    [error, fail] = useState('');
  const level = levels[index]!,
    next = Math.max(
      0,
      levels.findIndex((l) => !progress[l.id]),
    );
  const config = useMemo(
    () => ({
      definition: level.world,
      initial: createWorld(level.world),
      name: levelText(level, level.titleKey)!,
      goal: levelText(level, level.missionKey)!,
      source: level.starterSource ?? '',
    }),
    [level],
  );
  const submit = useCallback(
    (s: Submission) => store.submit({ ...s, episodeId: episode }),
    [store, episode],
  );
  const finish = useCallback(
    (
      size: number,
      hints: boolean,
      paid: Rewards,
      source: string,
      world: import('@codeforge/engine').WorldState,
    ) =>
      win({
        source,
        world,
        paid,
        efficient: size <= level.starTarget,
        independent: !hints,
        stars: 1 + Number(size <= level.starTarget) + Number(!hints),
      }),
    [level],
  );
  const report = (e: unknown) => fail(actionError(e));
  function enter(i: number) {
    if (!levels[i] || (i > 0 && !progress[levels[i - 1]!.id])) return;
    select(i);
    visit(newEpisode());
    win(undefined);
    show('card');
  }
  if (view === 'map')
    return (
      <MapKit
        place="factory"
        title={message(copy.title)}
        backName={message(grove.sky)}
        back={back}
        nav={nav}
        number={next + 1}
        play={() => enter(next)}
      >
        <div className="factory-floor">
          <svg
            viewBox="0 0 340 600"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <FactoryWalls />
            <path
              d="M95 540 C20 435 335 486 248 370 S32 342 80 230 S261 232 235 94"
              stroke="#283e4c"
              strokeWidth="34"
              fill="none"
            />
            <path
              d="M95 540 C20 435 335 486 248 370 S32 342 80 230 S261 232 235 94"
              stroke="#95ada6"
              strokeWidth="23"
              strokeDasharray="5 6"
              fill="none"
            />
          </svg>
          <div
            className="factory-control"
            role="img"
            aria-label={message(copy.control)}
          >
            <Gremlin />
          </div>
          {levels.map((l, i) => {
            const done = !!progress[l.id],
              locked = i > 0 && !progress[levels[i - 1]!.id];
            return (
              <button
                key={l.id}
                data-level={l.id}
                data-next={i === next}
                data-repaired={done}
                className="factory-stop"
                style={{
                  left: [28, 73, 24, 69][i] + '%',
                  top: [90, 62, 39, 16][i] + '%',
                }}
                aria-current={i === next ? 'step' : undefined}
                aria-disabled={locked}
                aria-label={stopName(
                  l,
                  done ? menu.done : locked ? menu.locked : menu.next,
                )}
                onClick={() => enter(i)}
              >
                <Machine station={i} lit={done} />
                <StopBadge
                  number={i + 1}
                  active={i === next}
                  boss={false}
                  locked={locked}
                  look={nav.look}
                />
                {done && <Stars count={progress[l.id]!} />}
              </button>
            );
          })}
        </div>
        <button
          onClick={() =>
            void import('./takeHome')
              .then(({ factoryKit }) =>
                download(
                  new Blob([factoryKit()], { type: 'text/x-python' }),
                  'bolt_factory.py',
                ),
              )
              .catch(report)
          }
        >
          <BlockIcon name="down" />
          {message(copy.kit)}
        </button>
        {error && <p role="alert">{message(error)}</p>}
      </MapKit>
    );
  if (view === 'card')
    return (
      <MissionCard
        level={level}
        look={nav.look}
        back={() => show('map')}
        start={() => show(level.bugKind ? 'glitch' : 'play')}
      />
    );
  if (view === 'glitch' && level.bugKind)
    return (
      <GlitchScene
        kind={level.bugKind}
        starter={level.starterSource!}
        correct={level.referenceSolution}
        done={() => show('play')}
      />
    );
  if (award)
    return (
      <Win
        level={level}
        look={nav.look}
        award={award}
        next={() =>
          index + 1 < levels.length ? enter(index + 1) : show('map')
        }
        map={() => show('map')}
        retry={() => enter(index)}
      />
    );
  return (
    <RoomContext.Provider
      value={{ room: level.room, lit: !!progress[level.id], repairStart: null }}
    >
      <div className="mission-shell" hidden={!!practice} inert={!!practice}>
        <LevelPlayer
          key={episode}
          mission={level}
          level={config}
          look={nav.look}
          options={{
            maxBlocks: level.blockLimit,
            unlockedCommands: level.commands,
          }}
          unlocks={{
            features: level.features,
            unlockedCommands: level.commands,
          }}
          predictionEnabled={settings.predict}
          togglePrediction={() =>
            void store.configure({ predict: !settings.predict }).catch(report)
          }
          muted={settings.muted}
          onMute={() =>
            void store.configure({ muted: !settings.muted }).catch(report)
          }
          codeVisible={settings.codeVisible}
          toggleCode={() =>
            void store
              .configure({ codeVisible: !settings.codeVisible })
              .catch(report)
          }
          coaching={store.data.profile.coaching?.[level.id]}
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
              .learn({ type: 'easier', levelId: factoryPractice[index]!.id })
              .then(() => practise(newEpisode()))
              .catch(report)
          }
        />
      </div>
      {practice && (
        <Practice
          id={practice}
          store={store}
          mission={factoryPractice[index]!}
          back={() => practise(undefined)}
        />
      )}{' '}
      {error && <p role="alert">{message(error)}</p>}
    </RoomContext.Provider>
  );
}

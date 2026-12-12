import { useMemo, useCallback, useState, useSyncExternalStore } from 'react';
import {
  automationFactory as levels,
  factoryPractice,
  factoryReviews,
} from '@codeforge/content/automation-factory';
import { dueConcepts, pickPuzzle } from '@codeforge/learning';
import { Caption } from '../story/Opening';
import { BoltPortrait } from '../world/BoltPortrait';
import Cards from '../learning/Cards';
import Reflection from '../learning/Reflection';
import { createWorld } from '@codeforge/engine';
import {
  levelText,
  type LevelDefinition,
  type Rewards,
} from '@codeforge/content';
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
const stops = levels.map((level, i) => ({
  level,
  x: i % 2 ? 245 : 85,
  y: 569 - i * 44,
}));
const belt = stops
  .map(({ x, y }, i) => (i ? 'L' : 'M') + x + ' ' + y)
  .join(' ');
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
    [view, show] = useState<
      'opening' | 'ending' | 'map' | 'card' | 'glitch' | 'play'
    >(
      !settings.factoryOpened ||
        (store.data.profile.playtestRegion === 'automation-factory' &&
          store.data.profile.playtestOpeningPending)
        ? 'opening'
        : startIndex === undefined
          ? 'map'
          : 'card',
    );
  const [episode, visit] = useState(newEpisode),
    [practice, practise] = useState<{ id: string; level: LevelDefinition }>(),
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
  const [review, setReview] = useState<{
    id: string;
    level: LevelDefinition;
  }>();
  const due = dueConcepts(store.data.reviews, () => new Date()).find(
    (c) => c === 'function.param' || c === 'function.define',
  );
  async function startReview() {
    if (!due) return;
    const puzzle = pickPuzzle(
      store.data.reviews,
      due,
      factoryReviews.filter((l) => l.concepts.includes(due)).map((l) => l.id),
    );
    const selected = factoryReviews.find((l) => l.id === puzzle);
    if (!selected) return;
    const id = newEpisode();
    await store.learn({
      type: 'review',
      id,
      concept: due,
      puzzle: selected.id,
    });
    setReview({ id, level: selected });
  }
  if (review)
    return (
      <Practice
        id={review.id}
        mission={review.level}
        store={store}
        back={() => setReview(undefined)}
      />
    );
  async function startPractice(job: LevelDefinition) {
    try {
      await store.learn({ type: 'easier', levelId: job.id });
      practise({ id: newEpisode(), level: job });
    } catch (e) {
      report(e);
    }
  }
  async function finishOpening() {
    await store.configure({ factoryOpened: true });
    if (store.data.profile.playtestOpeningPending)
      await store.evidence({ seenPlaytestOpening: 'automation-factory' });
    show(startIndex === undefined ? 'map' : 'card');
  }
  if (view === 'opening' || view === 'ending')
    return (
      <main className="factory-story">
        <svg
          className="factory-backdrop"
          viewBox="0 0 340 600"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <FactoryWalls />
        </svg>
        <article>
          <div className="assembly-line" data-running={view === 'ending'}>
            {[0, 1, 2, 3].map((i) => (
              <Machine key={i} station={i} lit={view === 'ending'} />
            ))}
          </div>
          <div className="factory-villain" data-flee={view === 'ending'}>
            <Gremlin />
          </div>
          <BoltPortrait
            look={nav.look}
            mood={view === 'ending' ? 'proud' : 'curious'}
          />
          <Caption
            line={message(view === 'opening' ? copy.opening : copy.ending)}
          />
          {view === 'ending' && <p>{message(copy.teaser)}</p>}
          <button
            onClick={() =>
              view === 'opening'
                ? void finishOpening().catch(report)
                : show('map')
            }
          >
            {message(grove.next)}
          </button>
          {view === 'opening' && (
            <button onClick={() => void finishOpening().catch(report)}>
              {message(grove.skip)}
            </button>
          )}
          {error && <p role="alert">{message(error)}</p>}
        </article>
      </main>
    );
  if (view === 'map')
    return (
      <MapKit
        extras={
          due && (
            <button onClick={() => void startReview().catch(report)}>
              <BlockIcon name="wrench" />
              {message(grove.maintenance)}
            </button>
          )
        }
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
            <path d={belt} stroke="#283e4c" strokeWidth="34" fill="none" />
            <path
              d={belt}
              stroke="#95ada6"
              strokeWidth="23"
              strokeDasharray="5 6"
              fill="none"
            />
          </svg>
          {stops.map(({ level: l, x, y }, i) => {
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
                  left: x / 3.4 + '%',
                  top: y / 6 + '%',
                }}
                aria-current={i === next ? 'step' : undefined}
                aria-disabled={locked}
                aria-label={stopName(
                  l,
                  done ? menu.done : locked ? menu.locked : menu.next,
                )}
                onClick={() => enter(i)}
              >
                <Machine station={l.boss ? 4 : i % 4} lit={done} />
                <StopBadge
                  number={i + 1}
                  active={i === next}
                  boss={l.boss}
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
        invite={
          <>
            <Cards
              tags={award.paid.learned ?? []}
              title={message(grove.learned)}
            />
            {level.boss && (
              <Reflection store={store} levelId={level.id} canyon={false} />
            )}
          </>
        }
        next={() =>
          index + 1 < levels.length ? enter(index + 1) : show('ending')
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
          smaller={() => void startPractice(factoryPractice[index]!)}
        />
      </div>
      {practice && (
        <Practice
          key={practice.id}
          id={practice.id}
          store={store}
          mission={practice.level}
          followUp={
            practice.level.id === 'factory-boss-small'
              ? {
                  label: copy.tryPartTwo,
                  start: () =>
                    void startPractice(
                      factoryPractice.find(
                        (l) => l.id === 'factory-boss-inspect-small',
                      )!,
                    ),
                }
              : undefined
          }
          back={() => practise(undefined)}
        />
      )}{' '}
      {error && <p role="alert">{message(error)}</p>}
    </RoomContext.Provider>
  );
}

import { MissionCard } from '../play/MissionCard';
import { useState, useCallback, useMemo, useSyncExternalStore } from 'react';
import { prepare, simulateVariants, type Timeline } from '@codeforge/runner';
import { dueConcepts, pickPuzzle } from '@codeforge/learning';
import { Bed } from './Bed';
import { Caption } from '../story/Opening';
import { BoltPortrait } from '../world/BoltPortrait';
import { UnseenTrial } from './UnseenTrial';
import Cards from '../learning/Cards';
import Reflection from '../learning/Reflection';
import { createWorld } from '@codeforge/engine';
import {
  sensorGrove,
  grovePractice,
  unseenGrove,
  groveReviews,
} from '@codeforge/content/sensor-grove';
import {
  appearance,
  brainParts,
  levelText,
  type Rewards,
} from '@codeforge/content';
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
    [view, show] = useState<
      | 'card'
      | 'map'
      | 'player'
      | 'glitch'
      | 'opening'
      | 'upgrade'
      | 'bonus'
      | 'ending'
    >(
      store.data.companion.modules.includes('eye') &&
        !(
          store.data.profile.playtestRegion === 'sensor-grove' &&
          store.data.profile.playtestOpeningPending
        )
        ? 'map'
        : 'opening',
    );
  const [episode, visit] = useState(newEpisode),
    [practice, practise] = useState<string>();
  const [bonus, setBonus] = useState<Timeline>();
  const [review, setReview] = useState<{
    id: string;
    level: (typeof sensorGrove)[number];
  }>();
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
    setBonus(undefined);
    show('card');
  }
  const submit = useCallback(
    (s: Submission) => {
      let result: Timeline | undefined;
      if (level.boss && s.outcome === 'success' && s.source) {
        const p = prepare(s.source, {
          features: level.features,
          unlockedCommands: level.commands,
        });
        if (p.ok) result = simulateVariants(p, [unseenGrove]);
      }
      setBonus(result);
      return store.submit({
        ...s,
        episodeId: episode,
        ...(result?.outcome.kind === 'success' && { unseenStar: true }),
      });
    },
    [store, episode, level],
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
        efficient: size <= level.starTarget,
        independent: !hints,
        stars: 1 + Number(size <= level.starTarget) + Number(!hints),
        paid,
      }),
    [level],
  );
  const report = (e: unknown) => fail(actionError(e));
  const notice = error && <p role="alert">{message(error)}</p>;
  const look = appearance(store.data.companion);
  const due = dueConcepts(store.data.reviews, () => new Date()).find(
    (c) => c === 'loop.while' || c === 'condition.branch',
  );
  async function startReview() {
    if (!due) return;
    const puzzle = pickPuzzle(
      store.data.reviews,
      due,
      groveReviews.filter((p) => p.concepts.includes(due)).map((p) => p.id),
    );
    const level = groveReviews.find((p) => p.id === puzzle);
    if (!level) return;
    const id = newEpisode();
    await store.learn({ type: 'review', id, concept: due, puzzle: level.id });
    setReview({ id, level });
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
  if (view === 'opening' || view === 'upgrade') {
    const install = () =>
      void store
        .evidence({ installEye: true })
        .then(() => show('map'))
        .catch(report);
    return (
      <main className="grove-story">
        <article>
          <Bed lit={false} />
          <BoltPortrait
            look={{ ...look, eye: view === 'upgrade' }}
            mood="curious"
          />
          <Caption
            key={view}
            line={message(view === 'opening' ? copy.opening : copy.upgrade)}
          />
          <button
            onClick={view === 'opening' ? () => show('upgrade') : install}
          >
            {message(view === 'opening' ? copy.next : copy.enterBeds)}
          </button>
          <button onClick={install}>{message(copy.skip)}</button>
          {notice}
        </article>
      </main>
    );
  }
  if (view === 'bonus' && bonus)
    return <UnseenTrial run={bonus} look={look} done={() => show('ending')} />;
  if (view === 'ending')
    return (
      <main className="grove-story grove-ending">
        <article>
          <h1>{message(copy.restored)}</h1>
          <Bed lit />
          <BoltPortrait look={look} mood="proud" />
          <p>{message(copy.ending)}</p>
          <p>{message(copy.teaser)}</p>
          <button onClick={() => show('map')}>{message(copy.backBeds)}</button>
        </article>
      </main>
    );
  if (view === 'map')
    return (
      <main className="grove-map">
        <header>
          <button onClick={back}>{message(copy.sky)}</button>
          <h1>{message(copy.title)}</h1>
          <p>{message(copy.instruction)}</p>
        </header>
        {notice}
        {due && (
          <button onClick={() => void startReview().catch(report)}>
            {message(copy.maintenance)}
          </button>
        )}
        <ol>
          {sensorGrove.map((l, i) => {
            const lit = !!progress[l.id];
            return (
              <li key={i} data-level={l.id} data-lit={lit}>
                <button
                  disabled={i > 0 && !progress[sensorGrove[i - 1]!.id]}
                  onClick={() => enter(i)}
                >
                  <span>{i + 1}</span>
                  <Bed lit={lit} />
                  <span className="bed-title">
                    {message(levelText(l, 'title')!)}
                  </span>
                  <small className="bed-status">
                    {message(lit ? copy.bloom : copy.dark)}
                    {l.boss && store.data.profile.skills?.groveStar && (
                      <span>{message(copy.bonus)}</span>
                    )}
                  </small>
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
  if (view === 'card')
    return (
      <MissionCard
        level={level}
        look={look}
        back={() => show('map')}
        start={() => show(level.bugKind ? 'glitch' : 'player')}
      />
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
        look={look}
        level={level}
        award={award}
        invite={
          <>
            <p className="grove-repaired">
              <Bed lit />
              {message(copy.bloom)}
            </p>
            {award.paid.learned?.includes('condition.branch') && (
              <article className="learned-cards">
                <h2>{message(brainParts[2][0])}</h2>
                <p>{message(brainParts[2][3])}</p>
              </article>
            )}
            <Cards
              tags={award.paid.learned ?? []}
              title={message(copy.learned)}
            />
            {level.boss && (
              <Reflection store={store} levelId={level.id} canyon={false} />
            )}
          </>
        }
        retry={() => enter(index)}
        map={() => show('map')}
        next={() =>
          index + 1 < sensorGrove.length
            ? enter(index + 1)
            : show(bonus ? 'bonus' : 'ending')
        }
      />
    );
  return (
    <>
      {notice}
      <RoomContext.Provider
        value={{
          room: level.room,
          lit: !!progress[level.id],
          repairStart: null,
        }}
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

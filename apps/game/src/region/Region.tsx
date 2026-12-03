import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Bay } from './Bay';
import { RewardSummary } from './RewardSummary';
import {
  awakeningLab as levels,
  en,
  appearance,
  rewards,
  type Rewards,
} from '@codeforge/content';
import { createWorld } from '@codeforge/engine';
import { LevelPlayer } from '../play/LevelPlayer';
import { BoltPortrait } from '../world/BoltPortrait';
import { WorldView } from '../world/WorldView';
import { activateWaitingUpdate } from '../offline-update';
import type { IndexedDbProgressStore, Submission } from '../save/saves';
import './region.css';

function Stars({ count }: { count: number }) {
  return (
    <span className="stars" role="img" aria-label={count + ' of 3 stars'}>
      <span aria-hidden="true">
        {'★'.repeat(count)}
        {'☆'.repeat(3 - count)}
      </span>
    </span>
  );
}
type Screen =
  'map' | 'briefing' | 'player' | 'results' | 'restored' | 'ceremony' | 'bay';
export default function Region({
  store,
  onBack,
  onWorkshop,
  onSwitch,
}: {
  store: IndexedDbProgressStore;
  onSwitch: () => void;
  onBack: () => void;
  onWorkshop?: () => void;
}) {
  const [screen, show] = useState<Screen>('map'),
    [index, choose] = useState(0);
  const [award, setAward] = useState({
    efficient: false,
    independent: false,
    stars: 1,
    paid: rewards(0, 0, false),
  });
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const look = useMemo(
    () => appearance(store.data.companion),
    [store.data.companion],
  );
  const submit = useCallback((run: Submission) => store.submit(run), [store]);
  const level = levels[index]!,
    title = en[level.titleKey]!,
    goal = en[level.missionKey]!;
  const config = useMemo(
    () => ({
      name: title,
      goal,
      definition: level.world,
      initial: createWorld(level.world),
      source: level.starterSource ?? '',
    }),
    [level, title, goal],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
    document.title =
      (screen === 'map'
        ? 'Awakening Lab'
        : screen === 'restored'
          ? 'Power restored!'
          : title) + ' · CodeForge';
  }, [screen, title]);
  useEffect(
    () => (screen === 'map' ? activateWaitingUpdate() : undefined),
    [screen],
  );
  function brief(i: number) {
    if (i < 0 || i >= levels.length || (i > 0 && !progress[levels[i - 1]!.id]))
      return;
    choose(i);
    show('briefing');
  }
  const solved = useCallback(
    (size: number, usedHints: boolean, paid: Rewards) => {
      const efficient = size <= level.starTarget,
        independent = !usedHints,
        stars = 1 + Number(efficient) + Number(independent);
      setAward({ efficient, independent, stars, paid });
      show('results');
    },
    [level],
  );
  if (screen === 'bay') return <Bay store={store} onBack={() => show('map')} />;
  if (screen === 'player')
    return (
      <LevelPlayer
        level={config}
        options={{
          maxBlocks: level.blockLimit,
          unlockedCommands: level.commands,
        }}
        unlocks={{ unlockedCommands: level.commands, features: level.features }}
        mission={level}
        look={look}
        onAttempt={submit}
        onSolved={solved}
        onBack={() => show('map')}
      />
    );
  const newCommands = level.commands.filter(
    (c) => !levels.slice(0, index).some((l) => l.commands.includes(c)),
  );
  const solvedCount = levels.filter((l) => progress[l.id]).length;
  if (screen === 'map')
    return (
      <main className="region map-page">
        <header className="map-head">
          <div>
            <p className="station">
              <i
                className="profile-dot"
                style={{ background: store.data.profile.colour }}
              />{' '}
              {store.data.profile.nickname} · Region 1
            </p>
            <h1 tabIndex={-1} ref={heading}>
              Awakening Lab
            </h1>
            <p>
              {solvedCount} of {levels.length} missions solved
            </p>
            <progress
              value={solvedCount}
              max={levels.length}
              aria-label="Region progress"
            />
          </div>
          <div className="region-actions">
            <button onClick={onBack}>Back</button>
            {onWorkshop && (
              <button onClick={onWorkshop}>Workshop (preview)</button>
            )}
            <button onClick={() => show('bay')}>Bolt’s bay</button>
            <button onClick={onSwitch}>Switch player</button>
          </div>
        </header>
        <ol className="lab-path">
          {levels.map((l, i) => {
            const unlocked = !i || !!progress[levels[i - 1]!.id],
              count = progress[l.id] ?? 0;
            const label = en[l.titleKey]!,
              body = (
                <>
                  <span className="tile-number">
                    {l.boss ? 'BOSS' : String(l.order).padStart(2, '0')}
                  </span>
                  <span className="tile-info">
                    <strong>{label}</strong>
                    <Stars count={count} />
                  </span>
                  <span className="tile-state">
                    {unlocked ? (count ? 'Replay' : 'Play') : 'Locked'}
                  </span>
                </>
              );
            return (
              <li
                key={l.id}
                data-level={l.id}
                className={l.boss ? 'boss-tile' : ''}
              >
                {unlocked ? (
                  <button className="tile" onClick={() => brief(i)}>
                    {body}
                  </button>
                ) : (
                  <div className="tile locked">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
        {progress['lab-boss'] && (
          <p className="next-region">Region 2 · Coming soon</p>
        )}
      </main>
    );
  return (
    <main className="region station-page">
      <article
        className={
          'station-card ' + (screen === 'restored' ? 'celebration' : '')
        }
      >
        <p className="station">
          {level.boss
            ? 'Boss mission'
            : 'Mission ' + String(level.order).padStart(2, '0')}{' '}
          · Awakening Lab
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {screen === 'restored'
            ? 'Power restored!'
            : screen === 'ceremony'
              ? 'Gyro Spinner installed!'
              : screen === 'results'
                ? 'Mission complete!'
                : title}
        </h1>
        {screen === 'briefing' && (
          <>
            <p className="mission-copy">{goal}</p>
            <div className="preview">
              <WorldView
                look={look}
                initial={config.initial}
                timeline={null}
                index={0}
                progress={1}
                playing={false}
                finished={false}
                announcement=""
              />
            </div>
            {newCommands.map((c) => (
              <p className="new-command" key={c}>
                New: {c.replaceAll('_', ' ')}
              </p>
            ))}
            {level.starterSource && (
              <p className="bug-note">
                This program has a bug. Can you fix it?
              </p>
            )}
            <div className="region-actions">
              <button className="go" onClick={() => show('player')}>
                Start
              </button>
              <button onClick={() => show('map')}>Map</button>
            </div>
          </>
        )}
        {screen === 'results' && (
          <>
            <p className="mission-copy">{title}</p>
            <Stars count={award.stars} />
            <ul className="reasons">
              {[
                [true, 'Solved'],
                [
                  award.efficient,
                  'In ' +
                    level.starTarget +
                    ' ' +
                    (level.starTarget === 1 ? 'block' : 'blocks') +
                    ' or fewer',
                ],
                [award.independent, 'No hints'],
              ].map(([earned, label]) => (
                <li key={String(label)}>
                  <span aria-hidden="true">{earned ? '★' : '☆'}</span>
                  <span className="sr-only">
                    {earned ? 'Earned' : 'Not earned'} —{' '}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
            <RewardSummary paid={award.paid} />
            <div className="region-actions">
              <button
                className="go"
                onClick={() =>
                  level.boss ? show('restored') : brief(index + 1)
                }
              >
                {level.boss ? 'Power up the lab' : 'Next level'}
              </button>
              <button onClick={() => show('player')}>
                Try again for more stars
              </button>
              <button onClick={() => show('map')}>Map</button>
            </div>
          </>
        )}
        {screen === 'restored' && (
          <>
            <BoltPortrait celebrate look={look} />
            <p className="mission-copy">
              The generator is humming. Every light in the lab is on!
            </p>
            <button
              className="go"
              onClick={() => show(award.paid.bossCrystals ? 'ceremony' : 'map')}
            >
              {award.paid.bossCrystals ? 'See your module' : 'Map'}
            </button>
          </>
        )}
        {screen === 'ceremony' && (
          <>
            <BoltPortrait celebrate look={look} />
            <p className="mission-copy">New block: repeat</p>
            <button className="go" onClick={() => show('map')}>
              Map
            </button>
          </>
        )}
      </article>
    </main>
  );
}

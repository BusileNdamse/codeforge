import { RoomContext, repairDuration } from '../world/RoomContext';
import { sound } from '../audio/audio';
import { SoundChip } from '../audio/SoundChip';
import { openingVersion } from '../save/settings';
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
import { lazy, Suspense } from 'react';
import { InstantPlayer } from '../story/InstantPlayer';
import { Win } from '../story/Win';
import { Settings } from '../story/Settings';
import { configureAudio } from '../audio/audio';
import { actionError } from '../lib/actionError';
import '../story/story.css';
const Opening = lazy(() => import('../story/Opening'));
import {
  awakeningLab as levels,
  en,
  lessons,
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
  | 'map'
  | 'briefing'
  | 'player'
  | 'opening'
  | 'settings'
  | 'restored'
  | 'ceremony'
  | 'bay';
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
  const [screen, show] = useState<Screen>(
      store.settings.openingVersion >= openingVersion ? 'map' : 'opening',
    ),
    [index, choose] = useState(0);
  const [award, setAward] = useState({
    efficient: false,
    independent: false,
    stars: 1,
    paid: rewards(0, 0, false),
  });
  const [winning, won] = useState(false),
    [attempt, again] = useState(0),
    [error, notify] = useState('');
  const [lit, setLit] = useState(false),
    [repairStart, beginRepair] = useState<number | null>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const finishRepair = useCallback(() => {
    beginRepair(null);
    setLit(true);
    won(true);
  }, []);
  useEffect(() => {
    if (repairStart === null) return;
    skip.current?.focus();
    const timer = setTimeout(
      finishRepair,
      repairDuration(matchMedia('(prefers-reduced-motion: reduce)').matches),
    );
    return () => clearTimeout(timer);
  }, [repairStart, finishRepair]);
  const settings = useSyncExternalStore(store.subscribe, store.getSettings);

  useEffect(() => configureAudio(settings), [settings]);
  function change(patch: Partial<typeof settings>) {
    void store.configure(patch).catch((e) => notify(actionError(e)));
  }
  useEffect(() => {
    if (screen === 'opening' && settings.openingVersion < openingVersion)
      void store
        .configure({ openingVersion })
        .catch((e) => notify(actionError(e)));
  }, [store, screen, settings.openingVersion]);
  function enterFirst() {
    void store
      .configure({ openingVersion })
      .then(() => {
        setLit(!!store.get()[levels[0]!.id]);
        beginRepair(null);
        choose(0);
        won(false);
        again((n) => n + 1);
        show('player');
      })
      .catch((e) => notify(actionError(e)));
  }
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
    setLit(!!progress[levels[i]!.id]);
    beginRepair(null);
    choose(i);
    won(false);
    show(i < 5 ? 'player' : 'briefing');
  }
  const solved = useCallback(
    (size: number, usedHints: boolean, paid: Rewards) => {
      const efficient = size <= level.starTarget,
        independent = !usedHints,
        stars = 1 + Number(efficient) + Number(independent);
      setAward({ efficient, independent, stars, paid });
      if (lit) won(true);
      else {
        beginRepair(performance.now());
        sound(level.room.machine === 'lift' ? 'elevator' : level.room.machine);
      }
    },
    [level, lit],
  );
  const notice = error && (
    <p role="alert" className="save-notice">
      {error}
    </p>
  );
  if (screen === 'opening')
    return (
      <>
        {notice}
        <Suspense fallback={<main>Opening the lab…</main>}>
          <Opening done={enterFirst} look={look} />
        </Suspense>
      </>
    );
  if (screen === 'settings')
    return (
      <>
        {notice}
        <Settings
          value={settings}
          change={change}
          replay={() => show('opening')}
          back={() => show('map')}
        />
      </>
    );
  if (screen === 'bay') return <Bay store={store} onBack={() => show('map')} />;
  if (screen === 'player') {
    const shared = {
      look,
      muted: settings.muted,
      onMute: () => change({ muted: !settings.muted }),
      onBack: () => show('map'),
    };
    return (
      <>
        {notice}
        <RoomContext.Provider value={{ room: level.room, lit, repairStart }}>
          <div
            className="mission-shell"
            inert={winning || repairStart !== null}
            aria-hidden={winning || undefined}
          >
            {level.ui.mode === 'instant' ? (
              <InstantPlayer
                key={level.id + attempt}
                {...shared}
                level={level}
                submit={submit}
                solved={solved}
              />
            ) : (
              <LevelPlayer
                key={level.id + attempt}
                {...shared}
                level={config}
                options={{
                  maxBlocks: level.blockLimit,
                  unlockedCommands: level.commands,
                }}
                unlocks={{
                  unlockedCommands: level.commands,
                  features: level.features,
                }}
                mission={level}
                onAttempt={submit}
                onSolved={solved}
              />
            )}
          </div>
        </RoomContext.Provider>
        {repairStart !== null && (
          <button ref={skip} className="repair-skip" onClick={finishRepair}>
            <span>{lessons[index]!.system} powering up · Skip</span>
          </button>
        )}
        {winning && (
          <Win
            level={level}
            award={award}
            next={() => {
              won(false);
              if (level.boss) show('restored');
              else brief(index + 1);
            }}
            retry={() => {
              won(false);
              again((n) => n + 1);
            }}
            map={() => {
              won(false);
              show('map');
            }}
          />
        )}
      </>
    );
  }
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
            <SoundChip />
            <button onClick={onBack}>Back</button>
            {onWorkshop && (
              <button onClick={onWorkshop}>Workshop (preview)</button>
            )}
            <button onClick={() => show('bay')}>Bolt’s bay</button>
            <button onClick={onSwitch}>Switch player</button>
            <button onClick={() => show('opening')}>Story</button>
            <button onClick={() => show('settings')}>Settings</button>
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
                    {count > 0 && (
                      <small className="restored-system">
                        {lessons[i]?.system} online
                      </small>
                    )}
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
              : title}
        </h1>
        {screen === 'briefing' && (
          <>
            <p className="mission-copy">{goal}</p>
            <div className="preview">
              <RoomContext.Provider
                value={{ room: level.room, lit, repairStart: null }}
              >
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
              </RoomContext.Provider>
            </div>
            {newCommands.map((c) => (
              <p className="new-command" key={c}>
                New: {c.replace(/_/g, ' ')}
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

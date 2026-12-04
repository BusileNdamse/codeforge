import { BoltPortrait } from '../world/BoltPortrait';
import { RoomContext, repairDuration } from '../world/RoomContext';
import { sound, soundtrack, duckMusic } from '../audio/audio';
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
  discoveries,
  hasDiscovery,
  type DiscoveryKey,
  rewards,
  type Rewards,
} from '@codeforge/content';
import { createWorld } from '@codeforge/engine';
import { LevelPlayer } from '../play/LevelPlayer';

import { WorldView } from '../world/WorldView';
import { activateWaitingUpdate } from '../offline-update';
import type { IndexedDbProgressStore, Submission } from '../save/saves';
import './region.css';
import '../adventure/adventure.css';

const Building = lazy(() => import('../adventure/Building'));
const Brain = lazy(() => import('../adventure/Brain'));
const Discovery = lazy(() => import('../adventure/Discovery'));
const Reveal = lazy(() => import('../adventure/PythonPlan'));
const Ending = lazy(() => import('../adventure/Ending'));
type Screen =
  | 'map'
  | 'briefing'
  | 'player'
  | 'opening'
  | 'settings'
  | 'restored'
  | 'ceremony'
  | 'brain'
  | 'gallery'
  | 'card'
  | 'reveal'
  | 'ending'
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
  const [returning, markReturn] = useState<number | null>(null);
  const [brainBack, brainFrom] = useState<'map' | 'bay'>('map');
  const [viewCard, setCard] = useState<DiscoveryKey>('lab-03');
  const [fromGallery, setGallery] = useState(false),
    [python, showPython] = useState(false),
    [solution, setSolution] = useState('');
  const [first, setFirst] = useState(false);
  const level = levels[index]!;
  function showBrain(from: 'map' | 'bay') {
    brainFrom(from);
    show('brain');
  }
  const reward = useCallback(() => {
    show('player');
    won(true);
  }, []);
  const skip = useRef<HTMLButtonElement>(null);
  const finishRepair = useCallback(() => {
    beginRepair(null);
    setLit(true);
    if (first && hasDiscovery(level.id)) {
      setCard(level.id);
      setGallery(false);
      show('card');
    } else won(true);
  }, [first, level]);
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
  const title = en[level.titleKey]!,
    goal = en[level.missionKey]!;
  const theme =
    screen === 'opening'
      ? 'opening'
      : screen === 'ending' ||
          (level.boss && ['player', 'briefing', 'card'].includes(screen))
        ? 'boss'
        : ['player', 'briefing', 'card', 'reveal'].includes(screen)
          ? 'level'
          : 'map';
  useEffect(() => {
    soundtrack(theme);
    return () => soundtrack(null);
  }, [theme]);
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
        : screen === 'ending'
          ? 'Power restored!'
          : title) + ' · CodeForge';
  }, [screen, title]);
  useEffect(
    () => (screen === 'map' ? activateWaitingUpdate() : undefined),
    [screen],
  );
  useEffect(() => {
    if (screen !== 'map' || returning === null) return;
    const id = setTimeout(() => markReturn(null), 1800);
    return () => clearTimeout(id);
  }, [screen, returning]);
  function brief(i: number) {
    if (i < 0 || i >= levels.length || (i > 0 && !progress[levels[i - 1]!.id]))
      return;
    markReturn(null);
    setLit(!!progress[levels[i]!.id]);
    beginRepair(null);
    choose(i);
    won(false);
    show(i < 5 ? 'player' : 'briefing');
  }
  const solved = useCallback(
    (size: number, usedHints: boolean, paid: Rewards, source = '') => {
      setFirst(paid.clearCredits > 0);
      setSolution(source);
      showPython(false);
      if (paid.clearCredits) markReturn(index);
      const efficient = size <= level.starTarget,
        independent = !usedHints,
        stars = 1 + Number(efficient) + Number(independent);
      setAward({ efficient, independent, stars, paid });
      if (lit) won(true);
      else {
        beginRepair(performance.now());
        duckMusic(2.4);
        sound(level.room.machine === 'lift' ? 'elevator' : level.room.machine);
      }
    },
    [level, lit, index],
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
  const solvedCount = levels.filter((l) => progress[l.id]).length;
  if (screen === 'brain')
    return (
      <Brain
        power={solvedCount}
        learned={!!progress['lab-boss']}
        look={look}
        back={() => show(brainBack)}
      />
    );
  if (screen === 'gallery')
    return (
      <main className="adventure-page">
        <article>
          <button onClick={() => show('bay')}>Back to bay</button>
          <h1>Real robots</h1>
          {levels
            .filter((l) => hasDiscovery(l.id) && progress[l.id])
            .map(
              (l) =>
                hasDiscovery(l.id) && (
                  <button
                    key={l.id}
                    onClick={() => {
                      if (hasDiscovery(l.id)) {
                        setCard(l.id);
                        setGallery(true);
                        show('card');
                      }
                    }}
                  >
                    {discoveries[l.id][1]}
                  </button>
                ),
            )}
          {!levels.some((l) => hasDiscovery(l.id) && progress[l.id]) && (
            <p>Restore the signal tower to find your first card.</p>
          )}
        </article>
      </main>
    );
  let interlude: React.ReactNode = null;
  if (screen === 'card')
    interlude = (
      <Discovery
        id={viewCard}
        count={
          store.data.levels.find((l) => l.levelId === viewCard)?.firstSize ??
          store.data.levels.find((l) => l.levelId === viewCard)?.bestSize ??
          null
        }
        {...(fromGallery
          ? { back: () => show('gallery') }
          : {
              next: () =>
                viewCard === 'lab-03'
                  ? show('reveal')
                  : viewCard === 'lab-boss'
                    ? show('ending')
                    : reward(),
            })}
      />
    );
  if (screen === 'card' && fromGallery) return interlude;
  if (screen === 'reveal')
    interlude = (
      <Reveal
        source={solution}
        done={reward}
        show={python}
        onShow={() => {
          showPython(true);
          change({ codeVisible: true });
        }}
      />
    );
  if (screen === 'ending')
    interlude = <Ending done={reward} look={look} progress={progress} />;
  if (screen === 'restored' || screen === 'ceremony')
    return (
      <main className="region station-page">
        <article className="station-card">
          <BoltPortrait celebrate look={look} />
          <h1>
            {screen === 'restored'
              ? 'Power restored!'
              : 'Gyro Spinner installed!'}
          </h1>
          <p>
            {screen === 'restored'
              ? 'Every light in the lab is on!'
              : 'New block: repeat'}
          </p>
          {screen === 'restored' && award.paid.bossCrystals ? (
            <button onClick={() => show('ceremony')}>See your module</button>
          ) : (
            <button onClick={() => show('map')}>Map</button>
          )}
        </article>
      </main>
    );
  if (screen === 'bay')
    return (
      <Bay
        store={store}
        onBack={() => show('map')}
        brain={() => showBrain('bay')}
        gallery={() => show('gallery')}
      />
    );
  if (screen === 'player' || interlude) {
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
            hidden={!!interlude}
            inert={!!interlude || winning || repairStart !== null}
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
                codeAvailable={!!progress['lab-03']}
                codeVisible={settings.codeVisible}
                toggleCode={() =>
                  change({ codeVisible: !settings.codeVisible })
                }
                onAttempt={submit}
                onSolved={solved}
              />
            )}
          </div>
        </RoomContext.Provider>
        {interlude}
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
            <p>Lab power: {solvedCount} / 13</p>
            <p className="sr-only">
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
            <button onClick={() => showBrain('map')}>Bolt’s brain</button>
            <button onClick={onSwitch}>Switch player</button>
            <button onClick={() => show('opening')}>Story</button>
            <button onClick={() => show('settings')}>Settings</button>
          </div>
        </header>
        <Building
          progress={progress}
          enter={brief}
          returning={returning}
          look={look}
        />
        {progress['lab-boss'] && (
          <p className="next-region">Region 2 · Coming soon</p>
        )}
      </main>
    );
  return (
    <main className="region station-page">
      <article className="station-card">
        <p className="station">
          {level.boss
            ? 'Boss mission'
            : 'Mission ' + String(level.order).padStart(2, '0')}{' '}
          · Awakening Lab
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {title}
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
      </article>
    </main>
  );
}

import actionCopy from '../i18n/english/Screens.json';
import { Picture } from '../menu/Picture';
import {
  MapKit,
  sumStars,
  type Navigation,
  type Destination,
} from '../menu/MapKit';
import { TakeHomeButtons } from '../adventure/TakeHomeButtons';
import menuCopy from '../i18n/english/Menu.json';
import { MissionCard } from '../play/MissionCard';
import englishCopy from '../i18n/english/Region.json';
import { display, message } from '../i18n/messages';
import { dueConcepts, pickPuzzle, type Concept } from '@codeforge/learning';

import { newEpisode, episodeOwner } from '../save/episode';
import type { LevelDefinition } from '@codeforge/content';
import { trackSession } from '../save/sessions';
import { BlockIcon } from '../blocks/BlockIcon';
import { BoltPortrait } from '../world/BoltPortrait';
import { RoomContext, repairDuration } from '../world/RoomContext';
import { sound, soundtrack, duckMusic } from '../audio/audio';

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
import winText from '../i18n/english/Win.json';
import { Win, type Award } from '../story/Win';
import { Settings } from '../story/Settings';

import { actionError } from '../lib/actionError';
import '../story/story.css';
import { passedForAccess } from './progress';
const Opening = lazy(() => import('../story/Opening'));
import {
  awakeningLab,
  levelText,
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

import { watchForUpdate } from '../offline-update';
import {
  welcomeAfter,
  type IndexedDbProgressStore,
  type Submission,
} from '../save/saves';
import './region.css';
import '../adventure/payoff.css';
import { Gremlin, GlitchScene } from '../adventure/Glitch';
import '../adventure/adventure.css';

const Grown = lazy(() => import('../playtest/Grown'));
const Device = lazy(() => import('../playtest/Device'));
const Quiz = lazy(() => import('../playtest/Quiz'));
const Feedback = lazy(() => import('../playtest/Feedback'));
const Building = lazy(() => import('../adventure/Building'));
const Brain = lazy(() => import('../adventure/Brain'));
const Discovery = lazy(() => import('../adventure/Discovery'));
const Reveal = lazy(() => import('../adventure/PythonPlan'));
const Ending = lazy(() => import('../adventure/Ending'));
const SnackLesson = lazy(() => import('../adventure/SnackLesson')),
  Skills = lazy(() => import('../adventure/Skills'));
const Practice = lazy(() => import('../learning/Practice'));
const Cards = lazy(() => import('../learning/Cards'));
const Reflection = lazy(() => import('../learning/Reflection'));
const Factory = lazy(() => import('../factory/Factory'));
const Grove = lazy(() => import('../grove/Grove'));
const Sky = lazy(() => import('../canyon/Sky'));
const Trail = lazy(() =>
  import('../menu/Trail').then((m) => ({ default: m.Trail })),
);
const Cinema = lazy(() => import('../canyon/Cinema'));
type Screen =
  | 'grove'
  | 'factory'
  | 'sky'
  | 'journey'
  | 'train'
  | 'skills'
  | 'lesson'
  | 'glitch'
  | 'phone-card'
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
  grownEntry = false,
  resumeMap = false,
  store,
  onBack,
  onWorkshop,
  onSwitch,
}: {
  store: IndexedDbProgressStore;
  grownEntry?: boolean;
  resumeMap?: boolean;
  onSwitch: () => void;
  onBack: () => void;
  onWorkshop?: () => void;
}) {
  const [screen, show] = useState<Screen>(
      store.settings.openingVersion >= openingVersion
        ? resumeMap
          ? 'map'
          : 'sky'
        : 'opening',
    ),
    [index, choose] = useState(0);
  const [canyonPack, setPack] = useState<typeof import('../canyon/machines')>();
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const grant = store.data.profile.playtestRegion;
  const canyonUnlocked = passedForAccess(progress, grant, 'lab-boss');
  const groveUnlocked =
    canyonUnlocked && passedForAccess(progress, grant, 'can-boss');
  const levels = (canyonUnlocked && canyonPack?.loopCanyon) || awakeningLab;
  const canyon = levels[0]!.region === 'loop-canyon';
  const mapName = canyon ? englishCopy.loopCanyon : englishCopy.awakeningLab;
  const startPlayer = useCallback(() => show('player'), []);
  const arrive = useCallback(() => show('map'), []);
  const [panel, setPanel] = useState<
    'grown' | 'device' | 'feedback' | 'quiz' | undefined
  >(grownEntry ? 'grown' : undefined);
  const [adult, unlock] = useState(false);
  const [firstInvite, invite] = useState(false),
    [dismissedQuiz, dismissQuiz] = useState(''),
    [dismissedFace, dismissFace] = useState('');
  const [applyUpdate, setUpdate] = useState<() => void>();
  type Place = 'map' | 'sky' | 'grove' | 'factory';
  const [origin, setOrigin] = useState<Place>('map'),
    [skyOrigin, setSkyOrigin] = useState<'map' | 'grove' | 'factory'>(
      store.settings.inGrove ? 'grove' : 'map',
    ),
    [notesBack, setNotesBack] = useState<Place | 'brain'>('brain'),
    [groveStart, setGroveStart] = useState<number>(),
    [factoryStart, setFactoryStart] = useState<number>();
  const [award, setAward] = useState<Award>({
    efficient: false,
    independent: false,
    stars: 1,
    paid: rewards(0, 0, false),
  });
  const [winning, won] = useState(false),
    [attempt, again] = useState(0),
    [error, notify] = useState('');
  useEffect(() => {
    if (
      !store.settings.inCanyon ||
      !passedForAccess(
        store.get(),
        store.data.profile.playtestRegion,
        'lab-boss',
      )
    )
      return;
    let active = true;
    void import('../canyon/machines')
      .then((pack) => {
        if (active && store.settings.inCanyon) setPack(pack);
      })
      .catch((e) => notify(actionError(e)));
    return () => {
      active = false;
    };
  }, [store]);
  const [lit, setLit] = useState(false),
    [repairStart, beginRepair] = useState<number | null>(null);
  const [returning, markReturn] = useState<number | null>(null);
  const [brainBack, brainFrom] = useState<'map' | 'bay'>('map');
  const [viewCard, setCard] = useState<DiscoveryKey>('lab-03');
  const [fromGallery, setGallery] = useState(false),
    [python, showPython] = useState(false),
    [solution, setSolution] = useState('');
  const [first, setFirst] = useState(false),
    [caught, setCaught] = useState(false);
  useEffect(() => {
    if (!caught) return;
    const id = setTimeout(
      () => {
        setCaught(false);
        won(true);
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 450 : 1200,
    );
    return () => clearTimeout(id);
  }, [caught]);
  const measuringPlay = panel !== 'grown' && panel !== 'device';
  useEffect(() => {
    if (measuringPlay)
      return trackSession(store.saves, store.data.profile.id, (e) =>
        notify(actionError(e)),
      );
  }, [store, measuringPlay]);
  const level = levels[index]!;
  function selectIsland(toCanyon: boolean) {
    setSkyOrigin('map');
    if (!toCanyon) {
      change({ inCanyon: false, inGrove: false });
      setPack(undefined);
      choose(0);
      show('map');
      return;
    }
    if (!canyonUnlocked) return;
    void import('../canyon/machines')
      .then(async (pack) => {
        const playtestOpening =
          grant === 'loop-canyon' && store.data.profile.playtestOpeningPending;
        const seen = store.settings.journeySeen && !playtestOpening;
        if (playtestOpening)
          await store.evidence({ seenPlaytestOpening: 'loop-canyon' });
        await store.configure({
          journeySeen: true,
          inCanyon: true,
          inGrove: false,
        });
        setPack(pack);
        choose(0);

        show(seen ? 'map' : 'journey');
      })
      .catch((e) => notify(actionError(e)));
  }
  function showBrain(from: 'map' | 'bay') {
    brainFrom(from);
    show('brain');
  }
  const reward = useCallback(() => {
    show('player');
    won(true);
  }, []);
  const nextComplete = useRef<HTMLButtonElement>(null);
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
    nextComplete.current?.focus({ preventScroll: true });
    const timer = setTimeout(
      finishRepair,
      repairDuration(matchMedia('(prefers-reduced-motion: reduce)').matches),
    );
    return () => clearTimeout(timer);
  }, [repairStart, finishRepair]);
  const settings = useSyncExternalStore(store.subscribe, store.getSettings);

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
    invite(!store.settings.quizOffered);
    void store
      .configure({ openingVersion, quizOffered: true })
      .then(() => {
        setLit(!!store.get()[levels[0]!.id]);
        beginRepair(null);
        choose(0);
        won(false);
        again((n) => n + 1);
        show('sky');
      })
      .catch((e) => notify(actionError(e)));
  }
  const look = useMemo(
    () =>
      appearance(
        store.data.companion,
        store.data.profile.colour,
        store.data.levels,
      ),
    [store.data.companion, store.data.profile.colour, store.data.levels],
  );
  const [returnVisit, newVisit] = useState(0);
  useEffect(() => {
    let hiddenAt: number | undefined = document.hidden ? Date.now() : undefined;
    function visibility() {
      if (document.hidden) {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt !== undefined && Date.now() - hiddenAt >= welcomeAfter) {
        store.welcomeBack = true;
        newVisit((v) => v + 1);
      }
      hiddenAt = undefined;
    }
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, [store]);
  useEffect(() => {
    if (screen === 'sky') store.welcomeBack = false;
  }, [screen, store, returnVisit]);
  const [episode, setEpisode] = useState(newEpisode);
  const [practice, setPractice] = useState<{
    id: string;
    level: LevelDefinition;
  }>();
  useEffect(() => {
    const leave = (event: PageTransitionEvent) => {
      if (!event.persisted && Object.keys(store.data.mastery.pending).length)
        void store
          .learn({ type: 'leaveTab', owner: episodeOwner() })
          .catch(actionError);
    };
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, [store]);
  const openingPractice = useRef(false);
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const next = new Date(today);
    next.setHours(24, 0, 0, 0);
    const refresh = () => setToday(new Date());
    const timer = setTimeout(refresh, Math.max(1, next.getTime() - Date.now()));
    window.addEventListener('focus', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [today]);
  const due = dueConcepts(store.data.reviews, () => today);
  const regionalDue = due.find(
    (c) =>
      c !== 'loop.while' &&
      c !== 'condition.branch' &&
      c.startsWith(englishCopy.loop) === canyon,
  );
  async function openPractice(variant?: string, concept?: Concept) {
    if (openingPractice.current) return;
    openingPractice.current = true;
    try {
      const { practicePuzzles } = await import('@codeforge/content/practice');
      const id = newEpisode();
      const puzzleId = concept
        ? pickPuzzle(
            store.data.reviews,
            concept,
            practicePuzzles
              .filter(
                (p) => p.kind === 'review' && p.concepts.includes(concept),
              )
              .map((p) => p.id),
          )
        : variant;
      const puzzle = practicePuzzles.find((p) => p.id === puzzleId);
      if (!puzzle) throw Error('Unknown practice mission');
      await store.learn(
        concept
          ? { type: 'review', concept, puzzle: puzzle.id, id }
          : { type: 'easier', levelId: puzzle.id },
      );
      setPractice({ id, level: puzzle });
    } catch (e) {
      notify(actionError(e));
    } finally {
      openingPractice.current = false;
    }
  }
  const practiceView = practice && (
    <Practice
      id={practice.id}
      mission={practice.level}
      store={store}
      painter={canyonPack?.canyonMachine}
      back={() => setPractice(undefined)}
    />
  );
  const submit = useCallback(
    (run: Submission) => store.submit({ ...run, episodeId: episode }),
    [store, episode],
  );
  async function leaveMission() {
    try {
      await store.learn({ type: 'leave', id: episode });
      show('map');
    } catch (e) {
      notify(actionError(e));
    }
  }
  const title = levelText(level, level.titleKey)!,
    goal = levelText(level, level.missionKey)!;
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
    document.title = message(englishCopy.valueCodeForge, {
      value:
        screen === 'map'
          ? mapName
          : screen === 'ending'
            ? englishCopy.powerRestored
            : title,
    });
  }, [screen, title, mapName]);
  useEffect(
    () =>
      screen === 'map'
        ? watchForUpdate((fn) => setUpdate(() => fn))
        : undefined,
    [screen],
  );
  useEffect(() => {
    if (screen !== 'map' || returning === null) return;
    const id = setTimeout(() => markReturn(null), 1800);
    return () => clearTimeout(id);
  }, [screen, returning]);
  const beforeReward =
    caught ||
    repairStart !== null ||
    (['card', 'ending', 'train', 'reveal'].includes(screen) && !fromGallery);
  useLayoutEffect(() => {
    if (beforeReward) nextComplete.current?.focus({ preventScroll: true });
  }, [beforeReward, screen]);
  function advanceMission() {
    beginRepair(null);
    setCaught(false);
    won(false);
    if (level.id === 'can-boss') show('map');
    else if (level.boss) show('restored');
    else brief(index + 1);
  }
  function brief(i: number, campaign = levels) {
    if (
      i < 0 ||
      i >= campaign.length ||
      (i > 0 && !passedForAccess(progress, grant, campaign[i - 1]!.id))
    )
      return;

    markReturn(null);
    setLit(!!progress[campaign[i]!.id]);
    beginRepair(null);
    setEpisode(newEpisode());
    choose(i);
    won(false);
    show('briefing');
  }
  const solved = useCallback(
    (
      size: number,
      usedHints: boolean,
      paid: Rewards,
      source: string,
      world: import('@codeforge/engine').WorldState,
    ) => {
      setFirst(paid.clearCredits > 0);
      setSolution(source);
      showPython(false);
      if (paid.clearCredits) markReturn(index);
      const efficient = size <= level.starTarget,
        independent = !usedHints,
        stars = 1 + Number(efficient) + Number(independent);
      setAward({ efficient, independent, stars, paid, world, source });
      if (lit && level.starterSource) {
        sound('caught');
        setCaught(true);
      } else if (lit) won(true);
      else {
        beginRepair(performance.now());
        duckMusic(2.4);
        if (level.starterSource) sound('caught');
        sound(level.room.machine === 'lift' ? 'elevator' : level.room.machine);
      }
    },
    [level, lit, index],
  );
  const notice = error && (
    <p role="alert" className="save-notice">
      {display(error)}
    </p>
  );
  const stage =
    level.id === 'can-boss'
      ? 'can-boss'
      : level.id === 'lab-boss'
        ? 'lab-boss'
        : 'opening';
  const quizInvite =
    (stage === 'opening'
      ? firstInvite && level.id === 'lab-01'
      : first && winning) && dismissedQuiz !== stage;
  const feedbackInvite =
    first && winning && level.boss && dismissedFace !== level.id;
  const invitation = (quizInvite || feedbackInvite) && (
    <aside className="test-invite">
      {quizInvite && (
        <>
          <p>{message(englishCopy.robotWantsToSeeWhatYouKnow)}</p>
          <button
            onClick={() => {
              dismissQuiz(stage);
              setPanel('quiz');
            }}
          >
            {message(englishCopy.quizForRobot)}
          </button>
          <button onClick={() => dismissQuiz(stage)}>
            {message(englishCopy.maybeLater)}
          </button>
        </>
      )}
      {feedbackInvite && (
        <button
          onClick={() => {
            dismissFace(level.id);
            setPanel('feedback');
          }}
        >
          {message(englishCopy.tellUsHowItsGoing)}
        </button>
      )}
    </aside>
  );
  if (panel === 'grown')
    return (
      <Grown
        destination={message(
          grownEntry
            ? menuCopy.homeCrumb
            : origin === 'sky'
              ? englishCopy.skyMap
              : englishCopy.map,
        )}
        store={store}
        unlocked={adult}
        unlock={() => unlock(true)}
        device={() => setPanel('device')}
        back={() => {
          unlock(false);
          if (grownEntry) {
            onBack();
            return;
          }
          if (!canyonUnlocked && canyonPack) selectIsland(false);
          else if (screen === 'settings')
            show(origin === 'grove' && !groveUnlocked ? 'map' : origin);
          setPanel(undefined);
        }}
      />
    );
  if (panel === 'device')
    return <Device saves={store.saves} back={() => setPanel('grown')} />;
  if (panel === 'feedback')
    return (
      <Feedback
        destination={message(
          screen === 'settings'
            ? englishCopy.settings
            : winText.missionComplete,
        )}
        store={store}
        levelId={level.id}
        done={() => setPanel(undefined)}
      />
    );
  if (panel === 'quiz')
    return (
      <Quiz store={store} stage={stage} done={() => setPanel(undefined)} />
    );
  if (screen === 'opening')
    return (
      <>
        {notice}
        <Suspense fallback={<main>{message(englishCopy.openingTheLab)}</main>}>
          <Opening done={enterFirst} look={look} />
        </Suspense>
      </>
    );
  const nextIndex = Math.max(
    0,
    levels.findIndex((l) => !progress[l.id]),
  );
  const openSky = (from: 'map' | 'grove' | 'factory') => {
    setSkyOrigin(from);
    setGroveStart(undefined);
    show('sky');
  };
  const visit = (dest: Destination) => {
    const place =
      screen === 'sky' || screen === 'grove' || screen === 'factory'
        ? screen
        : 'map';
    setOrigin(place);
    setGroveStart(undefined);
    if (dest === 'skills') setNotesBack(place);
    if (dest === 'brain') brainFrom('map');
    show(dest);
  };
  const destination = message(
    origin === 'sky' ? englishCopy.skyMap : englishCopy.map,
  );
  const nav: Navigation = {
    nickname: store.data.profile.nickname,
    look,
    wallet: store.data.wallet,
    stars: sumStars(progress),
    switchPlayer: onSwitch,
    visit,
  };
  if (screen === 'settings')
    return (
      <>
        {notice}
        <Settings
          destination={destination}
          canyonUnlocked={canyonUnlocked}
          groveUnlocked={groveUnlocked}
          factoryUnlocked={passedForAccess(progress, grant, 'grove-boss')}
          value={settings}
          change={change}
          replay={() => show('opening')}
          back={() => show(origin)}
        >
          <div className="settings-links">
            <button
              onClick={() => {
                unlock(false);
                setPanel('grown');
              }}
              data-destination="grown"
            >
              <Picture icon="lock" label={message(actionCopy.grown)} />
            </button>
            <button onClick={() => setPanel('feedback')}>
              <Picture icon="wave" label={message(actionCopy.feedback)} />
            </button>
            <details>
              <summary>
                <Picture icon="down" label={message(menuCopy.takeHome)} />
              </summary>
              {store.data.profile.skills?.bossSource ||
              store.data.profile.skills?.canyonSource ||
              groveUnlocked ? (
                <TakeHomeButtons data={store.data} withGrove={groveUnlocked} />
              ) : (
                <p>{message(actionCopy.takeHomeLocked)}</p>
              )}
            </details>
            {onWorkshop && (
              <button onClick={onWorkshop}>
                <Picture
                  icon="wrench"
                  label={message(englishCopy.workshopPreview)}
                />
              </button>
            )}
            <button onClick={onBack}>
              <Picture icon="bolt" label={message(menuCopy.home)} />
            </button>
          </div>
        </Settings>
      </>
    );
  const solvedCount = levels.filter((l) => progress[l.id]).length;
  if (screen === 'factory' && passedForAccess(progress, grant, 'grove-boss'))
    return (
      <Factory
        store={store}
        nav={nav}
        startIndex={factoryStart}
        back={() => {
          setFactoryStart(undefined);
          openSky('factory');
        }}
      />
    );
  if (screen === 'grove' && groveUnlocked)
    return (
      <Grove
        store={store}
        nav={nav}
        startIndex={groveStart}
        back={() => openSky('grove')}
      />
    );
  if (screen === 'sky') {
    const inFactory =
      skyOrigin === 'factory' && passedForAccess(progress, grant, 'grove-boss');
    const inGrove = skyOrigin === 'grove' && groveUnlocked;
    const inCanyon =
      !inFactory && !inGrove && canyonUnlocked && settings.inCanyon;
    const islandPrefix = inFactory ? 'factory' : inGrove ? 'grove' : 'can';
    const islandIndex = Math.max(
      0,
      Array.from(
        { length: 13 },
        (_, i) =>
          islandPrefix +
          '-' +
          (i === 12 ? 'boss' : String(i + 1).padStart(2, '0')),
      ).findIndex((id) => !progress[id]),
    );
    return (
      <MapKit
        title={message(englishCopy.skyMap)}
        key={returnVisit}
        place="sky"
        welcome={store.welcomeBack}
        nav={nav}
        backName={message(menuCopy.homeCrumb)}
        back={onBack}
        number={
          (inFactory || inGrove || inCanyon ? islandIndex : nextIndex) + 1
        }
        play={() => {
          if (inFactory) {
            setFactoryStart(islandIndex);
            show('factory');
          } else if (inGrove) {
            setGroveStart(islandIndex);
            show('grove');
          } else if (inCanyon && !canyonPack) {
            void import('../canyon/machines')
              .then((pack) => {
                setPack(pack);
                brief(islandIndex, pack.loopCanyon);
              })
              .catch((e) => notify(actionError(e)));
          } else brief(nextIndex);
        }}
      >
        {notice}
        <Sky
          factoryOpen={passedForAccess(progress, grant, 'grove-boss')}
          enterFactory={() => {
            setFactoryStart(undefined);
            setSkyOrigin('factory');
            show('factory');
          }}
          current={inFactory ? 3 : inGrove ? 2 : inCanyon ? 1 : 0}
          due={[
            due.some((c) => !c.startsWith('loop.') && c !== 'condition.branch'),
            due.some((c) => c.startsWith('loop.') && c !== 'loop.while'),
            due.some((c) => c === 'condition.branch' || c === 'loop.while'),
            due.some((c) => c === 'function.define' || c === 'function.param'),
          ]}
          power={awakeningLab.filter((l) => progress[l.id]).length}
          unlocked={canyonUnlocked}
          enter={selectIsland}
          groveUnlocked={groveUnlocked}
          guide={!progress['lab-01'] && !canyonUnlocked}
          enterGrove={() => {
            change({ inGrove: true });
            setSkyOrigin('grove');
            setGroveStart(undefined);
            show('grove');
          }}
        />
      </MapKit>
    );
  }
  if (screen === 'journey') return <Cinema arrival done={arrive} look={look} />;
  if (screen === 'glitch')
    return (
      <GlitchScene
        kind={level.bugKind!}
        correct={level.referenceSolution}
        starter={level.starterSource!}
        done={startPlayer}
      />
    );
  if (screen === 'skills')
    return (
      <Skills
        data={store.data}
        destination={message(
          notesBack === 'brain'
            ? menuCopy.brain
            : notesBack === 'sky'
              ? englishCopy.skyMap
              : englishCopy.map,
        )}
        fromMap={notesBack !== 'brain'}
        done={() => show(notesBack)}
      />
    );
  if (screen === 'lesson')
    return (
      <SnackLesson
        look={look}
        save={(lesson) => store.evidence({ lesson })}
        done={() => show('brain')}
        skip={() => show('brain')}
      />
    );
  if (screen === 'phone-card')
    return <Discovery id="faces" count={null} back={() => show('gallery')} />;
  if (screen === 'brain')
    return (
      <Brain
        routines={store.data.mastery.learned.includes('function.define')}
        destination={brainBack === 'bay' ? message(menuCopy.bolt) : destination}
        power={awakeningLab.filter((l) => progress[l.id]).length}
        sensing={
          Object.keys(progress).filter(
            (id) => id.startsWith('grove-') && progress[id],
          ).length
        }
        repeating={
          progress['can-boss']
            ? 13
            : Object.keys(progress).filter(
                (id) => id.startsWith('can-') && progress[id],
              ).length
        }
        learned={!!progress['lab-boss']}
        teach={() => show('lesson')}
        skills={() => {
          setNotesBack('brain');
          show('skills');
        }}
        spark={!!store.data.profile.skills?.lesson}
        back={() => show(brainBack === 'map' ? origin : 'bay')}
      />
    );
  if (screen === 'gallery')
    return (
      <main className="adventure-page">
        <article>
          <button onClick={() => show('bay')}>
            {message(englishCopy.backToBay)}
          </button>
          <h1>{message(englishCopy.realRobots)}</h1>
          {store.data.profile.skills?.lesson && (
            <button onClick={() => show('phone-card')}>
              {message(englishCopy.faceRecognition)}
            </button>
          )}
          {Object.keys(discoveries)
            .filter(hasDiscovery)
            .filter((id) => progress[id])
            .map((id) => ({ id }))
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
                    {display(discoveries[l.id][1])}
                  </button>
                ),
            )}
          {!Object.keys(discoveries).some((id) => progress[id]) && (
            <p>
              {message(englishCopy.restoreTheSignalTowerToFindYourFirstCard)}
            </p>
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
                viewCard === 'lab-03' || viewCard === 'can-01'
                  ? show('reveal')
                  : viewCard === 'can-boss'
                    ? show('train')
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
        canyon={canyon}
        source={solution}
        done={reward}
        show={python}
        onShow={() => {
          void store
            .evidence({ python: solution })
            .catch((e) => notify(actionError(e)));
          showPython(true);
          change({ codeVisible: true });
        }}
      />
    );
  if (screen === 'train') interlude = <Cinema done={reward} look={look} />;
  if (screen === 'ending')
    interlude = (
      <Ending store={store} done={reward} look={look} progress={progress} />
    );
  if (screen === 'restored' || screen === 'ceremony')
    return (
      <main className="region station-page">
        <article className="station-card">
          <BoltPortrait celebrate look={look} />
          <h1>
            {screen === 'restored'
              ? message(englishCopy.powerRestored)
              : message(englishCopy.gyroSpinnerInstalled)}
          </h1>
          <p>
            {screen === 'restored'
              ? message(englishCopy.everyLightInTheLabIsOn)
              : message(englishCopy.newBlockRepeat)}
          </p>
          {screen === 'restored' && award.paid.bossCrystals ? (
            <button onClick={() => show('ceremony')}>
              {message(englishCopy.seeYourModule)}
            </button>
          ) : (
            <button onClick={() => show('map')}>
              {message(englishCopy.map)}
            </button>
          )}
        </article>
      </main>
    );
  if (screen === 'bay')
    return (
      <Bay
        destination={destination}
        store={store}
        onBack={() => show(origin)}
        brain={() => showBrain('bay')}
        gallery={() => show('gallery')}
      />
    );
  if (screen === 'player' || interlude) {
    const shared = {
      look,
      muted: settings.muted,
      onMute: () => change({ muted: !settings.muted }),
      onBack: () => void leaveMission(),
    };
    return (
      <>
        {notice}
        <RoomContext.Provider
          value={{
            painter: canyonPack?.canyonMachine,
            room: level.room,
            lit,
            repairStart,
          }}
        >
          <div
            className="mission-shell"
            hidden={!!interlude || !!practice || winning}
            inert={
              !!practice ||
              !!interlude ||
              winning ||
              caught ||
              repairStart !== null
            }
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
                suspended={!!practice}
                {...(level.easierVariant && {
                  smaller: () => void openPractice(level.easierVariant),
                })}

                mission={level}

                predictionEnabled={settings.predict}
                togglePrediction={() => {
                  change({ predict: !settings.predict });
                }}

                codeVisible={settings.codeVisible}
                toggleCode={() =>
                  change({ codeVisible: !settings.codeVisible })
                }
                coaching={store.data.profile.coaching?.[level.id]}
                onAttempt={submit}
                onSolved={solved}
              />
            )}
          </div>
        </RoomContext.Provider>
        {beforeReward && !winning && (
          <div className={interlude ? 'completion-sequence' : undefined}>
            <section
              className="completion-strip"
              aria-label={message(winText.missionComplete)}
            >
              <strong role="status">{message(winText.missionComplete)}</strong>
              <button ref={nextComplete} onClick={advanceMission}>
                {message(winText.next)}
              </button>
            </section>
            {interlude && <div className="completion-story">{interlude}</div>}
          </div>
        )}
        {practiceView}
        {!beforeReward && interlude}
        {(caught || repairStart !== null) && level.starterSource && (
          <div role="status" className="bug-caught">
            <Gremlin jar />
            <strong>{message(englishCopy.bugCaught)}</strong>
            <p>{message(englishCopy.noooYouFoundMe)}</p>
          </div>
        )}
        {repairStart !== null && (
          <button className="repair-skip" onClick={finishRepair}>
            <span>
              {message(englishCopy.valuePoweringUpSkip, {
                value: display((level.story ?? lessons[index]!).system),
              })}
            </span>
          </button>
        )}
        {winning && (
          <Win
            painter={canyonPack?.canyonMachine}
            look={look}
            invite={
              <Suspense fallback={null}>
                {award.paid.learned?.length ? (
                  <Cards
                    title={message(englishCopy.whatYouJustLearned)}
                    tags={award.paid.learned}
                  />
                ) : null}
                {first && [4, 8, 12, 13].includes(level.order) && (
                  <Reflection
                    store={store}
                    levelId={level.id}
                    canyon={canyon}
                  />
                )}
                {level.boss ? invitation : null}
              </Suspense>
            }
            level={level}
            award={award}
            next={advanceMission}
            retry={() => {
              won(false);
              setEpisode(newEpisode());
              again((n) => n + 1);
              show('briefing');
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
  if (screen === 'map' && practiceView) return practiceView;
  if (screen === 'map')
    return (
      <MapKit
        place={canyon ? 'canyon' : 'lab'}
        title={message(mapName)}
        nav={nav}
        backName={message(englishCopy.skyMap)}
        back={() => openSky('map')}
        number={nextIndex + 1}
        play={() => brief(nextIndex)}
        extras={
          <>
            {applyUpdate && (
              <button
                onClick={applyUpdate}
                aria-label={message(englishCopy.updateGame)}
              >
                <BlockIcon name="reset" />
                {message(actionCopy.update)}
              </button>
            )}
            {regionalDue && (
              <button
                aria-label={message(englishCopy.tryMaintenanceMission)}
                onClick={() => void openPractice(undefined, regionalDue)}
              >
                <BlockIcon name="wrench" />
                {message(actionCopy.maintenance)}
              </button>
            )}
          </>
        }
      >
        {notice}
        <span className="sr-only">
          {message(englishCopy.solvedCountOfLengthMissionsSolved, {
            solvedCount,
            length: levels.length,
          })}
        </span>
        {canyon ? (
          <Trail
            levels={levels}
            progress={progress}
            enter={brief}
            look={look}
            openAll={grant === 'sensor-grove'}
          />
        ) : (
          <Building
            openRooms={!!grant}
            progress={progress}
            enter={brief}
            returning={returning}
            look={look}
          />
        )}
      </MapKit>
    );
  return (
    <MissionCard
      level={level}
      look={look}
      back={() => show('map')}
      start={() => show(level.starterSource ? 'glitch' : 'player')}
    >
      {level.ui.mode === 'instant' && invitation}
    </MissionCard>
  );
}

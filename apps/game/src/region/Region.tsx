import { Speaker } from '../audio/Speaker';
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

import { WorldView } from '../world/WorldView';
import { watchForUpdate } from '../offline-update';
import type { IndexedDbProgressStore, Submission } from '../save/saves';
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
const Grove = lazy(() => import('../grove/Grove'));
const Sky = lazy(() => import('../canyon/Sky'));
const CanyonMap = lazy(() => import('../canyon/Railway'));
const Cinema = lazy(() => import('../canyon/Cinema'));
type Screen =
  | 'grove'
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
    'grown' | 'device' | 'feedback' | 'quiz'
  >();
  const [adult, unlock] = useState(false);
  const [firstInvite, invite] = useState(false),
    [dismissedQuiz, dismissQuiz] = useState(''),
    [dismissedFace, dismissFace] = useState('');
  const [applyUpdate, setUpdate] = useState<() => void>();
  const [menu, setMenu] = useState(false),
    [offer, setOffer] = useState(false);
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
        if (active) setPack(pack);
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
    if (!toCanyon) {
      change({ inCanyon: false });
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
        await store.configure({ journeySeen: true, inCanyon: true });
        setPack(pack);
        choose(0);
        setMenu(false);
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
        show('player');
      })
      .catch((e) => notify(actionError(e)));
  }
  const look = useMemo(
    () => appearance(store.data.companion),
    [store.data.companion],
  );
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
  function brief(i: number) {
    if (
      i < 0 ||
      i >= levels.length ||
      (i > 0 && !passedForAccess(progress, grant, levels[i - 1]!.id))
    )
      return;
    setMenu(false);
    const suggest = !canyon && i === 3 && !settings.predictionOfferSeen;
    setOffer(suggest);
    if (suggest) change({ predictionOfferSeen: true });
    markReturn(null);
    setLit(!!progress[levels[i]!.id]);
    beginRepair(null);
    setEpisode(newEpisode());
    choose(i);
    won(false);
    show(
      canyon
        ? levels[i]!.starterSource
          ? 'briefing'
          : 'player'
        : i < 5
          ? 'player'
          : 'briefing',
    );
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
        store={store}
        unlocked={adult}
        unlock={() => unlock(true)}
        device={() => setPanel('device')}
        back={() => {
          unlock(false);
          if (!canyonUnlocked && canyonPack) selectIsland(false);
          setPanel(undefined);
        }}
      />
    );
  if (panel === 'device')
    return <Device saves={store.saves} back={() => setPanel('grown')} />;
  if (panel === 'feedback')
    return (
      <Feedback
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
  if (screen === 'settings')
    return (
      <>
        {notice}
        <Settings
          canyonUnlocked={canyonUnlocked}
          groveUnlocked={groveUnlocked}
          value={settings}
          change={change}
          replay={() => show('opening')}
          back={() => show('map')}
        />
      </>
    );
  const solvedCount = levels.filter((l) => progress[l.id]).length;
  if (screen === 'grove' && groveUnlocked)
    return <Grove store={store} back={() => show('sky')} />;
  if (screen === 'sky')
    return (
      <>
        {notice}
        <Sky
          due={[
            due.some((c) => !c.startsWith('loop.') && c !== 'condition.branch'),
            due.some((c) => c.startsWith('loop.') && c !== 'loop.while'),
            due.some((c) => c === 'condition.branch' || c === 'loop.while'),
          ]}
          power={awakeningLab.filter((l) => progress[l.id]).length}
          next={
            levels.find((l) => !progress[l.id])?.story?.system ??
            (!canyon
              ? lessons[levels.findIndex((l) => !progress[l.id])]?.system
              : undefined)
          }
          resume={() => brief(levels.findIndex((l) => !progress[l.id]))}
          unlocked={canyonUnlocked}
          enter={selectIsland}
          groveUnlocked={groveUnlocked}
          enterGrove={() => show('grove')}
        />
      </>
    );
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
    return <Skills data={store.data} done={() => show('brain')} />;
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
        look={look}
        teach={() => show('lesson')}
        skills={() => show('skills')}
        spark={!!store.data.profile.skills?.lesson}
        back={() => show(brainBack)}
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
            hidden={!!interlude || !!practice}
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
                invite={invitation}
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
                teachRepeat={level.id === 'can-01' && !lit}
                mission={level}
                offerPrediction={offer}
                dismissOffer={() => setOffer(false)}
                predictionEnabled={settings.predict}
                togglePrediction={() => {
                  setOffer(false);
                  change({ predict: !settings.predict });
                }}
                codeAvailable={passedForAccess(progress, grant, 'lab-03')}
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
              if (level.starterSource) show('glitch');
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

  function leaveMenu(action: () => void) {
    setMenu(false);
    action();
  }
  if (screen === 'map' && practiceView) return practiceView;
  if (screen === 'map')
    return (
      <main className="region map-page">
        <header className="map-head">
          <div>
            <p className="station">
              <i
                className="profile-dot"
                style={{ background: store.data.profile.colour }}
              />
              {message(englishCopy.nicknameRegion, {
                nickname: store.data.profile.nickname,
              })}
              {canyon ? 2 : 1}
            </p>
            <h1 tabIndex={-1} ref={heading}>
              {display(mapName)}
            </h1>
            <p>
              {canyon
                ? message(englishCopy.trackRepaired)
                : message(englishCopy.labPower)}
              : {solvedCount} / 13
            </p>
            <p className="sr-only">
              {message(englishCopy.solvedCountOfLengthMissionsSolved, {
                solvedCount: solvedCount,
                length: levels.length,
              })}
            </p>
            <progress
              value={solvedCount}
              max={levels.length}
              aria-label={message(englishCopy.regionProgress)}
            />
          </div>
          <button
            className="map-primary"
            onClick={() => {
              const next = levels.findIndex((l) => !progress[l.id]);
              if (next < 0)
                document
                  .querySelector<HTMLButtonElement>('[data-level] button')
                  ?.focus();
              else
                document
                  .querySelector<HTMLButtonElement>(
                    '[data-level="' + levels[next]!.id + '"] button',
                  )
                  ?.click();
            }}
          >
            {solvedCount === 13
              ? message(englishCopy.replayARoom)
              : message(englishCopy.continueSystem, {
                  system: (
                    levels.find((l) => !progress[l.id])?.story ??
                    lessons[levels.findIndex((l) => !progress[l.id])]!
                  ).system,
                })}{' '}
            <BlockIcon name="executing" />
          </button>
          {applyUpdate && (
            <button onClick={applyUpdate}>
              {message(englishCopy.updateGame)}
            </button>
          )}
          <button
            className="menu-trigger"
            aria-expanded={menu}
            aria-controls="map-menu"
            onClick={() => setMenu(!menu)}
          >
            {message(englishCopy.menu)}
          </button>
          <div className="region-actions" id="map-menu" data-open={menu}>
            <button onClick={() => leaveMenu(onBack)}>
              {message(englishCopy.back)}
            </button>
            {onWorkshop && (
              <button onClick={() => leaveMenu(onWorkshop)}>
                {message(englishCopy.workshopPreview)}
              </button>
            )}
            <button onClick={() => leaveMenu(() => show('bay'))}>
              {message(englishCopy.robotSBay)}
            </button>
            <button onClick={() => leaveMenu(() => showBrain('map'))}>
              {message(englishCopy.robotSBrain)}
            </button>
            <button
              data-destination="grown"
              onClick={() =>
                leaveMenu(() => {
                  unlock(false);
                  setPanel('grown');
                })
              }
            >
              {message(englishCopy.grownUpArea)}
            </button>
            <button onClick={() => leaveMenu(() => setPanel('feedback'))}>
              {message(englishCopy.tellUsHowItsGoing)}
            </button>
            <button onClick={() => leaveMenu(onSwitch)}>
              {message(englishCopy.switchPlayer)}
            </button>
            <button onClick={() => leaveMenu(() => show('opening'))}>
              {message(englishCopy.story)}
            </button>
            <button onClick={() => leaveMenu(() => show('settings'))}>
              {message(englishCopy.settings)}
            </button>
          </div>
          <button onClick={() => show('sky')}>
            {message(englishCopy.skyMap)}
          </button>
        </header>
        {notice}
        {regionalDue && (
          <aside className="maintenance-card">
            <h2>
              {canyon
                ? message(englishCopy.aStretchOfTrackNeedsACheck)
                : message(englishCopy.theTurningGearsNeedACheck)}
            </h2>
            <button onClick={() => void openPractice(undefined, regionalDue)}>
              {message(englishCopy.tryMaintenanceMission)}
            </button>
          </aside>
        )}
        {canyon ? (
          <CanyonMap
            openStops={grant === 'sensor-grove'}
            progress={progress}
            enter={brief}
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
        {!canyon && canyonUnlocked && (
          <button className="next-region" onClick={() => show('sky')}>
            {message(englishCopy.travelToLoopCanyon)}
          </button>
        )}
      </main>
    );
  return (
    <main className="region station-page">
      <article className="station-card">
        <p className="station">
          {level.boss
            ? message(englishCopy.bossMission)
            : message(englishCopy.missionValue, {
                value: String(level.order).padStart(2, '0'),
              })}{' '}
          · {display(mapName)}
        </p>
        <h1 ref={heading} tabIndex={-1}>
          {display(title)}
        </h1>
        {screen === 'briefing' && (
          <>
            <div className="mission-copy">
              {display(goal)}
              <Speaker text={goal} />
            </div>
            <div className="preview">
              <RoomContext.Provider
                value={{
                  painter: canyonPack?.canyonMachine,
                  room: level.room,
                  lit,
                  repairStart: null,
                }}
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
                {message(englishCopy.newValue, {
                  value: display(c.replace(/_/g, ' ')),
                })}
              </p>
            ))}
            {level.starterSource && (
              <p className="bug-note">
                {message(englishCopy.glitchMessedWithMyPlanCanYouFixIt)}
              </p>
            )}
            <div className="region-actions">
              <button
                className="go"
                onClick={() => show(level.starterSource ? 'glitch' : 'player')}
              >
                {message(englishCopy.start)}
              </button>
              <button onClick={() => show('map')}>
                {message(englishCopy.map)}
              </button>
            </div>
          </>
        )}
      </article>
    </main>
  );
}

import { observe } from '../play/mistake';
import { episodeOwner } from './episode';
import {
  freshLearning,
  applyLearning,
  type LearningData,
  type LearningAction,
} from './learning';
import { entries, fromSource, unrolledSize } from '@codeforge/blocks';
import {
  boardViews,
  defaults,
  languages,
  textSizes,
  validRobotName,
  type Settings,
} from './settings';
import { newId } from '../lib/id';
import {
  appearance,
  watchingBug,
  awakeningLab,
  newCompanion,
  rewards,
  predictionReward,
  shop,
  type Companion,
  type Rewards,
  type LevelDefinition,
  type Wallet,
} from '@codeforge/content';
import type { IDBPDatabase } from 'idb';
import {
  openSaveDatabase,
  type Profile,
  type PlaytestRegion,
  type SavedLevel,
  type Schema,
  type Attempt,
  type Session,
  type SkillsCheck,
  type FeedbackEntry,
} from './database';
import type { ProgressStore, Progress } from '../region/progress';
export const colours = ['#0072b2', '#d55e00', '#009e73', '#cc79a7'] as const;
export const welcomeAfter = 24 * 60 * 60 * 1000;
export function validName(name: string) {
  return name.trim().length > 0 && /^[\p{L}\p{N} ]{1,12}$/u.test(name);
}
export interface PlayerData extends LearningData {
  profile: Profile;
  levels: SavedLevel[];
  wallet: Wallet;
  companion: Companion;
}
type AttemptData = Pick<
  Attempt,
  'levelId' | 'outcome' | 'size' | 'hintsUsed' | 'reason' | 'failedWorld'
> & {
  mistake?: import('../play/mistake').Mistake;
  unseenStar?: boolean;
  episodeId?: string;
  source?: string;
  predictionCorrect?: boolean;
  readPython?: boolean;
};
function restoredMastery(saved?: LearningData['mastery']) {
  const fresh = freshLearning().mastery;
  return saved
    ? { ...saved, values: { ...fresh.values, ...saved.values } }
    : fresh;
}
function readCommands(old: string[] | undefined, source: string) {
  return [
    ...new Set([...(old ?? []), ...(source.match(/\b[a-z_]+\(\)/g) ?? [])]),
  ];
}
export type Submission = AttemptData & { size: number; hintsUsed: number };
function fresh(profile: Profile): PlayerData {
  return {
    profile,
    ...freshLearning(),
    levels: [],
    wallet: { credits: 0, crystals: 0 },
    companion: newCompanion(),
  };
}
// A memory transaction needs its own mutable snapshot, just like an IndexedDB read.
function copyPlayer(data: PlayerData): PlayerData {
  return {
    mastery: {
      ...data.mastery,
      pending: Object.fromEntries(
        Object.entries(data.mastery.pending).map(([k, v]) => [k, { ...v }]),
      ),
    },
    reviews: data.reviews,
    reflections: data.reflections,
    profile: { ...data.profile },
    levels: data.levels.map((level) => ({ ...level })),
    wallet: { ...data.wallet },
    companion: {
      modules: [...data.companion.modules],
      owned: [...data.companion.owned],
      equipped: { ...data.companion.equipped },
    },
  };
}
async function requestPersistence() {
  try {
    await globalThis.navigator?.storage?.persist?.();
  } catch {
    // Storage policy can deny this optional request even after a successful save.
  }
}
function saveCoaching(profile: Profile, run: AttemptData) {
  if (!run.source) return;
  const coaching = { ...profile.coaching };
  if (run.outcome === 'success') delete coaching[run.levelId];
  else
    coaching[run.levelId] = observe(
      coaching[run.levelId],
      run.source,
      run.mistake,
    );
  profile.coaching = coaching;
}
function record(
  data: PlayerData,
  run: AttemptData,
  at: number,
  level: LevelDefinition | undefined,
  override?: number,
): Rewards {
  if (!level) throw Error('Unknown level');
  let stars = override ?? 0;
  if (override === undefined) {
    if (
      run.size === null ||
      !Number.isSafeInteger(run.size) ||
      run.size < 0 ||
      run.hintsUsed === null ||
      !Number.isSafeInteger(run.hintsUsed) ||
      run.hintsUsed < 0
    )
      throw Error('Invalid attempt');
    stars =
      run.outcome === 'success'
        ? 1 + Number(run.size <= level.starTarget) + Number(!run.hintsUsed)
        : 0;
  }
  if (!watchingBug(level.starterSource, run.source))
    saveCoaching(data.profile, run);
  const old = data.levels.find((l) => l.levelId === level.id);
  const paid: Rewards = rewards(old?.bestStars ?? 0, stars, level.boss);
  const skills = { ...data.profile.skills };
  data.profile.skills = skills;
  if (
    predictionReward(
      level.order >= 4,
      !!run.predictionCorrect,
      !!skills.predictions?.includes(level.id),
    )
  ) {
    skills.predictions = [...(skills.predictions ?? []), level.id];
    data.wallet.crystals++;
    paid.predictionCrystal = 1;
  }
  if (run.readPython && run.source)
    skills.python = readCommands(skills.python, run.source);
  if (stars && run.source) {
    skills.longest = Math.max(skills.longest ?? 0, run.size ?? 0);
    if (level.id === 'grove-boss' && run.unseenStar) skills.groveStar = true;
    if (level.id === 'lab-boss') skills.bossSource = run.source;
    if (level.region === 'loop-canyon') {
      if (level.boss) skills.canyonSource = run.source;
      let id = 0;
      const parsed = fromSource(run.source, () => String(++id));
      if ('doc' in parsed) {
        const list = entries(parsed.doc);
        skills.saving = Math.max(
          skills.saving ?? 0,
          unrolledSize(parsed.doc) - list.length,
        );
        if (list.some((e) => e.depth > 0 && e.block.type === 'repeat'))
          skills.nested = true;
      }
    }
    if (level.starterSource && !skills.bugs?.includes(level.id))
      skills.bugs = [...(skills.bugs ?? []), level.id];
  }
  if (stars) {
    const row: SavedLevel = {
      profileId: data.profile.id,
      levelId: level.id,
      bestStars: old?.bestStars ?? 0,
      bestSize:
        run.size === null
          ? (old?.bestSize ?? null)
          : Math.min(old?.bestSize ?? Infinity, run.size),
      firstSize: old ? (old.firstSize ?? old.bestSize) : run.size,
      firstSolvedAt: old?.firstSolvedAt ?? at,
      solvedAt: at,
      hintsUsedOnBest: old?.hintsUsedOnBest ?? run.hintsUsed,
    };
    if (
      stars > row.bestStars ||
      (stars === row.bestStars &&
        run.hintsUsed !== null &&
        run.hintsUsed < (row.hintsUsedOnBest ?? Infinity))
    ) {
      row.bestStars = stars;
      row.hintsUsedOnBest = run.hintsUsed;
    }
    if (old) Object.assign(old, row);
    else data.levels.push(row);
    data.wallet.credits += paid.credits;
    data.wallet.crystals += paid.crystals;
    if (level.id === 'lab-boss' && !data.companion.modules.includes('gyro'))
      data.companion.modules.push('gyro');
  }
  paid.crystals += paid.predictionCrystal ?? 0;
  return paid;
}
export type ShopAction = 'buy' | 'equip' | 'unequip';
function changeLook(data: PlayerData, id: string, action: ShopAction) {
  const item = shop.find((i) => i.id === id);
  if (!item) throw Error('Unknown item');
  const c = data.companion;
  if (action === 'buy') {
    if (c.owned.includes(id)) return;
    if (data.wallet[item.currency] < item.price)
      throw Error('You need more ' + item.currency + '.');
    data.wallet[item.currency] -= item.price;
    c.owned.push(id);
    return;
  }
  if (!c.owned.includes(id)) throw Error('Choose an owned item.');
  if (action === 'equip') c.equipped[item.kind] = id;
  else if (c.equipped[item.kind] === id) delete c.equipped[item.kind];
}
const stores = [
  'profiles',
  'progress',
  'attempts',
  'wallet',
  'companion',
  'meta',
  'mastery',
  'reviews',
  'reflections',
] as const;
export class Saves {
  private memory = new Map<string, PlayerData>();
  private preferences = new Map<string, Settings>();
  private attempts: Attempt[] = [];
  private localRows = {
    sessions: new Map<string, Session>(),
    skillsChecks: new Map<string, SkillsCheck>(),
    feedback: new Map<string, FeedbackEntry>(),
  };
  async record(row: Session | SkillsCheck | FeedbackEntry) {
    const name =
      'activeMs' in row
        ? 'sessions'
        : 'answers' in row
          ? 'skillsChecks'
          : 'feedback';
    if (this.db) {
      const tx = this.db.transaction(['profiles', name], 'readwrite');
      const profiles = tx.objectStore('profiles');
      const profile = await profiles.get(row.profileId);
      if (!profile) throw Error('Player removed');
      await tx.objectStore(name).put(row);
      if ('activeMs' in row && row.end > profile.lastPlayedAt)
        await profiles.put({ ...profile, lastPlayedAt: row.end });
      await tx.done;
    } else {
      if (!this.memory.has(row.profileId)) throw Error('Player removed');
      if ('activeMs' in row) {
        this.localRows.sessions.set(row.id, row);
        const profile = this.memory.get(row.profileId)!.profile;
        profile.lastPlayedAt = Math.max(profile.lastPlayedAt, row.end);
      } else if ('answers' in row) this.localRows.skillsChecks.set(row.id, row);
      else this.localRows.feedback.set(row.id, row);
    }
  }
  async results() {
    if (!this.db)
      return {
        mastery: [...this.memory.values()].map((d) => ({
          profileId: d.profile.id,
          data: d.mastery,
        })),
        reviews: [...this.memory.values()].map((d) => ({
          profileId: d.profile.id,
          data: d.reviews,
        })),
        reflections: [...this.memory.values()].map((d) => ({
          profileId: d.profile.id,
          data: d.reflections,
        })),
        profiles: [...this.memory.values()].map((d) => d.profile),
        progress: [...this.memory.values()].flatMap((d) => d.levels),
        attempts: [...this.attempts],
        sessions: [...this.localRows.sessions.values()],
        skillsChecks: [...this.localRows.skillsChecks.values()],
        feedback: [...this.localRows.feedback.values()],
      };
    const tx = this.db.transaction([
      'profiles',
      'progress',
      'attempts',
      'sessions',
      'skillsChecks',
      'feedback',
      'mastery',
      'reviews',
      'reflections',
    ]);
    const [
      profiles,
      progress,
      attempts,
      sessions,
      skillsChecks,
      feedback,
      mastery,
      reviews,
      reflections,
    ] = await Promise.all([
      tx.objectStore('profiles').getAll(),
      tx.objectStore('progress').getAll(),
      tx.objectStore('attempts').getAll(),
      tx.objectStore('sessions').getAll(),
      tx.objectStore('skillsChecks').getAll(),
      tx.objectStore('feedback').getAll(),
      tx.objectStore('mastery').getAll(),
      tx.objectStore('reviews').getAll(),
      tx.objectStore('reflections').getAll(),
    ]);
    return {
      profiles,
      progress,
      attempts,
      sessions,
      skillsChecks,
      feedback,
      mastery: mastery.map((row) => ({
        ...row,
        data: restoredMastery(row.data),
      })),
      reviews,
      reflections,
    };
  }
  constructor(readonly db?: IDBPDatabase<Schema>) {}
  async profiles() {
    return this.db
      ? this.db.getAll('profiles')
      : [...this.memory.values()].map((d) => d.profile);
  }
  async rename(id: string, nickname: string) {
    nickname = nickname.trim();
    if (!validName(nickname)) throw Error('Invalid nickname');
    const tx = this.db?.transaction('profiles', 'readwrite');
    const profile = tx ? await tx.store.get(id) : this.memory.get(id)?.profile;
    if (!profile) throw Error('This player was removed.');
    profile.nickname = nickname;
    if (tx) {
      await tx.store.put(profile);
      await tx.done;
    }
  }
  async roster() {
    const tile = (
      profile: Profile,
      companion: Companion,
      levels: SavedLevel[],
    ) => ({
      ...profile,
      look: appearance(companion, profile.colour, levels),
      stars: levels.reduce((sum, level) => sum + level.bestStars, 0),
    });
    if (!this.db)
      return [...this.memory.values()].map(({ profile, companion, levels }) =>
        tile(profile, companion, levels),
      );
    const tx = this.db.transaction(['profiles', 'companion', 'progress']);
    const [profiles, companions, levels] = await Promise.all([
      tx.objectStore('profiles').getAll(),
      tx.objectStore('companion').getAll(),
      tx.objectStore('progress').getAll(),
    ]);
    return profiles.map((profile) => {
      const companion = companions.find((row) => row.profileId === profile.id);
      if (!companion) throw Error('Missing companion for player');
      return tile(
        profile,
        companion,
        levels.filter((row) => row.profileId === profile.id),
      );
    });
  }
  async create(nickname: string, colour: string) {
    nickname = nickname.trim();
    if (!validName(nickname) || !colours.some((c) => c === colour))
      throw Error(
        'Choose a colour and a nickname with 1–12 letters, numbers or spaces.',
      );
    const now = Date.now(),
      profile = {
        id: newId(),
        nickname,
        colour,
        createdAt: now,
        lastPlayedAt: now,
      },
      data = fresh(profile);
    if (!this.db) {
      if (this.memory.size >= 4)
        throw Error('This device already has four players.');
      this.memory.set(profile.id, data);
      this.preferences.set(profile.id, { ...defaults });
      return profile;
    }
    const tx = this.db.transaction(
      [
        'profiles',
        'wallet',
        'companion',
        'settings',
        'mastery',
        'reviews',
        'reflections',
      ],
      'readwrite',
    );
    if ((await tx.objectStore('profiles').count()) >= 4)
      throw Error('This device already has four players.');
    await Promise.all([
      tx.objectStore('profiles').add(profile),
      tx
        .objectStore('mastery')
        .add({ profileId: profile.id, data: data.mastery }),
      tx
        .objectStore('reviews')
        .add({ profileId: profile.id, data: data.reviews }),
      tx.objectStore('reflections').add({ profileId: profile.id, data: [] }),
      tx.objectStore('settings').add(0, [profile.id, 'openingVersion']),
      tx.objectStore('wallet').add({ ...data.wallet, profileId: profile.id }),
      tx
        .objectStore('companion')
        .add({ ...data.companion, profileId: profile.id }),
      tx.done,
    ]);
    return profile;
  }
  async load(id: string): Promise<PlayerData> {
    if (!this.db) {
      const d = this.memory.get(id);
      if (!d) throw Error('This player was removed.');
      return copyPlayer(d);
    }
    const tx = this.db.transaction([
      'profiles',
      'progress',
      'wallet',
      'companion',
      'mastery',
      'reviews',
      'reflections',
    ]);
    const [profile, levels, wallet, companion, mastery, reviews, reflections] =
      await Promise.all([
        tx.objectStore('profiles').get(id),
        tx.objectStore('progress').index('profile').getAll(id),
        tx.objectStore('wallet').get(id),
        tx.objectStore('companion').get(id),
        tx.objectStore('mastery').get(id),
        tx.objectStore('reviews').get(id),
        tx.objectStore('reflections').get(id),
      ]);
    if (!profile || !wallet || !companion)
      throw Error('This player was removed.');
    return {
      profile,
      levels,
      wallet,
      companion,
      mastery: restoredMastery(mastery?.data),
      reviews: reviews?.data ?? freshLearning().reviews,
      reflections: reflections?.data ?? [],
    };
  }
  async setPlaytestRegion(id: string, region: PlaytestRegion | null) {
    const tx = this.db?.transaction('profiles', 'readwrite');
    const profile = tx ? await tx.store.get(id) : this.memory.get(id)?.profile;
    if (!profile) throw Error('This player was removed.');
    if (region) {
      profile.openedForPlaytest = true;
      profile.playtestRegion = region;
      profile.playtestOpeningPending = true;
    } else {
      delete profile.playtestRegion;
      delete profile.playtestOpeningPending;
    }
    if (tx) {
      await tx.store.put(profile);
      await tx.done;
    }
  }
  // Keep a tap across a reload that interrupts its IndexedDB transaction.
  private pendingTips(id: string, value?: string | null) {
    const key = 'codeforge.pending-editor-tips.' + id;
    try {
      if (value === null) localStorage.removeItem(key);
      else if (value !== undefined) localStorage.setItem(key, value);
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  async select(id: string) {
    let previousVisit = Date.now();
    if (this.db) {
      const tx = this.db.transaction('profiles', 'readwrite');
      const profile = await tx.store.get(id);
      if (!profile) throw Error('This player was removed.');
      previousVisit = profile.lastPlayedAt;
      await tx.store.put({ ...profile, lastPlayedAt: Date.now() });
      await tx.done;
    } else {
      const d = this.memory.get(id);
      if (d) {
        previousVisit = d.profile.lastPlayedAt;
        d.profile.lastPlayedAt = Date.now();
      }
    }
    const settings = this.db
      ? await this.readSettings(id)
      : this.preferences.get(id);
    const pending = this.db && this.pendingTips(id);
    if (pending && settings) {
      const tips = new Set(
        (settings.editorTips + ',' + pending).split(',').filter(Boolean),
      );
      Object.assign(
        settings,
        await this.changeSettings(id, { editorTips: [...tips].join(',') }),
      );
    }
    const owner = episodeOwner();
    let data = await this.load(id);
    if (
      Object.keys(data.mastery.pending).some((key) =>
        key.startsWith(owner + ':'),
      )
    )
      data = (await this.update(id, { learning: { type: 'leaveTab', owner } }))
        .data;
    return new IndexedDbProgressStore(
      this,
      data,
      settings ?? { ...defaults, openingVersion: 0 },
      Date.now() - previousVisit >= welcomeAfter,
    );
  }
  private async readSettings(id: string): Promise<Settings> {
    const store = this.db!.transaction('settings').store;
    const [
      seen,
      muted,
      effects,
      voice,
      music,
      code,
      predict,
      offered,
      journey,
      inCanyon,
      quizOffered,
      robotName,
      locale,
      readAloud,
      textSize,
      easyRead,
      boardView,
      seenDemos,
      inGrove,
      editorTips,
      factoryOpened,
    ] = await Promise.all(
      (
        [
          'openingVersion',
          'muted',
          'effects',
          'voice',
          'music',
          'codeVisible',
          'predict',
          'predictionOfferSeen',
          'journeySeen',
          'inCanyon',
          'quizOffered',
          'robotName',
          'locale',
          'readAloud',
          'textSize',
          'easyRead',
          'boardView',
          'seenDemos',
          'inGrove',
          'editorTips',
          'factoryOpened',
        ] as const
      ).map((k) => store.get([id, k])),
    );
    return {
      robotName:
        typeof robotName === 'string' && validRobotName(robotName)
          ? robotName
          : defaults.robotName,
      locale: languages.find((l) => l === locale) ?? defaults.locale,
      textSize: textSizes.find((s) => s === textSize) ?? defaults.textSize,
      easyRead: easyRead === true,
      factoryOpened: factoryOpened === true,
      inGrove: inGrove === true,
      editorTips: typeof editorTips === 'string' ? editorTips : '',
      seenDemos: typeof seenDemos === 'string' ? seenDemos : '',
      boardView: boardViews.find((v) => v === boardView) ?? defaults.boardView,
      readAloud: readAloud !== false,
      openingVersion: typeof seen === 'number' ? seen : 0,
      muted: typeof muted === 'boolean' ? muted : defaults.muted,
      effects: typeof effects === 'number' ? effects : defaults.effects,
      music: typeof music === 'number' ? music : defaults.music,
      journeySeen: journey === true,
      inCanyon: inCanyon === true,
      quizOffered: quizOffered === true,
      codeVisible: code === true,
      predict: predict === true,
      predictionOfferSeen: offered === true,
      voice: typeof voice === 'number' ? voice : defaults.voice,
    };
  }
  async changeSettings(
    id: string,
    patch: Partial<Settings>,
  ): Promise<Settings> {
    if (patch.robotName !== undefined && !validRobotName(patch.robotName))
      throw Error('Invalid robot name');
    if (!this.db) {
      if (!this.memory.has(id)) throw Error('Player removed');
      const updated = { ...defaults, ...this.preferences.get(id), ...patch };
      this.preferences.set(id, updated);
      return updated;
    }
    const tx = this.db.transaction(['profiles', 'settings'], 'readwrite');
    if (patch.editorTips) this.pendingTips(id, patch.editorTips);
    // Queue writes in the gesture turn, so a quick navigation cannot interrupt a read/modify/write sequence.
    const profile = tx.objectStore('profiles').getKey(id);
    const writes = (Object.keys(patch) as (keyof Settings)[]).map((key) =>
      tx.objectStore('settings').put(patch[key]!, [id, key]),
    );
    if (!(await profile)) {
      tx.abort();
      await Promise.allSettled([...writes, tx.done]);
      throw Error('Player removed');
    }
    await Promise.all([...writes, tx.done]);
    if (patch.editorTips && this.pendingTips(id) === patch.editorTips)
      this.pendingTips(id, null);
    return this.readSettings(id);
  }
  async delete(id: string) {
    this.pendingTips(id, null);
    if (!this.db) {
      for (const rows of Object.values(this.localRows))
        for (const row of rows.values())
          if (row.profileId === id) rows.delete(row.id);
      this.memory.delete(id);
      this.preferences.delete(id);
      this.attempts = this.attempts.filter((a) => a.profileId !== id);
      return;
    }
    const tx = this.db.transaction(
      [...stores, 'settings', 'sessions', 'skillsChecks', 'feedback'],
      'readwrite',
    );
    for (const name of [
      'progress',
      'attempts',
      'sessions',
      'skillsChecks',
      'feedback',
    ] as const) {
      let cursor = await tx.objectStore(name).index('profile').openCursor(id);
      while (cursor) {
        await cursor.delete();
        cursor = await cursor.continue();
      }
    }
    await Promise.all([
      tx.objectStore('profiles').delete(id),
      tx.objectStore('mastery').delete(id),
      tx.objectStore('reviews').delete(id),
      tx.objectStore('reflections').delete(id),
      tx.objectStore('settings').delete(IDBKeyRange.bound([id], [id, []])),
      tx.objectStore('wallet').delete(id),
      tx.objectStore('companion').delete(id),
      tx.done,
    ]);
  }
  async update(
    id: string,
    operation:
      | { run: AttemptData; stars?: number }
      | { learning: LearningAction; practiceAttempt?: Submission }
      | { item: string; action: ShopAction }
      | { lesson: import('@codeforge/learning').LessonResult }
      | { installEye: true }
      | { seenPlaytestOpening: PlaytestRegion }
      | { python: string },
  ) {
    const levels =
      'run' in operation && operation.run.levelId.startsWith('can-')
        ? (await import('@codeforge/content/loop-canyon')).loopCanyon
        : 'run' in operation && operation.run.levelId.startsWith('grove-')
          ? (await import('@codeforge/content/sensor-grove')).sensorGrove
          : 'run' in operation && operation.run.levelId.startsWith('factory-')
            ? (await import('@codeforge/content/automation-factory'))
                .automationFactory
            : awakeningLab;
    const attempt =
      'run' in operation
        ? operation.run
        : 'learning' in operation
          ? operation.practiceAttempt
          : undefined;
    const at = Date.now();
    const apply = (data: PlayerData) => {
      const clock = () => new Date(at);
      if ('learning' in operation) {
        if (operation.practiceAttempt)
          saveCoaching(data.profile, operation.practiceAttempt);
        const paid = applyLearning(data, operation.learning, clock);
        data.wallet.credits += paid.credits;
        return paid;
      }
      if ('run' in operation) {
        const level = levels.find((l) => l.id === operation.run.levelId);
        const paid = record(data, operation.run, at, level, operation.stars);
        if (
          level &&
          operation.stars === undefined &&
          !watchingBug(level.starterSource, operation.run.source)
        )
          applyLearning(
            data,
            {
              type: 'run',
              id: operation.run.episodeId ?? operation.run.levelId,
              concepts: level.concepts,
              ...(operation.run.failedWorld && {
                failedWorld: operation.run.failedWorld,
                levelId: level.id,
              }),
              solved: operation.run.outcome === 'success',
              hints: operation.run.hintsUsed ?? 0,
            },
            clock,
            paid,
          );
        return paid;
      }
      if ('item' in operation)
        changeLook(data, operation.item, operation.action);
      else if ('seenPlaytestOpening' in operation) {
        if (data.profile.playtestRegion === operation.seenPlaytestOpening)
          delete data.profile.playtestOpeningPending;
      } else if ('installEye' in operation) {
        if (data.profile.playtestRegion === 'sensor-grove')
          delete data.profile.playtestOpeningPending;
        if (!data.companion.modules.includes('eye'))
          data.companion.modules.push('eye');
      } else if ('lesson' in operation)
        data.profile.skills = {
          ...data.profile.skills,
          lesson: operation.lesson,
        };
      else
        data.profile.skills = {
          ...data.profile.skills,
          python: readCommands(data.profile.skills?.python, operation.python),
        };
      return rewards(0, 0, false);
    };
    if (!this.db) {
      const saved = this.memory.get(id);
      if (!saved) throw Error('This player was removed.');
      const data = copyPlayer(saved),
        paid = apply(data);
      if (attempt) {
        const own = this.attempts.filter((a) => a.profileId === id);
        if (own.length >= 2000)
          this.attempts.splice(this.attempts.indexOf(own[0]!), 1);
        this.attempts.push({
          ...attempt,
          profileId: id,
          at,
          openedForPlaytest: !!data.profile.openedForPlaytest,
        });
      }
      this.memory.set(id, data);
      return { data, paid };
    }
    const tx = this.db.transaction(stores, 'readwrite');
    try {
      const [
        profile,
        wallet,
        companion,
        mastery,
        reviews,
        reflections,
        levels,
      ] = await Promise.all([
        tx.objectStore('profiles').get(id),
        tx.objectStore('wallet').get(id),
        tx.objectStore('companion').get(id),
        tx.objectStore('mastery').get(id),
        tx.objectStore('reviews').get(id),
        tx.objectStore('reflections').get(id),
        tx.objectStore('progress').index('profile').getAll(id),
      ]);
      if (!profile || !wallet || !companion)
        throw Error('This player was removed.');
      const data = {
        profile,
        wallet,
        companion,
        levels,
        mastery: restoredMastery(mastery?.data),
        reviews: reviews?.data ?? freshLearning().reviews,
        reflections: reflections?.data ?? [],
      };
      let persist = false;
      if (attempt) {
        const attempts = tx.objectStore('attempts');
        await attempts.add({
          ...attempt,
          profileId: id,
          at,
          openedForPlaytest: !!data.profile.openedForPlaytest,
        });
        const excess = (await attempts.index('profile').count(id)) - 2000;
        if (excess > 0) {
          let cursor = await attempts
            .index('chronology')
            .openCursor(
              IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]),
            );
          for (let i = 0; i < excess && cursor; i++) {
            await cursor.delete();
            cursor = await cursor.continue();
          }
        }
      }
      const paid = apply(data);
      if ('run' in operation && operation.run.outcome === 'success') {
        await tx
          .objectStore('progress')
          .put(levels.find((l) => l.levelId === operation.run.levelId)!);
        if (!(await tx.objectStore('meta').get('persistRequested'))) {
          await tx.objectStore('meta').put(true, 'persistRequested');
          persist = true;
        }
      }
      await tx.objectStore('profiles').put(profile);
      await tx.objectStore('wallet').put(wallet);
      await tx.objectStore('companion').put(companion);
      await tx
        .objectStore('mastery')
        .put({ profileId: id, data: data.mastery });
      await tx
        .objectStore('reviews')
        .put({ profileId: id, data: data.reviews });
      await tx
        .objectStore('reflections')
        .put({ profileId: id, data: data.reflections });
      await tx.done;
      if (persist) void requestPersistence();
      return { data, paid };
    } catch (error) {
      try {
        tx.abort();
      } catch {
        /* The transaction may already have aborted. */
      }
      await tx.done.catch(() => undefined);
      throw error;
    }
  }
}
export async function openSaves(onUpdate: () => void) {
  try {
    const db = await openSaveDatabase(onUpdate);
    try {
      const tx = db.transaction('meta', 'readwrite');
      await Promise.all([
        tx.store.put(true, 'writeProbe'),
        tx.store.delete('writeProbe'),
        tx.done,
      ]);
      return new Saves(db);
    } catch (error) {
      db.close();
      throw error;
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'VersionError')
      onUpdate();
    return new Saves();
  }
}
export class IndexedDbProgressStore implements ProgressStore {
  private stars: Progress;
  private listeners = new Set<() => void>();
  constructor(
    readonly saves: Saves,
    public data: PlayerData,
    public settings: Settings,
    public welcomeBack = false,
  ) {
    this.stars = this.snapshot(data);
  }
  async configure(patch: Partial<Settings>) {
    this.settings = await this.saves.changeSettings(
      this.data.profile.id,
      patch,
    );
    this.listeners.forEach((l) => l());
  }
  getSettings = () => this.settings;
  private snapshot(data: PlayerData) {
    return Object.fromEntries(data.levels.map((l) => [l.levelId, l.bestStars]));
  }
  get = () => this.stars;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private accept(data: PlayerData) {
    this.data = data;
    this.stars = this.snapshot(data);
    this.listeners.forEach((l) => l());
  }
  async setPlaytestRegion(id: string, region: PlaytestRegion | null) {
    await this.saves.setPlaytestRegion(id, region);
    if (id === this.data.profile.id) this.accept(await this.saves.load(id));
  }
  private async save(run: AttemptData, stars?: number) {
    const result = await this.saves.update(this.data.profile.id, {
      run,
      ...(stars !== undefined && { stars }),
    });
    this.accept(result.data);
    return result.paid;
  }
  submit(run: Submission) {
    return this.save(run);
  }
  async setResult(levelId: string, stars: number) {
    if (!Number.isInteger(stars) || stars < 1 || stars > 3)
      throw Error('Invalid result');
    // The Step 6 score-only interface supplies no block or hint counts.
    await this.save(
      { levelId, outcome: 'success', size: null, hintsUsed: null },
      stars,
    );
  }
  async evidence(
    change:
      | { lesson: import('@codeforge/learning').LessonResult }
      | { python: string }
      | { installEye: true }
      | { seenPlaytestOpening: PlaytestRegion },
  ) {
    this.accept((await this.saves.update(this.data.profile.id, change)).data);
  }
  async learn(learning: LearningAction, practiceAttempt?: Submission) {
    const result = await this.saves.update(this.data.profile.id, {
      learning,
      ...(practiceAttempt && { practiceAttempt }),
    });
    this.accept(result.data);
    return result.paid;
  }
  async shop(item: string, action: ShopAction) {
    this.accept(
      (await this.saves.update(this.data.profile.id, { item, action })).data,
    );
  }
}

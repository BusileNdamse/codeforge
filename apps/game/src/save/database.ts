import { freshLearning, type LearningData } from './learning';
import type { Settings } from './settings';
import { defaults } from './settings';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Companion, Wallet } from '@codeforge/content';
export interface SkillEvidence {
  lesson?: import('@codeforge/learning').LessonResult;
  groveStar?: boolean;
  bossSource?: string;
  canyonSource?: string;
  saving?: number;
  nested?: boolean;
  longest?: number;
  python?: string[];
  predictions?: string[];
  bugs?: string[];
}
export type PlaytestRegion =
  'loop-canyon' | 'sensor-grove' | 'automation-factory';
export interface Profile {
  coaching?: Record<string, import('../play/mistake').CoachingHistory>;
  openedForPlaytest?: boolean;
  playtestRegion?: PlaytestRegion;
  playtestOpeningPending?: boolean;
  skills?: SkillEvidence;
  id: string;
  nickname: string;
  colour: string;
  createdAt: number;
  lastPlayedAt: number;
}
export interface SavedLevel {
  profileId: string;
  levelId: string;
  bestStars: number;
  bestSize: number | null;
  solvedAt: number;
  firstSize?: number | null;
  firstSolvedAt: number;
  hintsUsedOnBest: number | null;
}
export interface Attempt {
  openedForPlaytest?: boolean;
  reason?: string;
  failedWorld?: number;
  predictionCorrect?: boolean;
  profileId: string;
  levelId: string;
  at: number;
  outcome: 'success' | 'incomplete' | 'world_failure' | 'runtime_error';
  size: number | null;
  hintsUsed: number | null;
}
export interface Session {
  id: string;
  profileId: string;
  start: number;
  end: number;
  activeMs: number;
}
export interface Answer {
  question: number;
  answer: string;
  correct: boolean;
  ms: number;
}
export interface SkillsCheck {
  id: string;
  profileId: string;
  at: number;
  form: 'A' | 'B';
  stage: string;
  answers: Answer[];
}
export interface FeedbackEntry {
  id: string;
  profileId: string;
  at: number;
  levelId: string;
  build: string;
  face: number;
  text: string;
}
type LocalRow<T> = { key: string; value: T; indexes: { profile: string } };
export interface Schema extends DBSchema {
  mastery: {
    key: string;
    value: { profileId: string; data: LearningData['mastery'] };
  };
  reviews: {
    key: string;
    value: { profileId: string; data: LearningData['reviews'] };
  };
  reflections: {
    key: string;
    value: { profileId: string; data: LearningData['reflections'] };
  };
  sessions: LocalRow<Session>;
  skillsChecks: LocalRow<SkillsCheck>;
  feedback: LocalRow<FeedbackEntry>;
  profiles: { key: string; value: Profile };
  progress: {
    key: [string, string];
    value: SavedLevel;
    indexes: { profile: string };
  };
  attempts: {
    key: number;
    value: Attempt;
    indexes: { profile: string; chronology: [string, number] };
  };
  wallet: { key: string; value: Wallet & { profileId: string } };
  companion: { key: string; value: Companion & { profileId: string } };
  settings: { key: [string, keyof Settings]; value: boolean | number | string };
  meta: { key: string; value: boolean };
}
// Freeze the v5 curriculum here so future level edits do not alter old earned cards.
const legacyConcepts: Record<string, import('@codeforge/learning').Concept[]> =
  {
    'lab-01': ['seq'],
    'lab-02': ['seq'],
    'lab-03': ['seq'],
    'lab-04': ['seq', 'turn'],
    'lab-05': ['turn'],
    'lab-06': ['turn', 'debug.find', 'debug.fix'],
    'lab-07': ['turn', 'collect'],
    'lab-08': ['turn', 'collect'],
    'lab-09': ['collect', 'debug.find', 'debug.fix'],
    'lab-10': ['turn', 'avoid'],
    'lab-11': ['carry'],
    'lab-12': ['carry', 'debug.find', 'debug.fix'],
    'lab-boss': ['seq', 'turn', 'collect', 'carry'],
    'can-01': ['loop.repeat'],
    'can-02': ['loop.repeat'],
    'can-03': ['loop.repeat', 'loop.pattern'],
    'can-04': ['loop.repeat', 'loop.pattern'],
    'can-05': ['loop.repeat', 'loop.pattern', 'debug.find', 'debug.fix'],
    'can-06': ['loop.repeat', 'loop.pattern'],
    'can-07': ['loop.repeat', 'loop.pattern'],
    'can-08': ['loop.repeat', 'loop.pattern', 'debug.find', 'debug.fix'],
    'can-09': ['loop.repeat', 'loop.pattern', 'loop.nested'],
    'can-10': ['loop.repeat', 'loop.pattern'],
    'can-11': [
      'loop.repeat',
      'loop.pattern',
      'loop.nested',
      'debug.find',
      'debug.fix',
    ],
    'can-12': ['loop.repeat', 'loop.pattern', 'loop.nested'],
    'can-boss': ['loop.repeat', 'loop.pattern', 'loop.nested'],
  };
const upgrades = [
  (db: IDBPDatabase<Schema>) => {
    db.createObjectStore('profiles', { keyPath: 'id' });
    db.createObjectStore('progress', {
      keyPath: ['profileId', 'levelId'],
    }).createIndex('profile', 'profileId');
    const attempts = db.createObjectStore('attempts', { autoIncrement: true });
    attempts.createIndex('profile', 'profileId');
    attempts.createIndex('chronology', ['profileId', 'at']);
    for (const store of ['wallet', 'companion'] as const)
      db.createObjectStore(store, { keyPath: 'profileId' });
    db.createObjectStore('meta');
  },
  (db: IDBPDatabase<Schema>) => {
    db.createObjectStore('settings');
  },
];
export async function openSaveDatabase(onUpdate: () => void) {
  let blocked = false,
    connection: IDBPDatabase<Schema> | undefined;
  let rejectBlocked: (reason: Error) => void = () => {};
  const unavailable = new Promise<never>((_, reject) => {
    rejectBlocked = reject;
  });
  const opening = openDB<Schema>('codeforge', 6, {
    upgrade(db, oldVersion, _newVersion, tx) {
      for (const upgrade of upgrades.slice(oldVersion)) upgrade(db);
      if (oldVersion < 6)
        for (const name of ['mastery', 'reviews', 'reflections'] as const)
          db.createObjectStore(name, { keyPath: 'profileId' });
      if (oldVersion > 0 && oldVersion < 6) {
        const migrateLearning = async () => {
          const ids = await tx.objectStore('profiles').getAllKeys();
          for (const profileId of ids) {
            const saved = await tx
              .objectStore('progress')
              .index('profile')
              .getAll(profileId);
            const initial = freshLearning();
            for (const row of saved)
              if (row.bestStars > 0)
                for (const c of legacyConcepts[row.levelId] ?? [])
                  if (!initial.mastery.learned.includes(c))
                    initial.mastery.learned.push(c);
            await tx
              .objectStore('mastery')
              .put({ profileId, data: initial.mastery });
            await tx
              .objectStore('reviews')
              .put({ profileId, data: initial.reviews });
            await tx.objectStore('reflections').put({ profileId, data: [] });
          }
        };
        void migrateLearning().catch(() => tx.abort());
      }
      if (oldVersion < 5)
        for (const name of ['sessions', 'skillsChecks', 'feedback'] as const)
          db.createObjectStore(name, { keyPath: 'id' }).createIndex(
            'profile',
            'profileId',
          );
      if (oldVersion > 0 && oldVersion < 4) {
        const prefs = tx.objectStore('settings');
        void tx
          .objectStore('profiles')
          .getAllKeys()
          .then((ids) =>
            Promise.all(
              ids.map((id) => prefs.put(defaults.music, [id, 'music'])),
            ),
          )
          .catch(() => tx.abort());
      }
      if (oldVersion === 2) {
        const store = tx.objectStore('settings');
        const migrate = async () => {
          let cursor = await store.openCursor();
          while (cursor) {
            const field: string = cursor.key[1];
            if (field === 'seenOpening') await cursor.delete();
            else if (field === 'effects' && cursor.value === 0.55)
              await cursor.update(defaults.effects);
            else if (field === 'voice' && cursor.value === 0.4)
              await cursor.update(defaults.voice);
            cursor = await cursor.continue();
          }
        };
        void migrate().catch(() => tx.abort());
      }
    },
    blocked() {
      blocked = true;
      rejectBlocked(Error('Database is blocked'));
    },
    blocking() {
      connection?.close();
      onUpdate();
    },
    terminated: onUpdate,
  }).then((db) => {
    connection = db;
    if (blocked) db.close();
    return db;
  });
  return Promise.race([opening, unavailable]);
}

import type { Settings } from './settings';
import { defaults } from './settings';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Companion, Wallet } from '@codeforge/content';
export interface SkillEvidence {
  lesson?: import('@codeforge/learning').LessonResult;
  bossSource?: string;
  canyonSource?: string;
  saving?: number;
  nested?: boolean;
  longest?: number;
  python?: string[];
  predictions?: string[];
  bugs?: string[];
}
export interface Profile {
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
  settings: { key: [string, keyof Settings]; value: boolean | number };
  meta: { key: string; value: boolean };
}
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
  const opening = openDB<Schema>('codeforge', 5, {
    upgrade(db, oldVersion, _newVersion, tx) {
      for (const upgrade of upgrades.slice(oldVersion)) upgrade(db);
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

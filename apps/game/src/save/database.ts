import type { Settings } from './settings';
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Companion, Wallet } from '@codeforge/content';
export interface Profile {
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
  firstSolvedAt: number;
  hintsUsedOnBest: number | null;
}
export interface Attempt {
  profileId: string;
  levelId: string;
  at: number;
  outcome: 'success' | 'incomplete' | 'world_failure' | 'runtime_error';
  size: number | null;
  hintsUsed: number | null;
}
export interface Schema extends DBSchema {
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
  const opening = openDB<Schema>('codeforge', upgrades.length, {
    upgrade(db, oldVersion) {
      for (const upgrade of upgrades.slice(oldVersion)) upgrade(db);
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

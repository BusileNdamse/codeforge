import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, it, expect, vi } from 'vitest';
import { openSaves, colours, Saves } from '../src/save/saves';
beforeEach(() => {
  vi.unstubAllGlobals();
  vi.stubGlobal('indexedDB', new IDBFactory());
});
const run = {
  levelId: 'lab-01',
  outcome: 'success',
  size: 1,
  hintsUsed: 0,
} as const;
it('migrates an empty database and commits concurrent clears only once', async () => {
  const saves = await openSaves(() => {});
  expect(saves.db?.version).toBe(6);
  expect(Array.from(saves.db!.objectStoreNames)).toEqual([
    'attempts',
    'companion',
    'feedback',
    'mastery',
    'meta',
    'profiles',
    'progress',
    'reflections',
    'reviews',
    'sessions',
    'settings',
    'skillsChecks',
    'wallet',
  ]);
  const profile = await saves.create('Bright Fox', colours[0]),
    store = await saves.select(profile.id);
  const results = await Promise.all([store.submit(run), store.submit(run)]);
  expect(results.map((r) => r.credits)).toEqual([25, 0]);
  expect(store.get()['lab-01']).toBe(3);
  expect((await saves.load(profile.id)).wallet).toMatchObject({
    credits: 25,
    crystals: 1,
  });
  expect(await saves.db!.count('attempts')).toBe(2);
  saves.db!.close();
});
it('recovers a first editor gesture when reload interrupts the settings transaction', async () => {
  const local = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    setItem: (k: string, v: string) => local.set(k, v),
    getItem: (k: string) => local.get(k) ?? null,
    removeItem: (k: string) => local.delete(k),
  });
  const saves = await openSaves(() => {});
  const player = await saves.create('Bright Fox', colours[0]);
  const other = await saves.create('Happy Cat', colours[1]);
  const pending = saves.changeSettings(player.id, { editorTips: 'tray' });
  const entries = [...local.entries()];
  expect(entries).toHaveLength(1);
  await pending;
  expect(local.size).toBe(0);
  // Recreate the state left by a browser discarding an uncommitted IDB write.
  await saves.db!.delete('settings', [player.id, 'editorTips']);
  for (const [key, value] of entries) local.set(key, value);
  expect((await saves.select(other.id)).settings.editorTips).toBe('');
  expect((await saves.select(player.id)).settings.editorTips).toBe('tray');
  expect(await saves.db!.get('settings', [player.id, 'editorTips'])).toBe(
    'tray',
  );
  expect(local.size).toBe(0);
  saves.db!.close();
});
it('aborts the whole write when an attempt has invalid result data', async () => {
  const s = await openSaves(() => {});
  const p = await s.create('Fox', colours[0]);
  const store = await s.select(p.id);
  await expect(store.submit({ ...run, size: -1 })).rejects.toThrow();
  expect(await s.db!.count('attempts')).toBe(0);
  expect(await s.db!.count('progress')).toBe(0);
  expect((await s.load(p.id)).wallet.credits).toBe(0);
  s.db!.close();
});
it('prunes only the oldest attempt for the submitting profile', async () => {
  const s = await openSaves(() => {}),
    p = await s.create('Fox', colours[0]),
    tx = s.db!.transaction('attempts', 'readwrite');
  for (let i = 0; i < 2000; i++)
    void tx.store.add({ ...run, at: i, profileId: p.id });
  await tx.store.add({ ...run, at: 0, profileId: 'other' });
  await tx.done;
  await (await s.select(p.id)).submit(run);
  const own = await s.db!.getAllFromIndex('attempts', 'profile', p.id);
  expect(own.length).toBe(2000);
  expect(own[0]!.at).toBe(1);
  expect(await s.db!.countFromIndex('attempts', 'profile', 'other')).toBe(1);
  s.db!.close();
});
it('falls back to isolated playable memory profiles when opening is denied', async () => {
  vi.stubGlobal('indexedDB', {
    open() {
      throw Error('blocked');
    },
  });
  const s = await openSaves(() => {});
  expect(s.db).toBeUndefined();
  const p = await s.create('Otter', colours[1]);
  await (await s.select(p.id)).submit(run);
  expect((await s.load(p.id)).wallet.credits).toBe(25);
  await s.delete(p.id);
  expect(await s.profiles()).toEqual([]);
});

it('rolls back an inserted attempt and best row if writing the wallet fails', async () => {
  const s = await openSaves(() => {}),
    p = await s.create('Bright Fox', colours[0]),
    store = await s.select(p.id);
  // eslint-disable-next-line @typescript-eslint/unbound-method -- The injected fault delegates to the native method with its original store receiver.
  const put = IDBObjectStore.prototype.put;
  const fault = vi
    .spyOn(IDBObjectStore.prototype, 'put')
    .mockImplementation(function (
      this: IDBObjectStore,
      ...args: Parameters<typeof put>
    ) {
      if (this.name === 'wallet')
        throw new DOMException('Write failed', 'QuotaExceededError');
      return put.apply(this, args);
    });
  try {
    await expect(store.submit(run)).rejects.toThrow();
  } finally {
    fault.mockRestore();
  }
  expect(await s.db!.count('attempts')).toBe(0);
  expect(await s.db!.count('progress')).toBe(0);
  expect((await s.load(p.id)).wallet.credits).toBe(0);
  expect(await s.db!.get('meta', 'persistRequested')).toBeUndefined();
  s.db!.close();
});
it('requests persistence only once across users and enforces four profiles', async () => {
  const persist = vi.fn(() => Promise.resolve(false));
  vi.stubGlobal('navigator', { storage: { persist } });
  const s = await openSaves(() => {}),
    players = await Promise.all(
      ['Fox', 'Owl', 'Cat', 'Dog'].map((n) => s.create(n, colours[0])),
    );
  await expect(s.create('Eel', colours[0])).rejects.toThrow('four');
  await (
    await s.select(players[0]!.id)
  ).submit({ ...run, outcome: 'incomplete' });
  expect(persist).not.toHaveBeenCalled();
  await Promise.all(
    players.map(async (p) => (await s.select(p.id)).submit(run)),
  );
  expect(persist).toHaveBeenCalledTimes(1);
  s.db!.close();
});

it.each([1, 2, 3, 4, 5])(
  'upgrades a populated v%i profile without losing its stars, wallet or robot',
  async (version) => {
    const { openDB } = await import('idb');
    const old = await openDB('codeforge', version, {
      upgrade(db) {
        db.createObjectStore('profiles', { keyPath: 'id' });
        db.createObjectStore('progress', {
          keyPath: ['profileId', 'levelId'],
        }).createIndex('profile', 'profileId');
        const a = db.createObjectStore('attempts', { autoIncrement: true });
        a.createIndex('profile', 'profileId');
        a.createIndex('chronology', ['profileId', 'at']);
        for (const name of ['wallet', 'companion'])
          db.createObjectStore(name, { keyPath: 'profileId' });
        db.createObjectStore('meta');
        if (version === 5)
          for (const name of ['sessions', 'skillsChecks', 'feedback'])
            db.createObjectStore(name, { keyPath: 'id' }).createIndex(
              'profile',
              'profileId',
            );
        if (version >= 2) db.createObjectStore('settings');
      },
    });
    const id = 'existing';
    await old.put('profiles', {
      id,
      nickname: 'Moon Otter',
      colour: colours[0],
      createdAt: 11,
      lastPlayedAt: 20,
    });
    await old.put('progress', {
      profileId: id,
      levelId: 'lab-01',
      bestStars: 3,
      bestSize: 1,
      firstSolvedAt: 15,
      solvedAt: 20,
      hintsUsedOnBest: 0,
    });
    await old.put('wallet', { profileId: id, credits: 25, crystals: 1 });
    await old.put('companion', {
      profileId: id,
      modules: ['motor'],
      equipped: {},
      owned: ['coral'],
    });
    if (version === 5)
      await old.put('sessions', {
        id: 'play',
        profileId: id,
        start: 10,
        end: 20,
        activeMs: 10,
      });
    if (version === 2) {
      await old.put('settings', true, [id, 'seenOpening']);
      await old.put('settings', 0.55, [id, 'effects']);
      await old.put('settings', 0.4, [id, 'voice']);
    }
    old.close();
    const s = await openSaves(() => {}),
      p = await s.select(id);
    expect(p.get()['lab-01']).toBe(3);
    expect(p.data.mastery.learned).toContain('seq');
    expect(p.data.mastery.values.seq.observations).toBe(0);
    if (version === 5)
      expect((await s.results()).sessions[0]?.activeMs).toBe(10);
    expect(p.data.wallet.credits).toBe(25);
    expect(p.data.companion.owned).toEqual(['coral']);
    expect(p.settings).toMatchObject({
      music: 0.5,
      openingVersion: 0,
      effects: 0.8,
      voice: 0.7,
    });
    await p.configure({ voice: 0.2, muted: true });
    s.db!.close();
    const reopened = await openSaves(() => {});
    expect((await reopened.select(id)).settings).toMatchObject({
      voice: 0.2,
      muted: true,
      music: 0.5,
      openingVersion: 0,
    });
    reopened.db!.close();
  },
);

it('records a correct prediction once even on incomplete concurrent runs and isolates the evidence by player', async () => {
  const saves = await openSaves(() => {}),
    p = await saves.create('Fox', colours[0]),
    q = await saves.create('Owl', colours[1]),
    store = await saves.select(p.id);
  const attempt = {
    ...run,
    levelId: 'lab-04',
    source: 'wave()',
    outcome: 'incomplete' as const,
    predictionCorrect: true,
  };
  await Promise.all([store.submit(attempt), store.submit(attempt)]);
  const data = await saves.load(p.id);
  expect(data.wallet.crystals).toBe(1);
  expect(data.levels).toEqual([]);
  expect(data.profile.skills?.predictions).toEqual(['lab-04']);
  expect((await saves.load(q.id)).profile.skills).toBeUndefined();
  saves.db?.close();
});

it.each(['indexedDB', 'memory'])(
  'opening and undoing only change access for the selected player in %s',
  async (backend) => {
    const saves =
      backend === 'indexedDB' ? await openSaves(() => {}) : new Saves();
    const player = await saves.create('Fox', colours[0]);
    const other = await saves.create('Bear', colours[1]);
    const store = await saves.select(player.id);
    await store.submit(run);
    await saves.record({
      id: 'before',
      at: 1,
      profileId: player.id,
      form: 'A',
      stage: 'before',
      answers: [],
    });
    const before = await saves.results();
    const { profile, ...earned } = await saves.load(player.id);
    for (const region of [
      'loop-canyon',
      'sensor-grove',
      'automation-factory',
      null,
    ] as const) {
      await store.setPlaytestRegion(player.id, region);
      expect(store.data.profile.playtestRegion).toBe(region ?? undefined);
      expect(store.data.profile.openedForPlaytest).toBe(true);
      const { profiles, ...records } = await saves.results();
      expect({ ...records, profiles: before.profiles }).toEqual(before);
      expect(profiles.find((p) => p.id === other.id)).toEqual(other);
      const current = await saves.load(player.id);
      expect(current).toEqual({
        ...earned,
        profile: {
          ...profile,
          openedForPlaytest: true,
          ...(region && {
            playtestRegion: region,
            playtestOpeningPending: true,
          }),
        },
      });
    }
    await store.submit({ ...run, outcome: 'incomplete' });
    expect(
      (await saves.results()).attempts.map((a) => a.openedForPlaytest),
    ).toEqual([false, true]);
    saves.db?.close();
  },
);
it('remembers coaching within one mission and player across a reload', async () => {
  const s = await openSaves(() => {}),
    one = await s.create('Fox', colours[0]),
    two = await s.create('Bee', colours[1]);
  const first = await s.select(one.id);
  const mistake = {
    kind: 'short',
    robot: { x: 1, y: 1, facing: 'E' },
    target: { x: 4, y: 1 },
    world: 1,
    path: [],
    step: 1,
  } as const;
  const attempt: import('../src/save/saves').Submission = {
    levelId: 'lab-03',
    outcome: 'incomplete',
    source: 'move()',
    size: 1,
    hintsUsed: 0,
    mistake: { ...mistake, path: [] },
  };
  await first.submit(attempt);
  const again = await s.select(one.id);
  await again.submit({ ...attempt, source: 'move()\nmove()', size: 2 });
  expect(again.data.profile.coaching?.['lab-03']?.picture).toEqual(
    attempt.mistake,
  );
  expect(again.data.profile.coaching?.['lab-04']).toBeUndefined();
  expect((await s.select(two.id)).data.profile.coaching).toBeUndefined();
  const paid = await again.submit({
    ...attempt,
    outcome: 'success',
    source: 'move()\nmove()\nmove()\nwave()',
    size: 4,
  });
  expect(paid.starCrystal).toBe(1);
  expect(again.data.profile.coaching?.['lab-03']).toBeUndefined();
  s.db!.close();
});

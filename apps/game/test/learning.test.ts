import { awakeningLab } from '@codeforge/content';
import 'fake-indexeddb/auto';
import { expect, it } from 'vitest';
import { Saves, colours } from '../src/save/saves';
import { newEpisode } from '../src/save/episode';
it('settles a reloaded visit once, isolates concurrent tabs and ignores one unsuccessful run', async () => {
  const saves = new Saves();
  const player = await saves.create('Otter', colours[0]);
  const store = await saves.select(player.id);
  const fail = (episodeId: string) =>
    store.submit({
      episodeId,
      levelId: 'lab-04',
      outcome: 'incomplete',
      size: 1,
      hintsUsed: 0,
    });
  const one = newEpisode();
  await fail(one);
  await store.learn({ type: 'leave', id: one });
  expect(store.data.mastery.values.turn.observations).toBe(0);
  const other = 'other:1',
    own = newEpisode();
  await fail(other);
  await fail(own);
  await fail(own);
  const reopened = await saves.select(player.id);
  expect(reopened.data.mastery.values.turn.observations).toBe(1);
  expect(Object.keys(reopened.data.mastery.pending)).toEqual([other]);
  await reopened.learn({ type: 'leave', id: own });
  expect(reopened.data.mastery.values.turn.observations).toBe(1);
});
it('adds practice evidence with no campaign rewards, keeps feelings independent and erases the local history', async () => {
  const saves = new Saves();
  const player = await saves.create('Fox', colours[0]);
  const store = await saves.select(player.id);
  const id = newEpisode();
  await store.learn({ type: 'easier', levelId: 'lab-04-small' });
  await store.learn(
    {
      type: 'run',
      id,
      concepts: ['turn'],
      solved: true,
      hints: 2,
    },
    { levelId: 'lab-04-small', outcome: 'success', size: 3, hintsUsed: 2 },
  );
  expect((await saves.results()).attempts).toMatchObject([
    { levelId: 'lab-04-small', outcome: 'success', hintsUsed: 2 },
  ]);
  expect(store.data.wallet).toEqual({ credits: 0, crystals: 0 });
  expect(store.data.levels).toEqual([]);
  expect(store.data.mastery.values.turn.probability).toBeLessThan(0.2);
  const before = store.data.mastery.values.turn;
  await store.learn({
    type: 'reflect',
    answer: { levelId: 'lab-04', face: 'okay', tricky: 'turning' },
  });
  expect(store.data.mastery.values.turn).toEqual(before);
  await saves.delete(player.id);
  const exported = await saves.results();
  expect([exported.mastery, exported.reviews, exported.reflections]).toEqual([
    [],
    [],
    [],
  ]);
});

it('credits the lab-04 through lab-06 worked example when watching the bug twice', async () => {
  const saves = new Saves();
  const profile = await saves.create('Otter', colours[0]);
  const store = await saves.select(profile.id);
  for (const level of awakeningLab.slice(3, 6)) {
    const episodeId = newEpisode();
    const run = {
      episodeId,
      levelId: level.id,
      size: level.starTarget,
      hintsUsed: 0,
    };
    if (level.starterSource)
      for (let i = 0; i < 2; i++)
        await store.submit({
          ...run,
          outcome: 'world_failure',
          source: level.starterSource,
        });
    const earned = await store.submit({
      ...run,
      outcome: 'success',
      source: level.referenceSolution,
    });
    expect(earned.starCrystal).toBe(1);
  }
  expect(store.data.mastery.values.turn.observations).toBe(3);
  expect(store.data.mastery.values.turn.probability).toBeCloseTo(0.97735, 3);
  expect(store.data.mastery.values['debug.fix'].probability).toBeCloseTo(0.6);
});

it('keeps the failed world in exports, mastery and the selected parent summary', async () => {
  const { playerSummary } = await import('../src/playtest/summary');
  const { sensorGrove } = await import('@codeforge/content/sensor-grove');
  const saves = new Saves(),
    profile = await saves.create('Fern', colours[0]),
    store = await saves.select(profile.id);
  const episodeId = newEpisode(),
    level = sensorGrove[3]!;
  const run = {
    episodeId,
    levelId: level.id,
    outcome: 'world_failure' as const,
    failedWorld: 2,
    hintsUsed: 0,
    size: 5,
  };
  await store.submit({ ...run, source: level.starterSource! });
  expect(store.data.mastery.pending[episodeId]).toBeUndefined();
  await store.submit({ ...run, source: 'move()' });
  const data = await saves.results();
  expect(data.attempts).toHaveLength(2);
  expect(data.attempts.every((a) => a.failedWorld === 2)).toBe(true);
  expect(data.mastery[0]?.data.lastFailedWorld?.[level.id]).toBe(2);
  expect(playerSummary(data, profile.id)).toContain('Stopped in world 2');
});

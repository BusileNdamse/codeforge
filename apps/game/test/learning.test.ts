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
  await store.learn({
    type: 'run',
    id,
    concepts: ['turn'],
    solved: true,
    hints: 2,
  });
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

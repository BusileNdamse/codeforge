import { expect, it } from 'vitest';
import { awakeningLab } from '@codeforge/content';
import {
  automationFactory,
  factoryPractice,
} from '@codeforge/content/automation-factory';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { practicePuzzles } from '@codeforge/content/practice';
import {
  sensorGrove,
  grovePractice,
  groveReviews,
} from '@codeforge/content/sensor-grove';
import { createWorld, parseWorld } from '@codeforge/engine';
import {
  demoFor,
  introducedDemo,
  demoScenes,
  demos,
  type DemoId,
} from '../src/play/demos';
import { nextRoute } from '../src/play/route';
for (const id of Object.keys(demos) as DemoId[]) {
  it(id + ' uses its own solvable practice world and program', () => {
    const demo = demos[id],
      level = [
        ...awakeningLab,
        ...loopCanyon,
        ...sensorGrove,
        ...automationFactory,
      ].find((l) => l.id === demo.first)!;
    expect(demoFor(level)).toBe(id);
    expect(demo.source).not.toBe(level.referenceSolution);
    for (const world of demo.worlds) {
      expect(Array.isArray(parseWorld(world))).toBe(false);
      expect(world.map).not.toEqual(level.world.map);
    }
    const scenes = demoScenes(id);
    for (const scene of scenes)
      expect(scene.frames.at(-1)!.state.status).toBe('success');
    if (id === 'branch')
      expect(
        scenes.flatMap((s) =>
          s.frames.flatMap((f) => (f.kind === 'query' ? [f.answer] : [])),
        ),
      ).toEqual([true, false]);
    if (id === 'repeat')
      expect(
        new Set(scenes[0]!.frames.flatMap((f) => f.loops.map((l) => l.index))),
      ).toEqual(new Set([1, 2, 3]));
  });
}
it('routes around the hole and stops on the next uncollected battery', () => {
  const level = awakeningLab[9]!,
    world = createWorld(level.world),
    route = nextRoute(world);
  expect(route.path.length).toBeGreaterThan(2);
  for (const p of route.path) expect(world.tiles[p.y]![p.x]).toBe('.');
  const gen = createWorld(awakeningLab[12]!.world);
  expect(nextRoute(gen).target).toMatchObject({ x: 2, y: 1 });
  expect(
    nextRoute({
      ...gen,
      items: gen.items.filter((i) => i.x !== 2),
      batteriesCollected: 1,
    }).target,
  ).toMatchObject({ x: 4, y: 2 });
});
it('requires one visual height for every tile', () => {
  const world = loopCanyon[3]!.world;
  expect(Array.isArray(parseWorld(world))).toBe(false);
  for (const heights of [[[1]], [[-1]], [[1.5]], [[9]]])
    expect(Array.isArray(parseWorld({ ...world, heights }))).toBe(true);
  const flat = { ...world, heights: undefined };
  expect(createWorld(world).tiles).toEqual(createWorld(flat).tiles);
});

it('keeps replayable examples distinct from every campaign and practice solution', () => {
  for (const level of [
    ...awakeningLab,
    ...loopCanyon,
    ...sensorGrove,
    ...practicePuzzles,
    ...automationFactory,
    ...factoryPractice,
    ...sensorGrove.map(grovePractice),
    ...groveReviews,
  ]) {
    const demo = demos[demoFor(level)];
    expect(demo.source, level.id).not.toBe(level.referenceSolution);
    for (const world of demo.worlds)
      expect(level.world, level.id).not.toMatchObject({
        map: world.map,
        goals: world.goals,
        robot: world.robot,
      });
  }
});

it('introduces the ring, turns and else when each new rule becomes playable', () => {
  expect(introducedDemo(awakeningLab[2]!)).toBe('wave');
  expect(introducedDemo(awakeningLab[3]!)).toBe('travel');
  expect(introducedDemo(sensorGrove[2]!)).toBe('branch');
  expect(introducedDemo(awakeningLab[7]!)).toBeUndefined();
});

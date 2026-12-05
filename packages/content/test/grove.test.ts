import { applyAction, createWorld, type WorldState } from '@codeforge/engine';
import { COMMANDS } from '@codeforge/runner';
import { describe, it, expect } from 'vitest';
import { levelSchema } from '../src/level';
import {
  sensorGrove,
  grovePractice,
  memorisedPlans,
} from '../src/sensor-grove';
import { prepare, simulateVariants } from '@codeforge/runner';
import { fromSource, toSource, blockCount } from '@codeforge/blocks';
describe('Sensor Grove', () => {
  for (const [i, level] of sensorGrove.entries())
    it(level.id + ' checks each world from a fresh start', () => {
      expect(levelSchema.parse(level)).toEqual(level);
      const worlds = level.variants!;
      const execute = (source: string) => {
        const p = prepare(source, {
          features: level.features,
          unlockedCommands: level.commands,
        });
        if (!p.ok) throw Error(JSON.stringify(p.errors));
        return simulateVariants(p, worlds);
      };
      const good = execute(level.referenceSolution);
      expect(good.variantResults?.map((r) => r.kind)).toEqual(
        worlds.map(() => 'success'),
      );
      expect(good.failedWorld).toBeUndefined();
      let serial = 0;
      const doc = fromSource(level.referenceSolution, () => String(++serial));
      if (!('doc' in doc)) throw Error(doc.unsupported);
      expect(toSource(doc.doc).source.trimEnd()).toBe(level.referenceSolution);
      expect(blockCount(doc.doc)).toBe(level.starTarget);
      expect(good.outcome).toMatchObject({
        kind: 'success',
        size: level.starTarget,
      });
      if (i)
        expect(level.starTarget).toBeLessThanOrEqual(
          sensorGrove[i - 1]!.starTarget * 1.5,
        );
      const bad = execute(memorisedPlans[i]!);
      expect(bad.failedWorld).toBe(2);
      expect(bad.variantResults).toHaveLength(bad.failedWorld!);
      expect(bad.frames.at(-1)!.worldNumber).toBe(bad.failedWorld);
      const practice = grovePractice(level);
      expect(levelSchema.parse(practice)).toEqual(practice);
      expect(practice.variants).toHaveLength(1);
      expect(practice.starTarget).toBeLessThan(level.starTarget);
      const p = prepare(practice.referenceSolution, {
        features: practice.features,
        unlockedCommands: practice.commands,
      });
      if (!p.ok) throw Error(JSON.stringify(p.errors));
      expect(simulateVariants(p, practice.variants!).outcome).toMatchObject({
        kind: 'success',
        size: practice.starTarget,
      });
    });
  it('validates every world and bounds the number of worlds', () => {
    const l = sensorGrove[0]!;
    expect(levelSchema.parse({ ...l, world: undefined }).world).toEqual(
      l.variants![0],
    );
    expect(
      levelSchema.safeParse({ ...l, world: undefined, variants: undefined })
        .success,
    ).toBe(false);
    for (const variants of [
      [],
      Array(5).fill(l.world),
      [l.world, { ...l.world, map: ['?'] }],
    ])
      expect(levelSchema.safeParse({ ...l, variants }).success).toBe(false);
    expect(levelSchema.safeParse({ ...l, variants: undefined }).success).toBe(
      true,
    );
  });
});

// Exhaust all shared action sequences, merging equivalent pairs of board states.
// A solved board stays solved while the second world continues playing.
it.each(sensorGrove.slice(1))(
  '$id requires observing the world, even if the child backtracks',
  (level) => {
    const worlds = level.variants!;
    const actions = COMMANDS.filter((c) => c.kind === 'action').filter((c) =>
      level.commands.includes(c.name),
    );
    const seen = new Set<string>();
    let queue: WorldState[][] = [worlds.map(createWorld)];
    for (
      let depth = 0;
      depth < Math.max(...worlds.map((w) => w.maxActions)) && queue.length;
      depth++
    ) {
      const next: WorldState[][] = [];
      for (const pair of queue)
        for (const c of actions) {
          const states = pair.map((s) => applyAction(s, c.mapping).state);
          if (states.some((s) => s.failure)) continue;
          expect(states.every((s) => s.status === 'success')).toBe(false);
          const key = JSON.stringify(
            states.map((s) => [
              s.robot,
              s.items,
              s.carrying,
              s.status,
              s.definition.goals.map(
                (g) =>
                  g.type === 'wave' &&
                  s.wavedAt.some((p) => p.x === g.x && p.y === g.y),
              ),
            ]),
          );
          if (!seen.has(key)) {
            seen.add(key);
            next.push(states);
          }
        }
      queue = next;
    }
  },
);

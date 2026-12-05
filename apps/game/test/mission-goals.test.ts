import { expect, it } from 'vitest';
import { awakeningLab, type LevelDefinition } from '@codeforge/content';
import { loopCanyon } from '@codeforge/content/loop-canyon';
import { checkGoals, createWorld, applyAction } from '@codeforge/engine';
import { prepare, simulate } from '@codeforge/runner';
import { goalCopy, missingGoal } from '../src/play/goals';

function run(level: LevelDefinition, source: string) {
  const program = prepare(source, {
    features: level.features,
    unlockedCommands: level.commands,
  });
  if (!program.ok) throw Error(JSON.stringify(program.errors));
  return simulate(program, level.world);
}

for (const level of [...awakeningLab, ...loopCanyon]) {
  it(
    level.id +
      ' explains unfinished goals and keeps a win even with extra instructions',
    () => {
      const trace = run(level, level.referenceSolution);
      const initial = createWorld(level.world);
      for (const state of [
        initial,
        ...trace.frames.map((frame) => frame.state),
      ]) {
        const checks = checkGoals(level.world, state);
        const pending = checks.find((c) => !c.met);
        expect(missingGoal(state)).toBe(
          pending && goalCopy(pending.goal).missing,
        );
        if (pending)
          expect(missingGoal(state)).toMatch(
            /^(?:Get to the light|Wave hello|Wave at the ring|Grab every battery|Put the box on stripes)\.$/,
          );
      }
      // Try every shorter action sequence, including stopping on an item before picking it up.
      const actions = trace.frames.flatMap((f) =>
        f.kind === 'action' ? [f.command + '()'] : [],
      );
      for (let end = 1; end < actions.length; end++) {
        const early = run(level, actions.slice(0, end).join('\n'));
        expect(early.outcome.kind).toBe('incomplete');
        expect(missingGoal(early.frames.at(-1)!.state)).toMatch(
          /^(?:Get to the light|Wave hello|Wave at the ring|Grab every battery|Put the box on stripes)\.$/,
        );
      }
      if (level.starterSource) {
        const buggy = run(level, level.starterSource);
        expect(buggy.outcome.kind).not.toBe('success');
        expect(missingGoal(buggy.frames.at(-1)!.state)).toMatch(
          /^(?:Get to the light|Wave hello|Wave at the ring|Grab every battery|Put the box on stripes)\.$/,
        );
      }
      if (level.commands.includes('pick_up')) {
        const empty = run(level, 'pick_up()');
        expect(empty.outcome.kind).toBe('world_failure');
        expect(missingGoal(empty.frames.at(-1)!.state)).toMatch(
          /^(?:Get to the light|Wave hello|Wave at the ring|Grab every battery|Put the box on stripes)\.$/,
        );
      }
      // A misplaced wave cannot substitute for a wave at the sign.
      if (
        level.world.goals.some((g) => g.type === 'wave' && g.x !== undefined)
      ) {
        const tooEarly = run(
          level,
          ['wave()', ...actions.filter((a) => a !== 'wave()')].join('\n'),
        );
        expect(tooEarly.outcome.kind).toBe('incomplete');
        expect(missingGoal(tooEarly.frames.at(-1)!.state)).toContain('ring');
      }
      if (level.boss) {
        const arrival = run(
          level,
          actions.filter((a) => a !== 'pick_up()' && a !== 'drop()').join('\n'),
        );
        const last = arrival.frames.at(-1)!.state;
        expect(
          checkGoals(level.world, last)
            .filter((g) => g.met)
            .map((g) => g.goal.type),
        ).toEqual(['reach', 'wave']);
        expect(missingGoal(last)).toContain('every battery');
      }
      if (level.world.goals.some((g) => g.type === 'deliver_all_crates')) {
        const held = trace.frames.find(
          (f) => f.state.carrying === 'crate',
        )!.state;
        const onPad = trace.frames.find(
          (f) =>
            f.state.carrying &&
            f.state.tiles[f.state.robot.y]?.[f.state.robot.x] === 'P',
        )!.state;
        expect(missingGoal(onPad)).toContain('stripes');
        const dropped = applyAction(held, 'drop').state;
        expect(
          checkGoals(level.world, dropped).find(
            (g) => g.goal.type === 'deliver_all_crates',
          )!.met,
        ).toBe(false);
      }
      const extra = Array.from(
        { length: level.blockLimit + 1 },
        () => actions[0],
      ).join('\n');
      const long = run(level, level.referenceSolution + '\n' + extra);
      expect(long.outcome).toMatchObject({
        kind: 'success',
        actionsUsed: actions.length,
      });
      if (long.outcome.kind === 'success')
        expect(long.outcome.size).toBeGreaterThan(level.blockLimit);
      expect(missingGoal(long.frames.at(-1)!.state)).toBeUndefined();
    },
  );
}

import { expect, it } from 'vitest';
import {
  atGoalTile,
  carrying,
  checkGoals,
  createWorld,
  onItem,
  pathClear,
  renderAscii,
  runActions,
  type Action,
  type FailureReason,
  type WorldDefinition,
} from '../src';
import { definition, freeze, start, step } from './helpers';
import { solutions } from './fixtures/solutions';

it.each(solutions)(
  '$name solves, rewinds and replays identically',
  ({ world, actions }) => {
    const d = definition(world);
    const result = runActions(d, freeze(actions));
    expect(result.outcome, renderAscii(result.states.at(-1)!)).toBe('success');
    expect(
      result.states
        .map((s) => renderAscii(freeze(s)))
        .filter((_, i) => i === 0 || i === actions.length),
    ).toMatchSnapshot();
    expect(result.events.map((e) => e.seq)).toEqual(
      result.events.map((_, i) => i + 1),
    );
    expect(result.events.at(-1)).toEqual({
      seq: result.events.length,
      type: 'level_complete',
      actionsUsed: actions.length,
    });
    expect(runActions(d, actions)).toEqual(result);
    for (const [i, a] of actions.entries())
      expect(step(result.states[i]!, a).state).toEqual(result.states[i + 1]);
  },
);
const failure = (
  reason: FailureReason,
  overrides: Partial<WorldDefinition>,
  actions: Action[],
) => ({ reason, overrides, actions });
it.each([
  failure('bumped_wall', { map: ['.#'] }, ['move_forward']),
  failure('left_the_map', { map: ['.'] }, ['move_forward']),
  failure('fell_in_hole', { map: ['.o'] }, ['move_forward']),
  failure('nothing_to_pick_up', {}, ['pick_up']),
  failure('hands_full', { map: ['.cc'] }, [
    'move_forward',
    'pick_up',
    'move_forward',
    'pick_up',
  ]),
  failure('nothing_to_drop', {}, ['drop']),
  failure('tile_occupied', { map: ['.cb'] }, [
    'move_forward',
    'pick_up',
    'move_forward',
    'drop',
  ]),
  failure('too_many_actions', { maxActions: 1 }, ['turn_right', 'wave']),
])('halts on $reason', ({ reason, overrides, actions }) => {
  const initial = start(overrides);
  const run = runActions(
    initial.definition,
    freeze([...actions, 'wave' as const]),
  );
  const last = freeze(run.states.at(-1)!);
  const expectedX: Record<FailureReason, number> = {
    bumped_wall: 0,
    left_the_map: 0,
    fell_in_hole: 1,
    nothing_to_pick_up: 0,
    hands_full: 2,
    nothing_to_drop: 0,
    tile_occupied: 2,
    too_many_actions: 0,
  };
  expect(last.robot).toEqual({
    x: expectedX[reason],
    y: 0,
    facing: reason === 'too_many_actions' ? 'S' : 'E',
  });
  expect(run).toMatchObject({
    outcome: 'failure',
    failure: reason,
    actionsUsed: actions.length,
  });
  expect(last).toMatchObject({ status: 'failure', failure: reason });
  expect(run.events.at(-1)).toEqual({
    type: 'failed',
    reason,
    at: { x: last.robot.x, y: last.robot.y },
    actionIndex: actions.length - 1,
    seq: run.events.length,
  });
  expect(step(last, 'turn_left')).toEqual({ state: last, events: [] });
});
it('moves in all four directions and turns both ways', () => {
  let s = start({
    map: ['...', '...', '...'],
    robot: { x: 1, y: 1, facing: 'N' },
  });
  for (const [facing, x, y] of [
    ['N', 1, 0],
    ['E', 2, 0],
    ['S', 2, 1],
    ['W', 1, 1],
  ] as const) {
    const from = { x: s.robot.x, y: s.robot.y };
    expect(pathClear(s)).toBe(true);
    const move = step(s, 'move_forward');
    s = move.state;
    expect(s.robot).toEqual({ x, y, facing });
    expect(move.events[0]).toMatchObject({ type: 'moved', from, to: { x, y } });
    s = step(s, 'turn_right').state;
  }
  const turn = step(s, 'turn_left');
  expect(turn.events[0]).toMatchObject({ type: 'turned', from: 'N', to: 'W' });
  expect(renderAscii(turn.state)).toBe('...\n.<.\n...');
  expect(pathClear(start({ map: ['.#'] }))).toBe(false);
});
it('collects a battery with full hands, drops on floor, then picks up the same crate', () => {
  let s = start({ map: ['.cbP'] });
  s = step(s, 'move_forward').state;
  expect(onItem(s, 'crate')).toBe(true);
  const pickup = step(s, 'pick_up');
  expect(pickup.events[0]).toMatchObject({
    type: 'picked_up',
    item: 'crate',
    at: { x: 1, y: 0 },
  });
  s = step(pickup.state, 'move_forward').state;
  expect(carrying(s)).toBe(true);
  expect(onItem(s, 'battery')).toBe(true);
  s = step(s, 'pick_up').state;
  expect(s.batteriesCollected).toBe(1);
  expect(onItem(s, 'battery')).toBe(false);
  const drop = step(s, 'drop');
  s = drop.state;
  expect(drop.events[0]).toMatchObject({
    type: 'dropped',
    item: 'crate',
    at: { x: 2, y: 0 },
  });
  expect(carrying(s)).toBe(false);
  expect(onItem(s, 'crate')).toBe(true);
  expect(carrying(step(s, 'pick_up').state)).toBe(true);
});
it('checks all goals on the same state and remembers earlier waves', () => {
  const d = start({
    goals: [
      { type: 'wave' },
      { type: 'wave', x: 1, y: 0 },
      { type: 'reach', x: 2, y: 0 },
    ],
  }).definition;
  const initial = freeze(createWorld(d));
  expect(atGoalTile(d, initial)).toBe(false);
  const run = runActions(
    d,
    freeze([
      'wave',
      'move_forward',
      'wave',
      'move_forward',
      'pick_up',
    ] as const),
  );
  expect(run).toMatchObject({ outcome: 'success', actionsUsed: 4 });
  expect(run.states).toHaveLength(5);
  expect(atGoalTile(d, freeze(run.states[2]!))).toBe(true);
  expect(checkGoals(d, freeze(run.states[1]!)).map((g) => g.met)).toEqual([
    true,
    false,
    false,
  ]);
  expect(checkGoals(d, freeze(run.states[4]!)).map((g) => g.met)).toEqual([
    true,
    true,
    true,
  ]);
  expect(run.states[4]?.wavedAt).toEqual([
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ]);
  expect(
    run.events.filter((e) => e.type === 'goal_met').map((e) => e.goalIndex),
  ).toEqual([0, 1, 2]);
  expect(run.events[0]).toEqual({ seq: 1, type: 'waved', at: { x: 0, y: 0 } });
  expect(step(run.states[4]!, 'move_forward').events).toEqual([]);
});
it('delivery requires every crate on a pad, including the crate in hand', () => {
  const s = start({ map: ['.cPcP'], goals: [{ type: 'deliver_all_crates' }] });
  const run = runActions(
    s.definition,
    freeze([
      'move_forward',
      'pick_up',
      'move_forward',
      'drop',
      'move_forward',
      'pick_up',
      'move_forward',
      'drop',
    ] as const),
  );
  expect(
    run.states.map((st) => checkGoals(s.definition, freeze(st))[0]?.met),
  ).toEqual([false, false, false, false, false, false, false, false, true]);
  expect(run.outcome).toBe('success');
});
it('empty and unfinished programs remain running', () => {
  const s = start();
  for (const actions of [[], ['turn_left']] as const) {
    const r = runActions(s.definition, freeze(actions));
    expect(r.outcome).toBe('incomplete');
    expect(r.states.at(-1)?.status).toBe('running');
    expect(r.states[0]).toEqual(s);
  }
});
it('names just the layers hidden by Bolt', () => {
  expect(renderAscii(start({ map: ['P'] }))).toBe('>\nBolt is on: pad');
  const before = start({ map: ['.b'] });
  expect(renderAscii(before)).toBe('>b');
  expect(renderAscii(step(before, 'move_forward').state)).toBe(
    '.>\nBolt is on: battery',
  );
});

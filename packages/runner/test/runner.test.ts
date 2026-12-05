import { expect, it } from 'vitest';
import { message } from '@codeforge/lang';
import type { FailureReason } from '@codeforge/engine';
import {
  COMMANDS,
  buildCommandTable,
  en,
  explain,
  feedbackText,
  prepare,
  simulate,
} from '../src';
import { batteryProgram, fixture, options, program, world } from './support';

it('builds host signatures for exactly the requested catalogue entries', () => {
  expect(COMMANDS).toHaveLength(11);
  expect(
    buildCommandTable(['missing', 'toString', 'move', 'move', 'at_goal']),
  ).toEqual({
    move: { kind: 'action', params: 0 },
    at_goal: { kind: 'query', params: 0 },
  });
  for (const command of COMMANDS)
    expect(en[command.messageKey].audience).toBe('player');
  for (const entry of Object.values(en)) {
    expect(entry.text.trim()).not.toBe('');
    expect(entry.text).not.toMatch(
      /\b(inputs?|arguments?|expressions?|tokens?|operands?)\b/iu,
    );
  }
});
it.each([
  [
    'if path_clear():\n    move()',
    'command_locked',
    'Bolt needs the Eye Sensor to use path_clear().',
  ],
  [
    'turn_right()',
    'command_locked',
    'Bolt needs the Motor Core to use turn_right().',
  ],
  ['moev()', 'unknown_command', "I don't know moev(). Did you mean move()?"],
  ['zzzzzz()', 'unknown_command', "I don't know zzzzzz()."],
  ['if move()', 'missing_colon', 'Add a : at the end of this line'],
] as const)('diagnoses %s', (source, code, copy) => {
  const result = prepare(source, {
    features: ['if'],
    unlockedCommands: ['move'],
  });
  if (result.ok) throw new Error('Expected a diagnostic');
  expect(result.errors).toHaveLength(1);
  expect(result.errors[0]?.code).toBe(code);
  expect(message(result.errors[0]!)).toBe(copy);
});
it('applies the feature unlocks independently', () => {
  expect(
    prepare('while path_clear():\n    pass', { ...options, features: [] }),
  ).toMatchObject({ ok: false, errors: [{ code: 'locked' }] });
});
it.each([
  ['corridor', 'for i in range(2):\n    move()', 2, 2],
  ['battery-hunt', batteryProgram, 6, 7],
  [
    'crate-delivery',
    `move()
if on_crate():
    pick_up()
if carrying_crate():
    for i in range(2):
        move()
drop()`,
    5,
    7,
  ],
] as const)('solves %s', (name, source, actions, size) => {
  const definition = fixture(name);
  const timeline = simulate(program(source), definition);
  expect(timeline.outcome).toEqual({
    kind: 'success',
    actionsUsed: actions,
    size,
  });
  expect(explain(timeline.outcome, definition).map(feedbackText)).toEqual([
    'You did it! Bolt used ' + size + ' blocks.',
  ]);
});
it('wins on the last move and never highlights the following line', () => {
  const timeline = simulate(
    program('if not at_goal():\n    move()\ndrop()'),
    world('..', [{ type: 'reach', x: 1, y: 0 }]),
  );
  expect(timeline.outcome).toEqual({
    kind: 'success',
    actionsUsed: 1,
    size: 3,
  });
  expect(timeline.frames.map((f) => f.kind)).toEqual([
    'statement',
    'query',
    'statement',
    'action',
    'end',
  ]);
  expect(timeline.frames.map((f) => f.span?.line)).toEqual([1, 1, 2, 2, 2]);
});
const failures: readonly [FailureReason, string, string, number?][] = [
  ['bumped_wall', '.#', 'move()'],
  ['left_the_map', '.', 'move()'],
  ['fell_in_hole', '.o', 'move()'],
  ['nothing_to_pick_up', '..', 'pick_up()'],
  ['nothing_to_drop', '..', 'drop()'],
  ['hands_full', '.cc', 'move()\npick_up()\nmove()\npick_up()'],
  ['tile_occupied', '.cb', 'move()\npick_up()\nmove()\ndrop()'],
  ['too_many_actions', '..', 'turn_left()\nturn_right()', 1],
];
it.each(failures)(
  'highlights the exact command for %s',
  (reason, row, actions, limit) => {
    const definition = world(row, undefined, limit);
    const lines = actions.split('\n');
    const line = lines.length + 1;
    const span = {
      line,
      column: 5,
      endLine: line,
      endColumn: 5 + lines.at(-1)!.length,
    };
    const source =
      'if True:\n' + lines.map((s) => '    ' + s).join('\n') + '\nwave()';
    const timeline = simulate(program(source), definition);
    expect(timeline.outcome).toEqual({
      kind: 'world_failure',
      reason,
      span,
      actionsUsed: lines.length,
    });
    expect(timeline.frames.at(-2)).toMatchObject({
      kind: 'action',
      span,
      state: { failure: reason },
    });
    expect(timeline.frames.at(-1)).toMatchObject({ kind: 'end', span });
    const feedback = explain(timeline.outcome, definition);
    expect(feedback).toEqual([{ messageKey: reason, params: { line }, span }]);
    expect(feedbackText(feedback[0]!)).toContain('Line ' + line + ':');
  },
);
it('preserves unmet goal order and identifies individual marked tiles', () => {
  const goals = [
    { type: 'wave', x: 2, y: 0 },
    { type: 'wave' },
    { type: 'reach', x: 1, y: 0 },
    { type: 'collect_all_batteries' },
    { type: 'deliver_all_crates' },
  ] as const;
  const definition = world('.bcP', goals);
  const before = simulate(program(''), definition);
  expect(before.frames).toHaveLength(1);
  expect(before.frames[0]).not.toHaveProperty('span');
  expect(before.trail).toEqual([{ x: 0, y: 0, frameIndex: 0 }]);
  expect(
    explain(before.outcome, definition).map((f) => [
      f.messageKey,
      f.params.goalIndex,
    ]),
  ).toEqual([
    ['wave_at', 0],
    ['wave', 1],
    ['reach', 2],
    ['collect_all_batteries', 3],
    ['deliver_all_crates', 4],
  ]);
  const after = simulate(program('wave()\nmove()\npick_up()'), definition);
  expect(after.outcome).toEqual({
    kind: 'incomplete',
    actionsUsed: 3,
    unmetGoals: [goals[0], goals[4]],
  });
  expect(explain(after.outcome, definition).map(feedbackText)).toEqual([
    'Bolt hasn’t waved on the marked tile. Look for the hand sign.',
    'A box is away from the stripes. Look for the striped tile.',
  ]);
});
it('ties runtime feedback to the error span and hides developer diagnostics', () => {
  const definition = world();
  const p = program('pass\nx = 1 // 0');
  const timeline = simulate(p, definition);
  expect(timeline.outcome).toMatchObject({
    kind: 'runtime_error',
    error: { code: 'zero_division' },
  });
  const feedback = explain(timeline.outcome, definition);
  expect(feedback[0]?.span).toEqual(timeline.frames.at(-1)?.span);
  expect(feedback.map(feedbackText)).toEqual([
    "Line 2: You can't divide by 0. Try another number.",
  ]);
  const invalidSettings = simulate(p, definition, { maxSteps: -1 });
  expect(
    explain(invalidSettings.outcome, definition).map(feedbackText),
  ).toEqual(['Line 1: Bolt needs help. Ask a grown-up.']);
  expect(
    explain(simulate(program('wave()'), definition).outcome, definition).map(
      feedbackText,
    ),
  ).toEqual(['You did it! Bolt used 1 block.']);
});

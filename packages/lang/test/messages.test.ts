import { expect, it } from 'vitest';
import { check, en, message, parse } from '../src';
import { commands, program, read } from './support';

it('publishes a nonempty player message for every documented player key', () => {
  const guide = read('../../../docs/design/forgescript.md');
  const documented = [
    ...guide.matchAll(/^\|\s*`\w+`\s*\|\s*`(\w+)`\s*\|/gmu),
  ].map((match) => match[1]);
  expect(new Set(documented)).toEqual(new Set(Object.keys(en)));
  for (const [key, entry] of Object.entries(en)) {
    expect(entry.audience).toBe(
      ['bad_input', 'query_reply'].includes(key) ? 'developer' : 'player',
    );
    expect(entry.text.trim(), key).not.toBe('');
  }
});

it('keeps developer vocabulary out of player templates', () => {
  for (const entry of Object.values(en))
    if (entry.audience === 'player')
      expect(entry.text).not.toMatch(
        /\b(inputs?|arguments?|expressions?|tokens?|operands?)\b/iu,
      );
});

it.each([
  ['emit()', 'Put 1 number in the brackets of emit().'],
  ['pair()', 'Put 2 numbers in the brackets of pair().'],
  ['x = move()', 'move() is an action. Give it its own line.'],
  ['zzzzzz()', "I don't know zzzzzz()."],
  ['token()', 'Try a different word on this line.'],
])('offers a usable correction for %s', (source, expected) => {
  const [error] = check(program(source), { commands });
  expect(message(error!)).toBe(expected);
});

it('gives a locked host call its own diagnostic at the call span', () => {
  const errors = check(program('if path_clear():\n    pass'), {
    commands,
    lockedCommands: new Map([['path_clear', 'Eye Sensor']]),
  });
  expect(errors).toHaveLength(1);
  expect(errors[0]).toMatchObject({
    code: 'command_locked',
    span: { line: 1, column: 4, endLine: 1, endColumn: 16 },
  });
  expect(message(errors[0]!)).toBe(
    'Bolt needs the Eye Sensor to use path_clear().',
  );
});

it('points generic syntax feedback at the word on the line', () => {
  const [error] = parse('for i inside range(3):').errors;
  expect(message(error!)).toBe(
    "Something on this line doesn't look right near inside.",
  );
  expect(message(parse('for i').errors[0]!)).toBe(
    'This line needs another part.',
  );
});

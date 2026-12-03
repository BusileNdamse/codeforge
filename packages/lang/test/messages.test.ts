import { expect, it } from 'vitest';
import { check, en, message } from '../src';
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
  const [error] = check(program(source!), { commands });
  expect(message(error!)).toBe(expected);
});

import { expect, it } from 'vitest';
import { en } from '../src';
import { read } from './support';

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

import { expect, it } from 'vitest';
import { writtenDate } from '../src/lib/writtenDate';
it('writes a local calendar date with a named month, with English fallback', () => {
  const date = new Date(2026, 11, 4);
  expect(writtenDate(date, 'en-US')).toBe('4 December 2026');
  expect(writtenDate(date, 'fr')).toBe('4 décembre 2026');
  expect(writtenDate(date, 'invalid_locale')).toBe('4 December 2026');
});

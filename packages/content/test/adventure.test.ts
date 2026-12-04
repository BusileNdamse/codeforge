import { it, expect } from 'vitest';
import {
  discoveryMessages,
  discoveries,
  brainParts,
  awakeningLab,
  themes,
} from '../src';
it('each discovery has a real mission and one or two short sentences', () => {
  for (const [id, [art, title, key]] of Object.entries(discoveries)) {
    expect(awakeningLab.some((level) => level.id === id)).toBe(true);
    expect(art.length * title.length).toBeGreaterThan(0);
    const sentences = discoveryMessages[key].match(/[^.!?]+[.!?]/g) ?? [];
    expect(sentences.length).toBeGreaterThan(0);
    expect(sentences.length).toBeLessThanOrEqual(2);
    expect(sentences.every((s) => s.trim().split(/\s+/).length <= 15)).toBe(
      true,
    );
  }
  expect(brainParts).toHaveLength(7);
  for (const theme of Object.values(themes)) {
    expect(theme.roots).toHaveLength(8);
    expect(Math.min(...theme.roots)).toBeGreaterThanOrEqual(250);
  }
});

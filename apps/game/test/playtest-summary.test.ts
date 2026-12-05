import { it, expect } from 'vitest';
import { playerSummary } from '../src/playtest/summary';
import type { Saves } from '../src/save/saves';
import goals from '../src/i18n/english/Goals.json';

it('shares only the selected nickname, retains feedback and trims the oldest attempts first', () => {
  const id = 'private-id';
  const other = 'other-id';
  const data: Awaited<ReturnType<Saves['results']>> = {
    profiles: [
      {
        id,
        nickname: 'Bright Fox',
        colour: 'blue',
        createdAt: 0,
        lastPlayedAt: 0,
      },
      {
        id: other,
        nickname: 'Hidden Owl',
        colour: 'red',
        createdAt: 0,
        lastPlayedAt: 0,
      },
    ],
    progress: [],
    skillsChecks: [],
    reflections: [
      {
        profileId: id,
        data: [{ levelId: 'lab-04', at: 20, face: 'okay', tricky: 'turning' }],
      },
    ],
    reviews: [],
    mastery: [],
    sessions: [
      {
        id: 'secret-session',
        profileId: id,
        start: 0,
        end: 20000,
        activeMs: 7000,
      },
    ],
    feedback: [
      {
        id: 'secret-note',
        profileId: id,
        at: 21,
        levelId: 'lab-01',
        build: 'secret-build',
        face: 4,
        text: 'I liked the lights.',
      },
    ],
    attempts: Array.from({ length: 20 }, (_, i) => ({
      profileId: id,
      levelId: 'visit-' + i,
      at: i,
      outcome: 'incomplete' as const,
      hintsUsed: i % 2,
      size: 2,
      reason: goals.missingReach,
    })),
  };
  let text = playerSummary(data, id);
  expect(text).toContain('0 min 7 sec active');
  expect(text).toContain('visit-5 ·');
  expect(text).not.toContain('visit-4 ·');
  expect(text).toContain('4/5 · I liked the lights.');
  expect(text).toContain('lab-04 · okay · turning');
  expect(text).toContain('visit-19 · Not finished · hints: 1');
  data.feedback[0]!.text = 'Long comment. '.repeat(20);
  data.feedback.push(
    { ...data.feedback[0]!, at: 22 },
    { ...data.feedback[0]!, at: 23 },
    { ...data.feedback[0]!, at: 24 },
  );
  text = playerSummary(data, id);
  expect(text.length).toBeLessThanOrEqual(2000);
  expect(text).toContain('visit-19');
  expect(text).not.toContain('visit-5 ·');
  expect(text).not.toMatch(/secret|private-id|other-id|Hidden Owl/);
  data.attempts.push({
    profileId: id,
    levelId: 'old-save',
    at: 99,
    outcome: 'world_failure',
    hintsUsed: null,
    size: null,
  });
  expect(playerSummary(data, id)).toContain(
    'old-save · Stopped on the board · hints: Not recorded · Not recorded',
  );
});

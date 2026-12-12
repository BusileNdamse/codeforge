import { expect, it } from 'vitest';
import { recordings, recordMistake } from '../e2e/fixtures/mistake-runs';
import { classify, observe, type MistakeKind } from '../src/play/mistake';
import { appearance, newCompanion } from '@codeforge/content';
for (const key of Object.keys(recordings) as MistakeKind[]) {
  it('explains the recorded ' + key + ' run', () => {
    const { picture, run, ref, level } = recordMistake(key);
    expect(run.outcome.kind).not.toBe('success');
    expect(ref.outcome.kind).toBe('success');
    expect(classify(ref, ref, level.referenceSolution)).toBeUndefined();
    expect(picture?.kind).toBe(key);
    if (key === 'turn') expect(picture?.turn).toBe('turn_left');
    if (key === 'hole') {
      expect(picture?.target).toEqual({ x: 2, y: 2 });
      expect(picture?.path).not.toContainEqual({ x: 2, y: 2 });
    }
    if (key === 'sensor')
      expect(picture).toMatchObject({
        world: 2,
        sensor: { command: 'path_clear', answer: true },
      });
    if (key === 'while')
      expect(picture?.sensor).toMatchObject({
        command: 'at_goal',
        answer: false,
      });
    if (key === 'repeatCount')
      expect(picture?.marks?.map((m) => m.number)).toEqual([1, 2, 3, 4]);
    if (key === 'repeatBody')
      expect(picture?.blocks).toEqual(['move_forward', 'pick_up']);
  });
}
it('counts edited observations and resets on a different failure', () => {
  const a = recordMistake('short'),
    b = recordMistake('hole');
  const first = observe(undefined, a.source, a.picture);
  expect(first.picture).toBeUndefined();
  expect(observe(first, a.source, a.picture)).toBe(first);
  expect(observe(first, 'move()', a.picture).picture).toEqual(a.picture);
  expect(observe(first, b.source, b.picture).count).toBe(1);
});
it('derives permanent upgrades only from actual boss clears', () => {
  const c = newCompanion();
  expect(appearance(c).core).toBeUndefined();
  const wins = ['lab-boss', 'can-boss', 'grove-boss', 'factory-boss'].map(
    (levelId) => ({
      levelId,
      bestStars: 1,
    }),
  );
  expect(appearance(c, undefined, wins)).toMatchObject({
    core: true,
    springs: true,
    lens: true,
    toolArm: true,
    toolOpen: false,
  });
});

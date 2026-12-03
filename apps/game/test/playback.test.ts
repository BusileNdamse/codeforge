import { describe, it, expect } from 'vitest';
import { prepare, simulate, COMMANDS } from '@codeforge/runner';
import { worldSchema } from '@codeforge/engine';
import {
  initialPlayback,
  playback,
  frameDuration,
  speeds,
  type Control,
} from '../src/play/playback';
const corridor = worldSchema.parse({
  schemaVersion: 1,
  map: ['...'],
  robot: { x: 0, y: 0, facing: 'E' },
  goals: [{ type: 'reach', x: 2, y: 0 }],
});
function run(source: string, world = corridor) {
  const p = prepare(source, {
    unlockedCommands: COMMANDS.map((c) => c.name),
    features: [
      'if',
      'for',
      'while',
      'boolean',
      'variables',
      'arithmetic',
      'def',
    ],
  });
  if (!p.ok) throw new Error(JSON.stringify(p.errors));
  return simulate(p, world);
}
describe('playback', () => {
  const { frames } = run('if path_clear():\n    move()\nmove()');
  const reduce = (...actions: Control[]) =>
    actions.reduce((s, a) => playback(s, a, frames), initialPlayback);
  it('steps past sensors and actions, in both directions', () => {
    const forward = { type: 'STEP_FORWARD' } as const,
      back = { type: 'STEP_BACK' } as const;
    const positions = [forward, forward, forward, back, back, back, back];
    let state = initialPlayback;
    expect(
      positions.map((a) => {
        state = playback(state, a, frames);
        return state.frameIndex;
      }),
    ).toEqual([2, 4, 6, 4, 2, 0, 0]);
  });
  it('advances only when playing, pauses, clamps seeks and restarts', () => {
    expect(reduce({ type: 'ADVANCE' })).toEqual(initialPlayback);
    expect(
      reduce({ type: 'SEEK', index: 5 }, { type: 'PLAY' }, { type: 'ADVANCE' }),
    ).toMatchObject({ status: 'finished', frameIndex: 6 });
    expect(
      reduce(
        { type: 'PLAY' },
        { type: 'ADVANCE' },
        { type: 'PAUSE' },
        { type: 'ADVANCE' },
      ),
    ).toMatchObject({ status: 'paused', frameIndex: 1 });
    expect(reduce({ type: 'SEEK', index: -5 })).toMatchObject({
      frameIndex: 0,
      status: 'paused',
    });
    expect(reduce({ type: 'SEEK', index: 99 })).toMatchObject({
      status: 'finished',
      frameIndex: 6,
    });
    expect(reduce({ type: 'SEEK', index: 99 }, { type: 'PLAY' })).toMatchObject(
      { status: 'playing', frameIndex: 0 },
    );
    expect(reduce({ type: 'SET_SPEED', speed: 2 }, { type: 'RESET' })).toEqual({
      ...initialPlayback,
      speed: 2,
    });
    expect(playback(initialPlayback, { type: 'PLAY' }, [])).toEqual(
      initialPlayback,
    );
    expect(
      playback(initialPlayback, { type: 'PLAY' }, run('').frames).status,
    ).toBe('finished');
  });
  it('sets each action duration, scales it, and gives failures precedence', () => {
    const world = worldSchema.parse({
      schemaVersion: 1,
      map: ['.c...'],
      robot: { x: 0, y: 0, facing: 'E' },
      goals: [{ type: 'reach', x: 4, y: 0 }],
    });
    const t = run(
      'if path_clear():\n    move()\npick_up()\nturn_left()\nturn_right()\ndrop()\nwave()\ndrop()',
      world,
    );
    for (const speed of speeds)
      expect(
        t.frames
          .filter((f) => f.kind !== 'statement')
          .map((f) => frameDuration(f, speed)),
      ).toEqual(
        [200, 400, 300, 250, 250, 300, 600, 800, 0].map((d) => d / speed),
      );
    expect(frameDuration(t.frames[0]!, 1)).toBe(0);
  });
});

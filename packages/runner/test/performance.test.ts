import { performance } from 'node:perf_hooks';
import { stdout } from 'node:process';
import { expect, it } from 'vitest';
import { simulate } from '../src';
import { program, world } from './support';
it('records 10,000 statement steps, including sensor reads, in under 150 ms', () => {
  const p = program('while path_clear():\n    pass');
  const definition = world();
  const start = performance.now();
  const timeline = simulate(p, definition, { maxSteps: 10000 });
  const elapsed = performance.now() - start;
  expect(timeline.outcome).toMatchObject({
    kind: 'runtime_error',
    error: { code: 'too_many_steps' },
  });
  expect(timeline.frames.filter((f) => f.kind === 'statement')).toHaveLength(
    10000,
  );
  expect(timeline.frames).toHaveLength(15001);
  stdout.write(
    'Runner: 10,000 steps, 15,001 frames in ' + elapsed.toFixed(2) + ' ms\n',
  );
  expect(elapsed).toBeLessThan(150);
});

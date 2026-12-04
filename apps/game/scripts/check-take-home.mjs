import { URL } from 'node:url';
import console from 'node:console';
import { createServer } from 'vite';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
const folder = await mkdtemp(join(tmpdir(), 'bolt-lab-'));
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
});
try {
  const { takeHome } = await server.ssrLoadModule('/src/adventure/takeHome.ts');
  const { awakeningLab } = await server.ssrLoadModule(
    '/@fs/' +
      new URL('../../../packages/content/src/index.ts', import.meta.url)
        .pathname,
  );
  const bosses = awakeningLab.filter((l) => l.boss);
  assert.ok(bosses.length);
  const file = join(folder, 'bolt_lab.py');
  for (const source of [
    ...bosses.map((l) => l.referenceSolution),
    'turn_left()\nmove()',
  ]) {
    await writeFile(file, takeHome(source));
    execFileSync('python3', ['-m', 'py_compile', file]);
    const run = spawnSync('python3', [file, '--text'], { encoding: 'utf8' });
    assert.ifError(run.error);
    console.log(run.stdout);
    const wall = source === 'turn_left()\nmove()';
    assert.equal(run.status, wall ? 1 : 0);
    assert.ok(
      run.stdout.includes(
        wall
          ? "Line 2: A wall blocked Bolt's way! Check which way Bolt is facing."
          : 'Bolt reached the generator! Power restored.',
      ),
    );
  }
} finally {
  await server.close();
  await rm(folder, { recursive: true, force: true });
}

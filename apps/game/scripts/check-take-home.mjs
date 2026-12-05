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
  const { regions } = await server.ssrLoadModule(
    '/@fs/' +
      new URL('../../../packages/content/src/index.ts', import.meta.url)
        .pathname,
  );
  for (const levels of Object.values(regions)) {
    const boss = levels.find((l) => l.boss);
    assert.ok(boss);
    const canyon = boss.region === 'loop-canyon';
    const file = join(folder, canyon ? 'bolt_canyon.py' : 'bolt_lab.py');
    for (const win of [true, false]) {
      const source = win ? boss.referenceSolution : 'turn_left()\nmove()';
      const program = takeHome(source, boss);
      const [heading] = program.split('\n', 1);
      // The first comment is shown to families when they open the exported file.
      assert.match(heading, /^# CodeForge .* · \d{1,2} [^\s]+ \d{4}$/u);
      await writeFile(file, program);
      execFileSync('python3', ['-m', 'py_compile', file]);
      const run = spawnSync('python3', [file, '--text'], { encoding: 'utf8' });
      assert.ifError(run.error);
      console.log(run.stdout);
      assert.equal(run.status, win ? 0 : 1);
      assert.ok(
        run.stdout.includes(
          win
            ? canyon
              ? 'The Loop Line is running. All aboard!'
              : 'Bolt reached the generator! Power restored.'
            : "Line 2: A wall blocked Bolt's way! Check which way Bolt is facing.",
        ),
      );
    }
  }
} finally {
  await server.close();
  await rm(folder, { recursive: true, force: true });
}

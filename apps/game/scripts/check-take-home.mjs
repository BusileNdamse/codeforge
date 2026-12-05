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
  const { groveKit } = await server.ssrLoadModule('/src/grove/takeHome.ts');
  const loadPackage = (name, file) =>
    server.ssrLoadModule(
      '/@fs/' +
        new URL('../../../packages/' + name + '/src/' + file, import.meta.url)
          .pathname,
    );
  const { sensorGrove, memorisedPlans, unseenGrove } = await loadPackage(
    'content',
    'sensor-grove.ts',
  );
  const { prepare, simulate } = await loadPackage('runner', 'index.ts');
  const groveFile = join(folder, 'bolt_grove.py');
  await writeFile(groveFile, groveKit());
  execFileSync('python3', ['-m', 'py_compile', groveFile]);
  const textRun = execFileSync('python3', [groveFile, '--text'], {
    encoding: 'utf8',
  });
  assert.equal(
    textRun.split('World solved!').length - 1,
    sensorGrove.reduce((n, l) => n + l.variants.length, 1),
  );
  let traces = 0;
  for (const sources of [
    sensorGrove.map((l) => l.referenceSolution),
    memorisedPlans,
    sensorGrove.map(
      () =>
        'if not carrying_crate():\n    if not on_crate():\n        while not at_goal():\n            move()',
    ),
  ]) {
    await writeFile(groveFile, groveKit(sources));
    const run = spawnSync('python3', [groveFile, '--trace'], {
      encoding: 'utf8',
    });
    assert.ifError(run.error);
    const actual = JSON.parse(run.stdout);
    const expected = sensorGrove.flatMap((l, i) => {
      const prepared = prepare(sources[i], {
        features: ['if', 'while', 'boolean', 'for'],
        unlockedCommands: [
          'move',
          'turn_left',
          'turn_right',
          'wave',
          'drop',
          'pick_up',
          'path_clear',
          'on_battery',
          'on_crate',
          'carrying_crate',
          'at_goal',
        ],
      });
      assert.ok(prepared.ok);
      return (l.boss ? [...l.variants, unseenGrove] : l.variants).map(
        (world) => {
          const t = simulate(prepared, world, { runToEnd: true });
          return {
            trace: t.frames.flatMap((f) =>
              f.kind === 'action'
                ? [
                    [
                      f.command,
                      f.state.robot.x,
                      f.state.robot.y,
                      f.state.robot.facing,
                    ],
                  ]
                : f.kind === 'query'
                  ? [[f.command, f.answer]]
                  : [],
            ),
            outcome:
              t.outcome.kind === 'world_failure'
                ? t.outcome.reason
                : t.outcome.kind,
          };
        },
      );
    });
    assert.equal(
      run.status,
      expected.every((r) => r.outcome === 'success') ? 0 : 1,
    );
    assert.deepEqual(actual, expected);
    traces += expected.length;
  }
  console.log(
    'CPython matched ' +
      traces +
      ' Grove world traces, including sensor answers and action poses.',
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

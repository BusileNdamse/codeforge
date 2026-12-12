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
  const { factoryKit } = await server.ssrLoadModule('/src/factory/takeHome.ts');
  const factoryFile = join(folder, 'bolt_factory.py');
  await writeFile(factoryFile, factoryKit());
  execFileSync('python3', ['-m', 'py_compile', factoryFile]);
  const factoryText = execFileSync('python3', [factoryFile, '--text'], {
    encoding: 'utf8',
  });

  const { automationFactory } = await loadPackage(
    'content',
    'automation-factory.ts',
  );
  const factoryTrace = JSON.parse(
    execFileSync('python3', [factoryFile, '--trace'], { encoding: 'utf8' }),
  );
  assert.equal(automationFactory.length, 13);
  assert.equal(
    factoryText.split('World solved!').length - 1,
    automationFactory.reduce((n, l) => n + (l.variants?.length ?? 1), 0),
  );
  const tracesByJob = automationFactory.flatMap((l) => {
    const p = prepare(l.referenceSolution, {
      features: l.features,
      unlockedCommands: l.commands,
    });
    assert.ok(p.ok);
    return (l.variants ?? [l.world]).map((world) =>
      simulate(p, world, { runToEnd: true }).frames.flatMap((f) =>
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
    );
  });
  assert.deepEqual(
    factoryTrace.map((world) => world.trace),
    tracesByJob,
  );
  const wrong = automationFactory.find((l) => l.id === 'factory-12');
  assert.ok(wrong.starterSource);
  await writeFile(
    factoryFile,
    factoryKit(
      automationFactory.map((l) =>
        l === wrong ? wrong.starterSource : l.referenceSolution,
      ),
    ),
  );
  const check = spawnSync(
    'python3',
    [factoryFile, '--trace', '--level', wrong.id],
    { encoding: 'utf8' },
  );
  assert.equal(check.status, 1);
  const [broken] = JSON.parse(check.stdout);
  const bad = prepare(wrong.starterSource, {
    features: wrong.features,
    unlockedCommands: wrong.commands,
  });
  assert.ok(bad.ok);
  const stopped = simulate(bad, wrong.world, { runToEnd: true });
  assert.equal(broken.outcome, stopped.outcome.kind);
  assert.deepEqual(
    broken.trace,
    stopped.frames.flatMap((f) =>
      f.kind === 'action'
        ? [[f.command, f.state.robot.x, f.state.robot.y, f.state.robot.facing]]
        : [],
    ),
  );
  console.log(
    'CPython matched all ' +
      factoryTrace.length +
      ' Factory worlds and the wrong-number repair.',
  );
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

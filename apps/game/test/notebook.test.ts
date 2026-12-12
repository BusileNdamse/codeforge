import { it, expect } from 'vitest';
import {
  automationFactory,
  factoryPractice,
  factoryReviews,
} from '@codeforge/content/automation-factory';
import { prepare } from '@codeforge/runner';
import { simulateNotebook } from '../src/play/notebook';
for (const l of [...automationFactory, ...factoryPractice, ...factoryReviews])
  it(l.id + ' uses its notebook and earns the block star', () => {
    const run = (s: string) => {
      const p = prepare(s, {
        features: l.features,
        unlockedCommands: l.commands,
      });
      if (!p.ok) throw Error(JSON.stringify(p.errors));
      return simulateNotebook(p, l);
    };
    const reference = run(l.referenceSolution);
    expect(reference.outcome).toMatchObject({
      kind: 'success',
      size: l.starTarget,
    });
    if (l.starterSource)
      expect(run(l.starterSource).outcome.kind).not.toBe('success');
    if (l.order >= 5) {
      const flat = reference.frames
        .flatMap((f) =>
          f.kind === 'action' && (f.worldNumber ?? 1) === 1
            ? [f.command + '()']
            : [],
        )
        .join('\n');
      expect(run(flat).outcome.kind).not.toBe('success');
      return;
    }
    const plan = l.referenceSolution
        .split('\n')
        .filter((s) => !s.startsWith('def ')),
      name = l.notebook!.names[0]!;
    const first = plan.findIndex((s) => !s.startsWith('    '));
    const unrolled = plan
      .slice(first)
      .flatMap((s) =>
        s.trim() === name + '()'
          ? plan
              .slice(0, first)
              .map(
                (action) =>
                  s.slice(0, s.length - s.trimStart().length) + action.trim(),
              )
          : [s],
      )
      .join('\n');
    expect(run(unrolled).outcome.kind).not.toBe('success');
  });

it('allows reuse inside a second named block and counts the wrapper once', () => {
  const level = automationFactory[1]!,
    source = level.referenceSolution.replace(
      '\nhop()\nturn_right()\nhop()',
      '\ndef load_both():\n    hop()\n    turn_right()\n    hop()\nload_both()',
    );
  const p = prepare(source, {
    features: level.features,
    unlockedCommands: level.commands,
  });
  if (!p.ok) throw Error(JSON.stringify(p.errors));
  expect(simulateNotebook(p, level).outcome).toMatchObject({
    kind: 'success',
    size: level.starTarget + 1,
  });
});

it('lets a child choose or type the name of the conveyor dance', () => {
  const level = automationFactory[0]!;
  for (const name of [...level.notebook!.names, 'my_move2']) {
    const p = prepare(level.referenceSolution.replaceAll('dance', name), {
      features: level.features,
      unlockedCommands: level.commands,
    });
    if (!p.ok) throw Error(JSON.stringify(p.errors));
    expect(simulateNotebook(p, level).outcome.kind).toBe('success');
  }
});

it('offers illustrated naming choices and the right controls in every Factory job', () => {
  for (const level of [
    ...automationFactory,
    ...factoryPractice,
    ...factoryReviews,
  ]) {
    const { names, chunk } = level.notebook!;
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(3);
    expect(names.length).toBeLessThanOrEqual(6);
    expect(chunk.length).toBeGreaterThan(0);
    expect(level.ui.controls).toEqual(
      level.order === 1
        ? ['go', 'undo', 'step', 'speed', 'reset']
        : ['go', 'undo', 'step', 'predict', 'speed', 'reset'],
    );
  }
});

it('requires the slot even when a fixed number reaches the signal', () => {
  const job = automationFactory[9]!;
  const fixed = job.referenceSolution.replace('range(steps)', 'range(3)');
  const p = prepare(fixed, {
    features: job.features,
    unlockedCommands: job.commands,
  });
  if (!p.ok) throw Error(JSON.stringify(p.errors));
  expect(simulateNotebook(p, job).outcome.kind).toBe('incomplete');
});

it('requires the slot-controlled repeat to do the walking', () => {
  const level = automationFactory[9]!;
  const decoy = level.referenceSolution.replace(
    '        move()',
    '        wave()\n    move()\n    move()\n    move()',
  );
  const p = prepare(decoy, {
    features: level.features,
    unlockedCommands: level.commands,
  });
  if (!p.ok) throw Error(JSON.stringify(p.errors));
  expect(simulateNotebook(p, level).outcome.kind).toBe('incomplete');
});

it('keeps every practice reference at least two blocks shorter than its mission', () => {
  for (const job of factoryPractice) {
    const campaign = automationFactory.find((l) => l.order === job.order)!;
    expect(job.starTarget, job.id).toBeLessThanOrEqual(campaign.starTarget - 2);
  }
  const parts = factoryPractice.filter((job) => job.order === 13);
  expect(parts.map((job) => job.starTarget)).toEqual([4, 6]);
  for (const job of parts) {
    const attempts = [
      job.referenceSolution.replace('range(steps)', 'range(2)'),
    ];
    if (job.notebook!.uses === 2)
      attempts.push(
        job.referenceSolution.replace('walk(1)\nwalk(2)', 'walk(3)'),
      );
    else
      attempts.push(
        job.referenceSolution.replace(
          'walk(2)\ninspect()',
          'walk(2)\nif on_battery():\n    pick_up()',
        ),
      );
    for (const source of attempts) {
      const p = prepare(source, {
        features: job.features,
        unlockedCommands: job.commands,
      });
      if (!p.ok) throw Error(JSON.stringify(p.errors));
      expect(simulateNotebook(p, job).outcome.kind, source).not.toBe('success');
    }
  }
});

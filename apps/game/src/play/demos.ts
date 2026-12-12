import type { Goal, WorldDefinition } from '@codeforge/engine';
import { createWorld } from '@codeforge/engine';
import type { LevelDefinition } from '@codeforge/content';
import { prepare, simulate } from '@codeforge/runner';
import factory from '../i18n/english/Factory.json';
import grove from '../i18n/english/Grove.json';
import copy from '../i18n/english/Play.json';

function board(map: string[], goals: Goal[]): WorldDefinition {
  return {
    schemaVersion: 1,
    maxActions: 40,
    map,
    robot: { x: 0, y: 0, facing: 'E' },
    goals,
  };
}
const reach = (x: number, y: number): Goal => ({ type: 'reach', x, y });
export const demos = {
  twoBlocks: {
    first: 'factory-05',
    line: factory.twoDemo,
    worlds: [board(['..', '..'], [reach(1, 1)])],
    source:
      'def roll():\n    move()\ndef bend():\n    turn_right()\nroll()\nbend()\nroll()',
  },
  decisionBlock: {
    first: 'factory-07',
    line: factory.decisionDemo,
    worlds: [
      board(['..'], [reach(1, 0)]),
      board(['.b.', '##.'], [{ type: 'collect_all_batteries' }]),
    ],
    source:
      'def look():\n    if on_battery():\n        pick_up()\nmove()\nlook()\nwave()',
  },
  numberBlock: {
    first: 'factory-10',
    line: factory.numberDemo,
    worlds: [board(['..', '..', '..'], [reach(0, 2)])],
    source:
      'def glide(times):\n    for i in range(times):\n        move()\nturn_right()\nglide(2)',
  },
  notebook: {
    first: 'factory-01',
    line: factory.learn,
    worlds: [board(['....', '#..#'], [reach(2, 0)])],
    source: 'def hop():\n    move()\n    wave()\nhop()\nhop()',
  },
  wave: {
    first: 'lab-01',
    line: copy.ring,
    worlds: [board(['..', '..'], [{ type: 'wave', x: 1, y: 0 }])],
    source: 'move()\nwave()',
  },
  travel: {
    first: 'lab-02',
    line: copy.watch,
    worlds: [board(['..', '..'], [reach(1, 1)])],
    source: 'turn_right()\nmove()\nturn_left()\nmove()',
  },
  battery: {
    first: 'lab-07',
    line: copy.one,
    worlds: [board(['..', '.b'], [{ type: 'collect_all_batteries' }])],
    source: 'move()\nturn_right()\nmove()\npick_up()',
  },
  holes: {
    first: 'lab-10',
    line: copy.holes,
    worlds: [board(['..o.', '#...'], [reach(3, 0)])],
    source:
      'move()\nturn_right()\nmove()\nturn_left()\nmove()\nmove()\nturn_left()\nmove()',
  },
  crate: {
    first: 'lab-11',
    line: copy.box,
    worlds: [board(['.c', '.P'], [{ type: 'deliver_all_crates' }])],
    source: 'move()\npick_up()\nturn_right()\nmove()\ndrop()',
  },
  repeat: {
    first: 'can-01',
    line: copy.chunk,
    worlds: [board(['..', '..'], [reach(0, 1)])],
    source: 'for i in range(3):\n    move()\n    turn_right()',
  },
  branch: {
    first: 'grove-02',
    line: grove.eyeCheck,
    worlds: [
      board(
        ['.b', '..'],
        [{ type: 'collect_all_batteries' }, { type: 'wave', x: 1, y: 0 }],
      ),
      board(['..', '..'], [{ type: 'wave', x: 1, y: 1 }]),
    ],
    source:
      'move()\nif on_battery():\n    pick_up()\nelse:\n    turn_right()\n    move()\nwave()',
  },
  until: {
    first: 'grove-08',
    line: grove.keepGoing,
    worlds: [
      board(
        ['..', '.#', '..', '..'],
        [reach(0, 3), { type: 'wave', x: 0, y: 3 }],
      ),
    ],
    source: 'turn_right()\nwhile not at_goal():\n    move()\nwave()',
  },
} as const;
export type DemoId = keyof typeof demos;
// These missions add a new part of an idea the child first saw on an earlier card.
const introductions: Readonly<Partial<Record<string, DemoId>>> = {
  'lab-03': 'wave',
  'lab-04': 'travel',
  'grove-03': 'branch',
};
export function introducedDemo(level: LevelDefinition): DemoId | undefined {
  return (
    introductions[level.id] ??
    (Object.keys(demos) as DemoId[]).find((k) => demos[k].first === level.id)
  );
}
export function demoFor(level: LevelDefinition): DemoId {
  const exact = introducedDemo(level);
  if (exact) return exact;
  if (level.notebook)
    return level.notebook.numbers
      ? 'numberBlock'
      : level.order === 9
        ? 'decisionBlock'
        : level.order >= 5
          ? 'twoBlocks'
          : 'notebook';
  if (level.features.includes('while')) return 'until';
  if (level.features.includes('if')) return 'branch';
  if (level.pattern) return 'repeat';
  if (level.world.map.some((row) => row.includes('o'))) return 'holes';
  if (level.world.goals.some((g) => g.type === 'deliver_all_crates'))
    return 'crate';
  if (level.world.goals.some((g) => g.type === 'collect_all_batteries'))
    return 'battery';
  return level.world.goals.some((g) => g.type === 'wave') ? 'wave' : 'travel';
}
export function demoScenes(id: DemoId) {
  const demo = demos[id];
  const program = prepare(demo.source, {
    unlockedCommands: [
      'move',
      'wave',
      'turn_left',
      'turn_right',
      'pick_up',
      'drop',
      'at_goal',
      'on_battery',
      'path_clear',
    ],
    features: ['for', 'if', 'while', 'boolean', 'def', 'variables'],
  });
  if (!program.ok) throw Error('Invalid practice program: ' + id);
  return demo.worlds.map((world) => {
    const run = simulate(program, world, { runToEnd: true });
    if (run.outcome.kind !== 'success')
      throw Error('Incomplete practice: ' + id);
    return {
      initial: createWorld(world),
      frames: run.frames.filter(
        (f) => f.kind === 'action' || f.kind === 'query',
      ),
    };
  });
}

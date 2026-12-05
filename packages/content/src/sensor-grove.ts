import type { Goal, WorldDefinition } from '@codeforge/engine';
import type { LevelDefinition } from './level';

function world(
  rows: string[],
  x: number,
  y: number,
  goals: readonly Goal[],
): WorldDefinition {
  return {
    schemaVersion: 1,
    map: rows,
    robot: { x, y, facing: 'E' },
    goals,
    maxActions: 32,
  };
}
const paths = ['#####', '#...#', '#...#', '#####'];
const detour = [
  world(paths, 1, 1, [{ type: 'reach', x: 3, y: 1 }]),
  world(['#####', '#.o.#', '#...#', '#####'], 1, 1, [
    { type: 'reach', x: 3, y: 1 },
  ]),
];
// Crossing the empty signpost world without checking would enter a hole in the battery world.
const batteries = [
  world(['#####', '#.bo#', '#####'], 1, 1, [{ type: 'collect_all_batteries' }]),
  world(['#####', '#...#', '#####'], 1, 1, [{ type: 'wave', x: 3, y: 1 }]),
];
const fork = [
  world(['#####', '##.##', '#..##', '#####'], 2, 2, [
    { type: 'reach', x: 2, y: 1 },
  ]),
  world(['#####', '#####', '#..##', '##.##', '#####'], 2, 2, [
    { type: 'reach', x: 2, y: 3 },
  ]),
];
const checkBattery = 'move()\nif on_battery():\n    pick_up()\nmove()\nwave()';
export const memorisedPlans = [
  'move()\nmove()',
  'move()\npick_up()\nmove()\nwave()',
  'turn_left()\nmove()',
  'move()\nif on_crate():\n    pick_up()\nmove()\nwave()',
];
function level(
  order: number,
  title: string,
  goal: string,
  nudge: string,
  example: string,
  source: string,
  variants: WorldDefinition[],
  target: number,
): LevelDefinition {
  const id = 'grove-0' + order;
  return {
    id,
    region: 'sensor-grove',
    order,
    boss: false,
    titleKey: 'title',
    missionKey: 'goal',
    messages: { title, goal, nudge, example },
    story: {
      system: title,
      intro: [nudge],
      win:
        order === 3
          ? ['Both worlds worked!', 'Your rule can work in a new world too.']
          : ['Both worlds worked!'],
      failure: 'My leaves are all tangled!',
    },
    room: {
      theme: 'glasshouse',
      machine: 'greenhouse',
      props: ['planters', 'lamps'],
      mount: [1, 1],
      socket: [1, 1],
    },
    concepts:
      order === 4
        ? ['debug.fix', 'collect']
        : order === 3
          ? ['turn']
          : order === 2
            ? ['collect']
            : ['seq'],
    world: variants[0]!,
    variants,
    commands: [
      'move',
      'turn_right',
      'turn_left',
      'wave',
      ...(order >= 2
        ? ([
            'pick_up',
            'on_battery',
            'path_clear',
            'on_crate',
            'carrying_crate',
            'at_goal',
          ] as const)
        : []),
    ],
    features: order === 1 ? ['for'] : ['for', 'if'],
    conditionBlocks: order === 1 ? [] : order === 2 ? ['if'] : ['if', 'ifElse'],
    ui: {
      mode: 'plan',
      controls: ['go', 'clear', 'undo', 'step', 'speed', 'reset'],
    },
    blockLimit: target + 4,
    starTarget: target,
    hints: [
      { type: 'nudge', textKey: 'nudge' },
      { type: 'show_failure' },
      {
        type: 'example',
        textKey: 'example',
        source:
          order === 1
            ? 'turn_right()\nmove()'
            : order === 3
              ? 'if path_clear():\n    move()\nelse:\n    turn_right()'
              : 'if on_battery():\n    pick_up()',
      },
      { type: 'partial', lines: 1 },
    ],
    easierVariant: id + '-small',
    referenceSolution: source,
    ...(order === 4 && {
      bugKind: 'sensor',
      starterSource: memorisedPlans[3]!,
    }),
  };
}
export const sensorGrove = [
  level(
    1,
    'Two paths',
    'Reach the glow in both worlds.',
    'Look at both paths. Where is the hole?',
    'Try the lower path.',
    'turn_right()\nmove()\nturn_left()\nmove()\nmove()\nturn_left()\nmove()',
    detour,
    7,
  ),
  level(
    2,
    'Eye open',
    'Pick up the battery. In the empty world, go to the sign and wave.',
    'Move once. Check for a battery. If the floor is empty, keep walking.',
    'Pick up only when the eye sees a battery.',
    checkBattery,
    batteries,
    5,
  ),
  level(
    3,
    'Fork',
    'Choose a path at the fork. Reach the glow.',
    'Look left first. If that path is closed, turn around.',
    'Else tells Bolt what to do when the answer is no.',
    'turn_left()\nif path_clear():\n    move()\nelse:\n    turn_right()\n    turn_right()\n    move()',
    fork,
    7,
  ),
  level(
    4,
    'Fix the eye',
    'Fix the eye check. Look for the battery.',
    'Glitch is looking for a crate. What should the eye look for?',
    'Tap the eye check. Choose what Bolt needs to see.',
    checkBattery,
    batteries.slice().reverse(),
    5,
  ),
];
const singleWorldLessons = [
  {
    world: detour[0]!,
    goal: 'Reach the glow in this world.',
    nudge: 'The top path is clear. Try two moves.',
    source: 'move()\nmove()',
    target: 2,
  },
  {
    world: batteries[0]!,
    goal: 'Pick up the battery.',
    nudge: 'Move once. Check the tile under your feet.',
    source: 'move()\nif on_battery():\n    pick_up()',
    target: 3,
  },
  {
    world: { ...fork[0]!, robot: { ...fork[0]!.robot, facing: 'N' as const } },
    goal: 'Check the path. Reach the glow.',
    nudge: 'Look ahead. Is the path clear?',
    source: 'if path_clear():\n    move()',
    target: 2,
  },
  {
    world: batteries[0]!,
    goal: 'Fix the check. Pick up the battery.',
    nudge: 'Tap the eye check. Look for a battery.',
    source: 'move()\nif on_battery():\n    pick_up()',
    target: 3,
  },
];
export function grovePractice(level: LevelDefinition): LevelDefinition {
  const { easierVariant, starterSource, bugKind, ...rest } = level;
  const small = singleWorldLessons[level.order - 1]!;
  return {
    ...rest,
    id: easierVariant!,
    kind: 'easier',
    world: small.world,
    variants: [small.world],
    starTarget: small.target,
    blockLimit: small.target + 2,
    referenceSolution: small.source,
    messages: { ...level.messages, goal: small.goal, nudge: small.nudge },
    story: {
      ...level.story!,
      intro: [small.nudge],
      win: ['You worked out this world!'],
    },
    ...(starterSource &&
      bugKind && {
        starterSource: small.source.replace('on_battery', 'on_crate'),
        bugKind,
      }),
  };
}

import type { Facing, Goal, WorldDefinition } from '@codeforge/engine';
import type { LevelDefinition } from './level';

const offsets = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] } as const;
type Tile = 'b' | 'c' | 'P';
type Point = readonly [number, number];
const collect: Goal = { type: 'collect_all_batteries' };
const deliver: Goal = { type: 'deliver_all_crates' };

// Carve backwards from a fixed destination. Moving the entrance keeps even the
// coordinates of the checklist goals identical across a mission's worlds.
function path(
  steps: string,
  end: Point,
  goals: Goal[] = [],
  items: Readonly<Record<number, Tile>> = {},
  facing: Facing = 'E',
): WorldDefinition {
  let [x, y] = end;
  const points: Point[] = [[x, y]];
  for (const direction of [...steps].reverse()) {
    const [dx, dy] = offsets[direction as Facing];
    x -= dx;
    y -= dy;
    points.unshift([x, y]);
  }
  const width = Math.max(...points.map((p) => p[0])) + 2;
  const height = Math.max(...points.map((p) => p[1])) + 2;
  const rows = Array.from({ length: height }, () =>
    Array<string>(width).fill('#'),
  );
  points.forEach(([col, row], i) => {
    rows[row]![col] = items[i] ?? '.';
  });
  return {
    schemaVersion: 1,
    map: rows.map((row) => row.join('')),
    robot: { x, y, facing },
    goals: [{ type: 'reach', x: end[0], y: end[1] }, ...goals],
    maxActions: 48,
  };
}
const first = path('EE', [3, 1]);
const detours = ['#...#', '#.o.#'].map((row) => ({
  ...first,
  map: ['#####', row, '#...#', '#####'],
}));
const batteries = [
  path('EEE', [4, 1], [collect], { 1: 'b' }),
  path('EEE', [4, 1], [collect]),
];
const forks = [path('N', [2, 2]), path('S', [2, 2])];
const wave: Goal = { type: 'wave', x: 8, y: 1 };
const straight = (
  length: number,
  goals: Goal[] = [],
  items: Readonly<Record<number, Tile>> = {},
) => path('E'.repeat(length), [8, 1], goals, items);
const turns = ['EESS', 'ESSS', 'EEES'].map((s) => path(s, [4, 4]));
const inspect = 'if on_battery():\n    pick_up()';
const eye = 'move()\n' + inspect + '\nmove()\nmove()';
const fork =
  'turn_left()\nif path_clear():\n    move()\nelse:\n    turn_right()\n    turn_right()\n    move()';
const repeatScan =
  'for i in range(4):\n    move()\n    if on_battery():\n        pick_up()';
const turnAtWall =
  'for i in range(4):\n    if not path_clear():\n        turn_right()\n    move()';
const branch =
  'if path_clear():\n    move()\nelse:\n    turn_right()\n    move()';
const walk = 'while not at_goal():\n    move()';
const scan = walk + '\n    if on_battery():\n        pick_up()';
const follow =
  'while not at_goal():\n    if path_clear():\n        move()\n    else:\n        turn_right()';
const carry =
  'while not on_crate():\n    move()\npick_up()\n' + walk + '\ndrop()';
const boss =
  follow +
  '\n    if on_battery():\n        pick_up()\n    if on_crate():\n        pick_up()\ndrop()';
function orchard(steps: string, crate: number, battery: number) {
  return path(steps, [5, 4], [collect, deliver], {
    [crate]: 'c',
    [battery]: 'b',
    [steps.length]: 'P',
  });
}
export const unseenGrove = orchard('EEESSSWW', 3, 2);
export const familiarBossPlan =
  'move()\npick_up()\n' +
  follow +
  '\n    if on_battery():\n        pick_up()\ndrop()';

interface Lesson {
  title: string;
  goal: string;
  nudge: string;
  example: string;
  idea: string;
  controls: LevelDefinition['ui']['controls'];
  pattern?: LevelDefinition['pattern'];
  worlds: WorldDefinition[];
  source: string;
  blind: string;
  small: string;
  practice: WorldDefinition;
  bug?: LevelDefinition['bugKind'];
  starter?: string;
  smallStarter?: string;
}
const shortBattery = path('E', [2, 1], [collect], { 1: 'b' });
const shortCrate = path('EE', [3, 1], [deliver], { 1: 'c', 2: 'P' });
const shortCheck = 'move()\n' + inspect;
const lessons: Lesson[] = [
  {
    title: 'Two paths',
    goal: 'Find one safe path.',
    nudge: 'The lower path stays open.',
    example: 'Turn right. Move. Turn left.',
    controls: ['go', 'undo', 'clear', 'speed'],
    idea: 'test two worlds',
    worlds: detours,
    source:
      'turn_right()\nmove()\nturn_left()\nmove()\nmove()\nturn_left()\nmove()',
    blind: 'move()\nmove()',
    practice: detours[0]!,
    small: 'move()\nmove()',
  },
  {
    title: 'Eye open',
    goal: 'Check for a battery.',
    nudge: 'A battery can be beside me.',
    example: 'Move once. Check for a battery.',
    controls: ['go', 'undo', 'clear'],
    idea: 'if',
    worlds: batteries,
    source: eye,
    blind: eye.replace(inspect, 'pick_up()'),
    practice: shortBattery,
    small: shortCheck,
  },
  {
    title: 'Fork',
    goal: 'Look before turning.',
    nudge: 'The light can be on either side.',
    example: 'Turn left. Check the path.',
    controls: ['go', 'undo', 'clear', 'step', 'predict', 'speed'],
    idea: 'else',
    worlds: forks,
    source: fork,
    blind: 'turn_left()\nmove()',
    practice: path('N', [2, 2], [], {}, 'N'),
    small: 'if path_clear():\n    move()',
  },
  {
    title: 'Fix the eye',
    goal: 'Fix my battery check.',
    nudge: 'A battery can be one step ahead.',
    example: 'Move once. Check under me.',
    controls: ['go', 'undo', 'clear', 'step'],
    idea: 'repair a sensor',
    worlds: [...batteries].reverse(),
    source: eye,
    blind: 'move()\nmove()\nmove()',
    bug: 'sensor',
    starter: eye.replace('on_battery', 'on_crate'),
    practice: shortBattery,
    small: shortCheck,
    smallStarter: shortCheck.replace('on_battery', 'on_crate'),
  },
  {
    title: 'Decide again and again',
    goal: 'Check after each move.',
    nudge: 'Batteries can sit along the path.',
    example: 'Repeat a move and a check.',
    controls: ['go', 'undo', 'clear'],
    pattern: { blocks: ['move', 'eye', 'pick_up'], count: 4 },
    idea: 'if inside repeat',
    worlds: [
      [1, 3],
      [2, 4],
      [1, 4],
    ].map((spots) =>
      path(
        'EEEE',
        [5, 1],
        [collect],
        Object.fromEntries(spots.map((i) => [i, 'b'])),
      ),
    ),
    source: repeatScan,
    blind: 'move()\npick_up()\nmove()\nmove()\npick_up()\nmove()',
    practice: shortBattery,
    small: shortCheck,
  },
  {
    title: 'Not',
    goal: 'Turn at a wall.',
    nudge: 'The light is past the bend.',
    example: 'Check ahead before moving.',
    controls: ['go', 'undo', 'clear'],
    pattern: { blocks: ['eye', 'turn_right', 'move'], count: 4 },
    idea: 'not',
    worlds: turns,
    source: turnAtWall,
    blind: 'move()\nmove()\nturn_right()\nmove()\nmove()',
    practice: path('S', [1, 2]),
    small: 'if not path_clear():\n    turn_right()\nmove()',
  },
  {
    title: 'Fix the branches',
    goal: 'Fix the two choices.',
    nudge: 'The light is around a corner.',
    example: 'Check whether the path is clear.',
    controls: ['go', 'undo', 'clear', 'step'],
    idea: 'repair swapped branches',
    worlds: ['E', 'S'].map((s) => path(s, [2, 2])),
    source: branch,
    blind: 'move()',
    bug: 'branches',
    starter:
      'if path_clear():\n    turn_right()\n    move()\nelse:\n    move()',
    practice: { ...path('S', [2, 2]), goals: [{ type: 'wave' }] },
    small: 'if path_clear():\n    move()\nelse:\n    wave()',
    smallStarter: 'if path_clear():\n    wave()\nelse:\n    move()',
  },
  {
    title: 'While',
    goal: 'Stop at the light.',
    nudge: 'The light is ahead of me.',
    example: 'Keep moving until the light.',
    controls: ['go', 'undo', 'clear', 'step'],
    idea: 'while',
    worlds: [2, 5, 7].map((n) => straight(n, [wave])),
    source: walk + '\nwave()',
    blind: 'for i in range(2):\n    move()\nwave()',
    practice: straight(2),
    small: walk,
  },
  {
    title: 'Look as you go',
    goal: 'Check each tile.',
    nudge: 'A battery can be on the path.',
    example: 'Move. Check for a battery.',
    controls: ['go', 'undo', 'clear'],
    idea: 'if inside while',
    worlds: [
      straight(2, [collect], { 1: 'b' }),
      straight(4, [collect], { 2: 'b', 4: 'b' }),
      straight(5, [collect], { 3: 'b' }),
    ],
    source: scan,
    blind: 'move()\npick_up()\nmove()',
    practice: shortBattery,
    small: shortCheck,
  },
  {
    title: 'Fix the stopping rule',
    goal: 'Fix my stopping rule.',
    nudge: 'The battery is on the light.',
    example: 'Stop walking at the light.',
    controls: ['go', 'undo', 'clear', 'step'],
    idea: 'repair a while',
    worlds: [2, 4].map((n) => straight(n, [collect, wave], { [n]: 'b' })),
    source: walk + '\npick_up()\nwave()',
    blind: 'move()\nmove()\npick_up()\nwave()',
    bug: 'negation',
    starter: walk.replace('not ', '') + '\npick_up()\nwave()',
    practice: straight(2),
    small: walk,
    smallStarter: walk.replace('not ', ''),
  },
  {
    title: 'Follow the path',
    goal: 'Follow each bend.',
    nudge: 'The light is beyond the turn.',
    example: 'Check ahead. Move or turn.',
    controls: ['go', 'undo', 'clear'],
    idea: 'choose a path until the goal',
    worlds: ['EES', 'ESSSWW', 'EEESSSWWWNN'].map((s) => path(s, [4, 4])),
    source: follow,
    blind: 'move()\nmove()\nturn_right()\nmove()',
    practice: path('EE', [3, 1]),
    small: walk,
  },
  {
    title: 'Box run',
    goal: 'Stop on the box.',
    nudge: 'The box is ahead of me.',
    example: 'Move until you reach the box.',
    controls: ['go', 'undo', 'clear', 'speed'],
    idea: 'two stopping rules',
    worlds: [
      straight(3, [deliver], { 1: 'c', 3: 'P' }),
      straight(5, [deliver], { 3: 'c', 5: 'P' }),
    ],
    source: carry,
    blind: 'move()\npick_up()\nmove()\nmove()\ndrop()',
    practice: shortCrate,
    small: 'move()\npick_up()\nmove()\ndrop()',
  },
  {
    title: 'The shifting grove',
    goal: 'Check each new tile.',
    nudge: 'The box moves between worlds.',
    example: 'Check ahead at each step.',
    controls: ['go', 'undo', 'clear', 'step', 'predict', 'speed'],
    idea: 'test a rule in an unseen world',
    worlds: [
      orchard('EESS', 1, 2),
      orchard('EEES', 1, 3),
      orchard('ESSS', 1, 3),
    ],
    source: boss,
    blind:
      'move()\npick_up()\nmove()\npick_up()\nturn_right()\nmove()\nmove()\ndrop()',
    practice: shortCrate,
    small: 'move()\npick_up()\nmove()\ndrop()',
  },
];
export const memorisedPlans = lessons.map((l) => l.blind);
export const groveIdeas = lessons.map((l) => l.idea);
export const sensorGrove: LevelDefinition[] = lessons.map((l, i) => {
  const order = i + 1,
    id =
      order === 13 ? 'grove-boss' : 'grove-' + String(order).padStart(2, '0');
  const size = l.source.split('\n').length;
  return {
    id,
    order,
    region: 'sensor-grove',
    boss: order === 13,
    titleKey: 'title',
    missionKey: 'goal',
    messages: {
      title: l.title,
      goal: l.goal,
      nudge: l.nudge,
      example: l.example,
    },
    story: {
      system: l.title,
      intro: [l.goal],
      win: ['Your rule worked in every world!'],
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
      order === 1
        ? ['seq']
        : order >= 8
          ? [
              'loop.while',
              ...(order === 9 || order === 11 || order === 13
                ? ['condition.branch' as const]
                : []),
            ]
          : ['condition.branch', ...(l.bug ? ['debug.fix' as const] : [])],
    world: l.worlds[0]!,
    variants: l.worlds,
    commands: [
      'move',
      'turn_left',
      'turn_right',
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
      ...(order >= 12 ? ['drop' as const] : []),
    ],
    features: [
      'for',
      ...(order >= 2 ? ['if' as const] : []),
      ...(order >= 6 ? ['boolean' as const] : []),
      ...(order >= 8 ? ['while' as const] : []),
    ],
    conditionBlocks: [
      ...(order >= 2 ? ['if' as const] : []),
      ...(order >= 3 ? ['ifElse' as const] : []),
      ...(order >= 6 ? ['not' as const] : []),
      ...(order >= 8 ? ['while' as const] : []),
    ],
    ui: {
      mode: 'plan',
      controls: l.controls,
    },
    ...(l.pattern && { pattern: l.pattern }),
    blockLimit: size + 4,
    starTarget: size,
    hints: [
      { type: 'nudge', textKey: 'nudge' },
      { type: 'show_failure' },
      {
        type: 'example',
        textKey: 'example',
        source: l.small,
      },
      { type: 'partial', lines: 1 },
    ],
    easierVariant: id + '-small',
    referenceSolution: l.source,
    ...(l.bug && { bugKind: l.bug, starterSource: l.starter! }),
  };
});
const practiceHints = [
  ['The light is straight ahead.', 'Move twice.'],
  ['The battery is one step ahead.', 'Move. Check for a battery.'],
  ['The light is one step ahead.', 'Check the path. Then move.'],
  ['The battery is one step ahead.', 'Move. Check for a battery.'],
  ['The battery is one step ahead.', 'Move. Check for a battery.'],
  ['The light is around the corner.', 'Check ahead. Turn at the wall.'],
  ['A wall blocks the way ahead.', 'Check ahead. Wave at the wall.'],
  ['The light is straight ahead.', 'Keep moving until the light.'],
  ['The battery is one step ahead.', 'Move. Check for a battery.'],
  ['The light is straight ahead.', 'Keep moving until the light.'],
  ['The light is straight ahead.', 'Keep moving until the light.'],
  ['The box is one step ahead.', 'Move. Grab the box.'],
  ['The box is one step ahead.', 'Move. Grab the box.'],
] as const;
export function grovePractice(level: LevelDefinition): LevelDefinition {
  const l = lessons[level.order - 1]!;
  const { easierVariant, ...rest } = level;
  delete rest.starterSource;
  delete rest.bugKind;
  delete rest.pattern;
  const [nudge, example] = practiceHints[level.order - 1]!;
  const size = l.small.split('\n').length;
  return {
    ...rest,
    id: easierVariant!,
    boss: false,
    kind: 'easier',
    variants: [l.practice],
    world: l.practice,
    starTarget: size,
    blockLimit: size + 2,
    messages: {
      ...level.messages,
      goal: nudge,
      nudge,
      example,
    },
    story: {
      ...level.story!,
      intro: [nudge],
      win: ['You worked out this world!'],
    },
    referenceSolution: l.small,
    ...(l.smallStarter && { bugKind: l.bug!, starterSource: l.smallStarter }),
  };
}

export const groveReviews = [1, 2, 7, 9].map((i) => {
  const small = grovePractice(sensorGrove[i]!);
  const world =
    i === 1
      ? path('E', [3, 2], [collect], { 1: 'b' })
      : i === 2
        ? path('N', [3, 3], [], {}, 'N')
        : path('E'.repeat(i === 7 ? 3 : 4), [6, 2]);
  return {
    ...small,
    world,
    variants: [world],
    kind: 'review' as const,
    id: 'review-' + small.id,
  };
});

import type { Goal, WorldDefinition } from '@codeforge/engine';
import { levelSchema, type LevelDefinition } from './level';
type Lesson = NonNullable<LevelDefinition['notebook']>;
interface Job {
  title: string;
  goal: string;
  hint: string;
  names: string[];
  chunk: Lesson['chunk'];
  uses: number;
  worlds: WorldDefinition[];
  source: string;
  broken?: string;
  numbers?: number[];
  condition?: 'if' | 'while';
  loop?: boolean;
  exactChunk?: boolean;
  secondChunk?: Lesson['secondChunk'];
}
const batteries: Goal = { type: 'collect_all_batteries' };
const wave = (x: number, y: number): Goal => ({ type: 'wave', x, y });
function board(map: string[], ...goals: Goal[]): WorldDefinition {
  return {
    schemaVersion: 1,
    map,
    robot: { x: 0, y: 0, facing: 'E' },
    goals,
    maxActions: 120,
  };
}
const grab = 'def load():\n    move()\n    pick_up()';
const sense = 'def inspect():\n    if on_battery():\n        pick_up()';
const walk = 'def walk(steps):\n    for i in range(steps):\n        move()';
function jobs(small: boolean): Job[] {
  const steps = small ? 2 : 3;
  const n = small ? 2 : 4;

  const route = small
    ? 'walk(1)\nturn_right()\nwalk(2)'
    : 'walk(2)\nturn_right()\nwalk(4)\nturn_right()\nwalk(1)';
  const delivery = small
    ? 'def roll():\n    move()\ndef charge():\n    pick_up()'
    : grab + '\ndef unload():\n    move()\n    drop()';
  const collect = 'def collect():\n    move()\n    pick_up()';
  const corridor =
    'def patrol():\n    while path_clear():\n        move()\n    pick_up()';
  const order = small ? 'roll()\ncharge()' : 'load()\nunload()\nwave()';
  return [
    {
      title: 'Two blocks',
      goal: 'Restart the stair lift.',
      hint: 'Climb, turn back, then signal.',
      names: ['stair', 'turn_back', 'lift'],
      chunk: ['move', 'pick_up'],
      uses: 2,
      worlds: [board(small ? ['.b'] : ['..b'], batteries, wave(0, 0))],
      source:
        'def stair():\n    ' +
        (small ? '' : 'move()\n    ') +
        'move()\n    pick_up()\ndef turn_back():\n    turn_right()\n    turn_right()\nstair()\nturn_back()\n' +
        (small ? '' : 'move()\n') +
        'move()\nwave()',
    },
    {
      title: 'Switch stations',
      goal: 'Charge the scattered switches.',
      hint: 'Call the same block after each turn.',
      names: ['collect', 'scoop', 'charge'],
      chunk: ['move', 'pick_up'],
      uses: small ? 2 : 3,
      worlds: [board(small ? ['.b', '#b'] : ['.b#', '#bb'], batteries)],
      source:
        collect +
        '\ncollect()\nturn_right()\ncollect()' +
        (small ? '' : '\nturn_left()\ncollect()'),
    },
    {
      title: 'A block that decides',
      goal: 'Check each moving belt.',
      hint: 'Look before grabbing each battery.',
      names: ['inspect', 'check_belt', 'sort'],
      chunk: ['move', 'pick_up'],
      uses: steps,
      condition: 'if',
      worlds: [
        board(
          small ? ['.b.'] : ['.b.b'],
          batteries,
          small ? { type: 'reach', x: steps, y: 0 } : wave(steps, 0),
        ),
        board(
          small ? ['..b'] : ['..b.'],
          batteries,
          small ? { type: 'reach', x: steps, y: 0 } : wave(steps, 0),
        ),
      ],
      source:
        'def inspect():\n    move()\n    if on_battery():\n        pick_up()\n' +
        Array.from({ length: steps }, () => 'inspect()').join('\n') +
        (small ? '' : '\nwave()'),
    },
    {
      title: 'Fix the dispatch',
      goal: small ? 'Charge the loading switch.' : 'Deliver the waiting box.',
      hint: small ? 'Roll before you grab.' : 'Load the box before unloading.',
      names: small
        ? ['roll', 'charge', 'dispatch']
        : ['load', 'unload', 'dispatch'],
      chunk: small ? ['move'] : ['move', 'pick_up'],
      secondChunk: small ? ['pick_up'] : ['move', 'drop'],
      uses: 2,
      worlds: [
        board(
          small ? ['.b'] : ['.cP'],
          small ? batteries : { type: 'deliver_all_crates' },
          ...(small ? [] : [wave(2, 0)]),
        ),
      ],
      source: delivery + '\n' + order,
      broken:
        delivery +
        '\n' +
        (small
          ? 'charge()\nroll()'
          : order.replace('load()\nunload()', 'unload()\nload()')),
    },
    {
      title: 'A block that keeps going',
      goal: 'Sweep both belt ends.',
      hint: 'Watch the path inside your block.',
      names: ['patrol', 'sweep', 'roll'],
      chunk: ['move', 'pick_up'],
      uses: small ? 1 : 2,
      condition: 'while',
      worlds: small
        ? [board(['.b'], batteries), board(['..b'], batteries)]
        : [
            board(['..b', '##b'], batteries),
            board(['.b', '#.', '#b'], batteries),
          ],
      source:
        corridor + '\npatrol()' + (small ? '' : '\nturn_right()\npatrol()'),
    },
    small
      ? {
          title: 'One step',
          goal: 'Move one tile.',
          hint: 'Put Move inside your block.',
          names: ['step', 'walk', 'stride'],
          chunk: ['move'],
          uses: 1,
          exactChunk: true,
          worlds: [board(['..'], { type: 'reach', x: 1, y: 0 })],
          source: 'def step():\n    move()\nstep()',
        }
      : {
          title: 'A number slot',
          goal: 'Walk to the signal.',
          hint: 'Repeat Move using your number slot.',
          names: ['walk', 'stride', 'travel'],
          chunk: ['move'],
          uses: 1,
          numbers: [steps],
          worlds: [board(['.'.repeat(steps + 1)], wave(steps, 0))],
          source: walk + '\nwalk(' + steps + ')\nwave()',
        },
    {
      title: 'Different numbers',
      goal: 'Follow the bent belt.',
      hint: 'Change the number on each use.',
      names: ['walk', 'stride', 'travel'],
      chunk: ['move'],
      uses: small ? 2 : 3,
      numbers: small ? [1, 2] : [2, 4, 1],
      worlds: [
        board(
          small ? ['..', '#.', '#.'] : ['...', '##.', '##.', '##.', '#..'],
          wave(1, n),
        ),
      ],
      source: walk + '\n' + route + '\nwave()',
    },
    {
      title: 'Fix the number',
      goal: 'Signal at the outlet.',
      hint: 'Fix the distance on the last use.',
      names: ['walk', 'stride', 'travel'],
      chunk: ['move'],
      uses: small ? 1 : 2,
      numbers: small ? [2] : [2, 3],
      worlds: [
        board(
          small ? ['...'] : ['...', '##.', '##.', '##.'],
          wave(2, small ? 0 : 3),
        ),
      ],
      source:
        walk +
        '\n' +
        (small ? 'walk(2)' : 'walk(2)\nturn_right()\nwalk(3)') +
        '\nwave()',
      broken:
        walk +
        '\n' +
        (small ? 'walk(1)' : 'walk(2)\nturn_right()\nwalk(1)') +
        '\nwave()',
    },
    ...(small ? bossWarmups() : [bossJob()]),
  ];
}
function bossWarmups(): Job[] {
  return [
    {
      title: 'Walk twice',
      goal: 'Reach the belt end.',
      hint: 'Use walk with one, then two.',
      names: ['walk', 'stride', 'roll'],
      chunk: ['move'],
      uses: 2,
      numbers: [1, 2],
      worlds: [board(['....'], { type: 'reach', x: 3, y: 0 })],
      source: walk + '\nwalk(1)\nwalk(2)',
    },
    {
      title: 'Walk and inspect',
      goal: 'Inspect the switch.',
      hint: 'Walk, then check for a battery.',
      names: ['walk', 'inspect', 'check'],
      chunk: ['move'],
      uses: 1,
      numbers: [2],
      condition: 'if',
      worlds: ['..b', '...'].map((row) =>
        board([row], { type: 'reach', x: 2, y: 0 }, batteries),
      ),
      source: walk + '\n' + sense + '\nwalk(2)\ninspect()',
    },
  ];
}

function bossJob(): Job {
  return {
    title: 'Restart the factory',
    goal: 'Power the control room.',
    hint: 'Walk each belt and inspect its switch.',
    names: ['walk', 'inspect', 'patrol'],
    chunk: ['move'],
    uses: 3,
    numbers: [2, 2, 1],
    condition: 'if',
    loop: true,
    worlds: [
      board(['..b##', '##.##', '#bb..', '##.##'], batteries, wave(1, 2)),
      board(['...##', '##.##', '#b...', '##.##'], batteries, wave(1, 2)),
    ],
    source:
      walk +
      '\n' +
      sense +
      '\nfor i in range(2):\n    walk(2)\n    inspect()\n    turn_right()\nwalk(1)\ninspect()\nwave()',
  };
}
export function laterJobs(
  small: boolean,
  template: LevelDefinition,
): LevelDefinition[] {
  return jobs(small).map((job, i) => {
    const order = Math.min(i + 5, 13),
      boss = order === 13,
      id = boss ? 'factory-boss' : 'factory-' + String(order).padStart(2, '0');
    const target = job.source
      .split('\n')
      .filter((l) => !l.startsWith('def ')).length;
    const commands: LevelDefinition['commands'] = [
      'move',
      'turn_right',
      'turn_left',
      'wave',
      'pick_up',
    ];
    if (order === 8) commands.push('drop');
    if (job.condition)
      commands.push(job.condition === 'if' ? 'on_battery' : 'path_clear');
    const features: LevelDefinition['features'] = ['def'];
    if (job.condition) features.push(job.condition);
    if (job.numbers) features.push('for', 'variables');
    const title = small && !boss ? 'Little ' + job.names[0] : job.title;
    return levelSchema.parse({
      ...template,
      id: id + (i === 9 ? '-inspect-small' : small ? '-small' : ''),
      kind: small ? 'easier' : undefined,
      easierVariant: small ? undefined : id + '-small',
      order,
      boss: boss && !small,
      messages: {
        title,
        goal: job.goal,
        nudge: job.hint,
        example: 'Name the moves, then call the block.',
      },
      story: {
        system: job.title,
        intro: [job.goal],
        win: ['The conveyor is moving!'],
        failure: job.hint,
      },
      room: {
        ...template.room,
        machine: (
          [
            'lift',
            'signal',
            'points',
            'freight',
            'gate',
            'track',
            'platform',
            'beacon',
            'clock',
          ] as const
        )[order - 5],
        socket: [job.worlds[0]!.map[0]!.length - 1, 0],
      },
      world: job.worlds[0],
      variants: job.worlds.length > 1 ? job.worlds : undefined,
      conditionBlocks: job.condition ? [job.condition] : undefined,
      concepts: [
        job.numbers ? 'function.param' : 'function.define',
        ...(job.broken ? ['debug.fix'] : []),
      ],
      commands,
      features,
      starTarget: target,
      blockLimit: target + 6,
      referenceSolution: job.source,
      starterSource: job.broken,
      bugKind: job.broken ? (order === 12 ? 'count' : 'placement') : undefined,
      notebook: {
        names: job.names,
        chunk: job.chunk,
        uses: job.uses,
        numbers: job.numbers,
        exactChunk: job.exactChunk,
        secondChunk: job.secondChunk,
        insideRepeat: job.loop,
        separated: order === 6,
      },
      ui: {
        mode: 'plan',
        controls: ['go', 'undo', 'step', 'predict', 'speed', 'reset'],
      },
    });
  });
}

import { laterJobs } from './factory-jobs';
import { levelSchema, type LevelDefinition } from './level';
type Action = NonNullable<LevelDefinition['notebook']>['chunk'][number];
interface Job {
  title: string;
  goal: string;
  hint: string;
  names: string[];
  chunk: Action[];
  plan: string;
  map: string[];
  uses: number;
}
const jobs: Job[] = [
  {
    title: 'Name the move',
    goal: 'Teach Bolt the conveyor dance.',
    hint: 'Move, turn left, then wave.',
    names: ['dance', 'twirl', 'boogie'],
    chunk: ['move', 'turn_left', 'wave'],
    plan: 'dance()',
    map: ['...', '...'],
    uses: 1,
  },
  {
    title: 'Again!',
    goal: 'Collect both switch batteries.',
    hint: 'Use one block on both sides of the corner.',
    names: ['hop', 'grab_two', 'scoop'],
    chunk: ['move', 'move', 'pick_up'],
    plan: 'hop()\nturn_right()\nhop()',
    map: ['..b', '##.', '##b'],
    uses: 2,
  },
  {
    title: 'Block in a loop',
    goal: 'Charge the three ramp lamps.',
    hint: 'Repeat your step_up block three times.',
    names: ['step_up', 'hop', 'climb'],
    chunk: ['move', 'pick_up'],
    plan: 'for i in range(3):\n    step_up()',
    map: ['.bbb'],
    uses: 3,
  },
  {
    title: 'Fix the feeder',
    goal: 'Repair the shared feeder block.',
    hint: 'Fix the grab inside feed once.',
    names: ['feed', 'refill', 'charge'],
    chunk: ['move', 'pick_up'],
    plan: 'feed()\nturn_right()\nfeed()\nturn_right()\nfeed()',
    map: ['.b', 'bb'],
    uses: 3,
  },
];
function make(job: Job, index: number, small: boolean): LevelDefinition {
  const dance = index === 0,
    ramp = index === 2,
    fix = index === 3;
  const name = job.names[0]!;
  const chunk: Action[] =
    small && dance
      ? ['wave']
      : small && ramp
        ? ['move']
        : small && index === 1
          ? ['move', 'pick_up']
          : job.chunk;
  const uses = small ? (fix ? 2 : 1) : job.uses;
  const plan = small
    ? Array.from({ length: uses }, () => name + '()').join('\nturn_right()\n')
    : job.plan;
  const source =
    'def ' +
    name +
    '():\n' +
    chunk.map((c) => '    ' + c + '()').join('\n') +
    '\n' +
    plan;
  const map = small
    ? dance
      ? ['..']
      : index === 1
        ? ['.b']
        : ramp
          ? ['..']
          : ['.b', '#b']
    : job.map;
  const id = 'factory-0' + (index + 1);
  const targets = chunk.length + plan.split('\n').length;
  const intro = small
    ? dance
      ? 'Name a wave and use it.'
      : ramp
        ? 'Climb one step.'
        : uses === 1
          ? 'Collect one switch battery.'
          : 'Charge two lamps.'
    : job.goal;
  return levelSchema.parse({
    id: id + (small ? '-small' : ''),
    ...(small ? { kind: 'easier' } : { easierVariant: id + '-small' }),
    region: 'automation-factory',
    order: index + 1,
    boss: false,
    titleKey: 'title',
    missionKey: 'goal',
    messages: {
      title: small ? 'Little ' + name : job.title,
      goal: intro,
      nudge: small ? intro : job.hint,
      example: 'Name the moves, then call the block.',
    },
    story: {
      system: job.title,
      intro: [intro],
      win: ['The conveyor is moving!'],
      failure: 'Open your block and look inside.',
    },
    room: {
      theme: 'workshop',
      machine: ['lift', 'signal', 'platform', 'freight'][index],
      props: ['workbench', 'rails', 'girders'],
      mount: [0, 0],
      socket: [dance && !small ? 1 : map[0]!.length - 1, 0],
    },
    ui: {
      mode: 'plan',
      controls: dance
        ? ['go', 'undo', 'step', 'speed', 'reset']
        : ['go', 'undo', 'step', 'predict', 'speed', 'reset'],
    },
    concepts: [
      'function.define',
      ...(fix ? ['debug.fix'] : ramp && !small ? ['loop.repeat'] : ['seq']),
    ],
    world: {
      schemaVersion: 1,
      map,
      robot: { x: 0, y: 0, facing: 'E' },
      goals: dance
        ? [{ type: 'wave', x: small ? 0 : 1, y: 0 }]
        : small && ramp
          ? [{ type: 'reach', x: 1, y: 0 }]
          : [{ type: 'collect_all_batteries' }],
      maxActions: 80,
      ...(ramp && {
        heights: [Array.from({ length: map[0]!.length }, (_, i) => i)],
      }),
    },
    notebook: {
      names: job.names,
      uses,
      chunk,
      ...((dance || (small && ramp)) && { exactChunk: true }),
      ...(ramp && !small && { insideRepeat: true }),
      ...(index === 1 && !small && { separated: true }),
    },
    commands: [
      ...new Set([
        ...chunk,
        ...(dance ? ['turn_right'] : ['turn_right', 'wave']),
      ]),
    ],
    features: ramp && !small ? ['def', 'for'] : ['def'],
    blockLimit: targets + 4,
    starTarget: targets,
    referenceSolution: source,
    ...(fix && {
      starterSource: source.replace('pick_up()', 'wave()'),
      bugKind: 'wrong',
    }),
    hints: [
      { type: 'nudge', textKey: 'nudge' },
      { type: 'show_failure' },
      {
        type: 'example',
        textKey: 'example',
        source: 'def greet():\n    wave()\ngreet()',
      },
      { type: 'partial', lines: 1 },
    ],
  });
}
const initial = jobs.map((job, i) => make(job, i, false));
export const automationFactory = [...initial, ...laterJobs(false, initial[0]!)];
export const factoryPractice = [
  ...jobs.map((job, i) => make(job, i, true)),
  ...laterJobs(true, initial[0]!),
];
function maintenance(
  index: number,
  map: string[],
  robot: LevelDefinition['world']['robot'],
  goals: LevelDefinition['world']['goals'],
  job = factoryPractice[index]!,
) {
  return levelSchema.parse({
    ...job,
    id: 'review-' + factoryPractice[index]!.id,
    kind: 'review',
    world: { ...job.world, map, robot, goals },
  });
}
export const factoryReviews = [
  maintenance(4, ['.', 'b'], { x: 0, y: 0, facing: 'S' }, [
    { type: 'collect_all_batteries' },
    { type: 'wave', x: 0, y: 0 },
  ]),
  maintenance(5, ['#bb', '#..'], { x: 1, y: 1, facing: 'N' }, [
    { type: 'collect_all_batteries' },
  ]),
  maintenance(
    9,
    ['.', '.', '.', '.'],
    { x: 0, y: 0, facing: 'S' },
    [{ type: 'wave', x: 0, y: 3 }],
    automationFactory[9],
  ),
  maintenance(10, ['##.', '...'], { x: 2, y: 0, facing: 'S' }, [
    { type: 'wave', x: 0, y: 1 },
  ]),
];

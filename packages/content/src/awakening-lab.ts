import type { LevelDefinition } from './level';
export const awakeningLab: LevelDefinition[] = [
  {
    id: 'lab-01',
    region: 'awakening-lab',
    order: 1,
    room: {
      theme: 'lamplight',
      machine: 'lamp',
      props: ['workbench', 'cables'],
      mount: [1, 0],
      socket: [1, 1],
    },
    ui: { mode: 'instant', controls: [] },
    boss: false,
    titleKey: 'lab-01.title',
    missionKey: 'lab-01.mission',
    concepts: ['seq'],
    world: {
      schemaVersion: 1,
      map: ['###', '#.#', '###'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'wave',
        },
      ],
      maxActions: 200,
    },
    commands: ['wave'],
    features: [],
    blockLimit: 5,
    starTarget: 1,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-01.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-01.example',
        source: 'move()',
      },
      {
        type: 'partial',
        lines: 0,
      },
    ],
    referenceSolution: 'wave()',
  },
  {
    id: 'lab-02',
    region: 'awakening-lab',
    order: 2,
    room: {
      theme: 'power bay',
      machine: 'charger',
      props: ['meter', 'cables'],
      mount: [1, 0],
      socket: [1, 1],
    },
    ui: { mode: 'instant', controls: [] },
    boss: false,
    titleKey: 'lab-02.title',
    missionKey: 'lab-02.mission',
    concepts: ['seq'],
    world: {
      schemaVersion: 1,
      map: ['###', '#.#', '#.#', '#.#', '###'],
      robot: {
        x: 1,
        y: 3,
        facing: 'N',
      },
      goals: [
        {
          type: 'reach',
          x: 1,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move'],
    features: [],
    blockLimit: 6,
    starTarget: 2,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-02.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-02.example',
        source: 'move()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'move()\nmove()',
  },
  {
    id: 'lab-03',
    region: 'awakening-lab',
    order: 3,
    room: {
      theme: 'observatory',
      machine: 'tower',
      props: ['windows', 'aerials'],
      mount: [4, 0],
      socket: [4, 1],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear'] },
    boss: false,
    titleKey: 'lab-03.title',
    missionKey: 'lab-03.mission',
    concepts: ['seq'],
    world: {
      schemaVersion: 1,
      map: ['######', '#....#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'wave',
          x: 4,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'wave'],
    features: [],
    blockLimit: 8,
    starTarget: 4,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-03.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-03.example',
        source: 'wave()\nmove()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution: 'move()\nmove()\nmove()\nwave()',
  },
  {
    id: 'lab-04',
    easierVariant: 'lab-04-small',
    region: 'awakening-lab',
    order: 4,
    room: {
      theme: 'gallery',
      machine: 'hallway',
      props: ['lamps', 'windows'],
      mount: [4, 3],
      socket: [3, 3],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'predict'] },
    boss: false,
    titleKey: 'lab-04.title',
    missionKey: 'lab-04.mission',
    concepts: ['seq', 'turn'],
    world: {
      schemaVersion: 1,
      map: ['#####', '#...#', '###.#', '###.#', '#####'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 3,
          y: 3,
        },
      ],
      maxActions: 200,
    },
    commands: ['wave', 'move', 'turn_right'],
    features: [],
    blockLimit: 9,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-04.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-04.example',
        source: 'turn_left()\nmove()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution: 'move()\nmove()\nturn_right()\nmove()\nmove()',
  },
  {
    id: 'lab-05',
    region: 'awakening-lab',
    order: 5,
    room: {
      theme: 'lift shaft',
      machine: 'lift',
      props: ['rails', 'hazards'],
      mount: [3, 0],
      socket: [3, 1],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'predict'] },
    boss: false,
    titleKey: 'lab-05.title',
    missionKey: 'lab-05.mission',
    concepts: ['turn'],
    world: {
      schemaVersion: 1,
      map: ['#####', '###.#', '#...#', '#####'],
      robot: {
        x: 1,
        y: 2,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 3,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['wave', 'move', 'turn_right', 'turn_left'],
    features: [],
    blockLimit: 8,
    starTarget: 4,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-05.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-05.example',
        source: 'turn_left()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution: 'move()\nmove()\nturn_left()\nmove()',
  },
  {
    id: 'lab-06',
    bugKind: 'wrong',
    region: 'awakening-lab',
    order: 6,
    room: {
      theme: 'ventilation',
      machine: 'fan',
      props: ['grilles', 'ducts'],
      mount: [2, 0],
      socket: [2, 1],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'step'] },
    boss: false,
    titleKey: 'lab-06.title',
    missionKey: 'lab-06.mission',
    concepts: ['turn', 'debug.find', 'debug.fix'],
    world: {
      schemaVersion: 1,
      map: ['####', '##.#', '##.#', '#..#', '####'],
      robot: {
        x: 1,
        y: 3,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 2,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right'],
    features: [],
    starterSource: 'move()\nturn_right()\nmove()\nmove()',
    blockLimit: 8,
    starTarget: 4,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-06.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-06.example',
        source: 'turn_left()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'move()\nturn_left()\nmove()\nmove()',
  },
  {
    id: 'lab-07',
    easierVariant: 'lab-07-small',
    region: 'awakening-lab',
    order: 7,
    room: {
      theme: 'waterworks',
      machine: 'pump',
      props: ['pipes', 'tank'],
      mount: [4, 2],
      socket: [3, 2],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear'] },
    boss: false,
    titleKey: 'lab-07.title',
    missionKey: 'lab-07.mission',
    concepts: ['turn', 'collect'],
    world: {
      schemaVersion: 1,
      map: ['#####', '#...#', '###b#', '#####'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'collect_all_batteries',
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right', 'pick_up'],
    features: [],
    blockLimit: 9,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-07.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-07.example',
        source: 'pick_up()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution: 'move()\nmove()\nturn_right()\nmove()\npick_up()',
  },
  {
    id: 'lab-08',
    easierVariant: 'lab-08-small',
    region: 'awakening-lab',
    order: 8,
    room: {
      theme: 'glasshouse',
      machine: 'greenhouse',
      props: ['windows', 'planters'],
      mount: [4, 1],
      socket: [4, 2],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'speed'] },
    boss: false,
    titleKey: 'lab-08.title',
    missionKey: 'lab-08.mission',
    concepts: ['turn', 'collect'],
    world: {
      schemaVersion: 1,
      map: ['######', '#.b.##', '###.b#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'collect_all_batteries',
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right', 'pick_up'],
    features: [],
    blockLimit: 12,
    starTarget: 8,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-08.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-08.example',
        source: 'move()\nmove()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution:
      'move()\npick_up()\nmove()\nturn_right()\nmove()\nturn_left()\nmove()\npick_up()',
  },
  {
    id: 'lab-09',
    bugKind: 'missing',
    region: 'awakening-lab',
    order: 9,
    room: {
      theme: 'radio loft',
      machine: 'radio',
      props: ['workbench', 'aerials'],
      mount: [4, 0],
      socket: [4, 1],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'step'] },
    boss: false,
    titleKey: 'lab-09.title',
    missionKey: 'lab-09.mission',
    concepts: ['collect', 'debug.find', 'debug.fix'],
    world: {
      schemaVersion: 1,
      map: ['######', '#...b#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'collect_all_batteries',
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right', 'pick_up'],
    features: [],
    starterSource: 'move()\nmove()\npick_up()',
    blockLimit: 8,
    starTarget: 4,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-09.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-09.example',
        source: 'move()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'move()\nmove()\nmove()\npick_up()',
  },
  {
    id: 'lab-10',
    easierVariant: 'lab-10-small',
    region: 'awakening-lab',
    order: 10,
    room: {
      theme: 'ravine',
      machine: 'bridge',
      props: ['rails', 'hazards'],
      mount: [2, 2],
      socket: [3, 2],
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'predict', 'speed'],
    },
    boss: false,
    titleKey: 'lab-10.title',
    missionKey: 'lab-10.mission',
    concepts: ['turn', 'avoid'],
    world: {
      schemaVersion: 1,
      map: ['#####', '#...#', '#.o.#', '#####'],
      robot: {
        x: 1,
        y: 2,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 3,
          y: 2,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right'],
    features: [],
    blockLimit: 11,
    starTarget: 7,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-10.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-10.example',
        source: 'turn_right()\nturn_right()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution:
      'turn_left()\nmove()\nturn_right()\nmove()\nmove()\nturn_right()\nmove()',
  },
  {
    id: 'lab-11',
    easierVariant: 'lab-11-small',
    region: 'awakening-lab',
    order: 11,
    room: {
      theme: 'gantry',
      machine: 'crane',
      props: ['girders', 'rails'],
      mount: [1, 0],
      socket: [1, 1],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear'] },
    boss: false,
    titleKey: 'lab-11.title',
    missionKey: 'lab-11.mission',
    concepts: ['carry'],
    world: {
      schemaVersion: 1,
      map: ['######', '#P.c.#', '#..###', '######'],
      robot: {
        x: 4,
        y: 1,
        facing: 'W',
      },
      goals: [
        {
          type: 'deliver_all_crates',
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_left', 'turn_right', 'pick_up', 'drop'],
    features: [],
    blockLimit: 9,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-11.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-11.example',
        source: 'pick_up()\nturn_left()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution: 'move()\npick_up()\nmove()\nmove()\ndrop()',
  },
  {
    id: 'lab-12',
    bugKind: 'extra',
    easierVariant: 'lab-12-small',
    region: 'awakening-lab',
    order: 12,
    room: {
      theme: 'workshop',
      machine: 'doors',
      props: ['windows', 'girders'],
      mount: [2, 4],
      socket: [2, 3],
    },
    ui: { mode: 'plan', controls: ['go', 'undo', 'clear', 'step', 'speed'] },
    boss: false,
    titleKey: 'lab-12.title',
    missionKey: 'lab-12.mission',
    concepts: ['carry', 'debug.find', 'debug.fix'],
    world: {
      schemaVersion: 1,
      map: ['#####', '#.c##', '##.##', '##P##', '#####'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'deliver_all_crates',
        },
      ],
      maxActions: 200,
    },
    commands: ['wave', 'move', 'turn_right', 'turn_left', 'pick_up', 'drop'],
    features: [],
    starterSource:
      'move()\npick_up()\nmove()\nturn_right()\nmove()\nmove()\ndrop()',
    blockLimit: 10,
    starTarget: 6,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-12.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-12.example',
        source: 'pick_up()\nturn_left()',
      },
      {
        type: 'partial',
        lines: 2,
      },
    ],
    referenceSolution:
      'move()\npick_up()\nturn_right()\nmove()\nmove()\ndrop()',
  },
  {
    id: 'lab-boss',
    easierVariant: 'lab-boss-small',
    region: 'awakening-lab',
    order: 13,
    room: {
      theme: 'core chamber',
      machine: 'generator',
      props: ['cables', 'lamps'],
      mount: [5, 4],
      socket: [6, 4],
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'predict', 'speed'],
    },
    boss: true,
    titleKey: 'lab-boss.title',
    missionKey: 'lab-boss.mission',
    concepts: ['seq', 'turn', 'collect', 'carry'],
    world: {
      schemaVersion: 1,
      map: ['#######', '#.b..##', '####b##', '####cP.', '######.'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'collect_all_batteries',
        },
        {
          type: 'deliver_all_crates',
        },
        {
          type: 'reach',
          x: 6,
          y: 4,
        },
        {
          type: 'wave',
          x: 6,
          y: 4,
        },
      ],
      maxActions: 200,
    },
    commands: ['wave', 'move', 'turn_right', 'turn_left', 'pick_up', 'drop'],
    features: [],
    blockLimit: 22,
    starTarget: 16,
    hints: [
      {
        type: 'nudge',
        textKey: 'lab-boss.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'lab-boss.example',
        source: 'drop()\nturn_left()',
      },
      {
        type: 'partial',
        lines: 3,
      },
    ],
    referenceSolution:
      'move()\npick_up()\nmove()\nmove()\nturn_right()\nmove()\npick_up()\nmove()\npick_up()\nturn_left()\nmove()\ndrop()\nmove()\nturn_right()\nmove()\nwave()',
  },
];

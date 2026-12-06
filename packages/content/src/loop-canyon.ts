import type { LevelDefinition } from './level';
import { canyonMessages } from './messages/canyon.en';
export const loopCanyon: LevelDefinition[] = [
  {
    id: 'can-01',
    messages: canyonMessages['can-01'],
    region: 'loop-canyon',
    order: 1,
    boss: false,
    titleKey: 'can-01.title',
    missionKey: 'can-01.mission',
    room: {
      theme: 'sandstone',
      machine: 'track',
      props: ['rails', 'girders'],
      mount: [2, 0],
      socket: [6, 1],
    },
    story: {
      system: 'Track joint',
      intro: ['Repeat my steps.'],
      win: ['Clickety-clack! The rails fit together.'],
      failure: 'Hmm. Shall we count that stretch again?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: { blocks: ['move'], count: 6 },
    concepts: ['loop.repeat'],
    world: {
      schemaVersion: 1,
      map: ['#######', '.......', '#######'],
      robot: {
        x: 0,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 6,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move'],
    features: ['for'],
    blockLimit: 3,
    starTarget: 2,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-01.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-01.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(6):\n    move()',
  },
  {
    id: 'can-02',
    messages: canyonMessages['can-02'],
    region: 'loop-canyon',
    order: 2,
    boss: false,
    titleKey: 'can-02.title',
    missionKey: 'can-02.mission',
    room: {
      theme: 'mesa',
      machine: 'signal',
      props: ['pipes', 'tank'],
      mount: [2, 0],
      socket: [4, 1],
    },
    story: {
      system: 'Signal lamp',
      intro: ['Wave after the last step.'],
      win: ['Green light! It saw my wave.'],
      failure: 'My wheels expected another corner.',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'predict', 'speed'],
    },
    pattern: { blocks: ['move'], count: 3 },
    concepts: ['loop.repeat'],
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
    features: ['for'],
    blockLimit: 3,
    starTarget: 3,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-02.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-02.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(3):\n    move()\nwave()',
  },
  {
    id: 'can-03',
    messages: canyonMessages['can-03'],
    region: 'loop-canyon',
    order: 3,
    boss: false,
    titleKey: 'can-03.title',
    missionKey: 'can-03.mission',
    room: {
      theme: 'amethyst',
      machine: 'turbine',
      props: ['windows', 'lamps'],
      mount: [2, 0],
      socket: [1, 1],
    },
    story: {
      system: 'Ridge turbine',
      intro: ['Grab each battery.'],
      win: ['All charged! Feel that breeze!'],
      failure: 'Is that snack inside my repeat?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'speed'],
    },
    pattern: { blocks: ['move', 'pick_up'], count: 3 },
    concepts: ['loop.repeat', 'loop.pattern'],
    world: {
      schemaVersion: 1,
      map: ['######', '#.bbb#', '######'],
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
    commands: ['move', 'pick_up'],
    features: ['for'],
    blockLimit: 4,
    starTarget: 3,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-03.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-03.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(3):\n    move()\n    pick_up()',
  },
  {
    id: 'can-04',
    easierVariant: 'can-04-small',
    messages: canyonMessages['can-04'],
    region: 'loop-canyon',
    order: 4,
    boss: false,
    titleKey: 'can-04.title',
    missionKey: 'can-04.mission',
    room: {
      theme: 'sandstone',
      machine: 'cable',
      props: ['rails', 'girders'],
      mount: [2, 0],
      socket: [3, 1],
    },
    story: {
      system: 'Cable car',
      intro: ['Climb the stairs.'],
      win: ['The cable car reached the top!'],
      failure: 'Which way am I facing now?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: { blocks: ['move', 'turn_left', 'move', 'turn_right'], count: 3 },
    concepts: ['loop.repeat', 'loop.pattern'],
    world: {
      schemaVersion: 1,
      map: ['#####', '###..', '##..#', '#..##', '..###', '#####'],
      heights: [
        [0, 0, 0, 0, 0],
        [0, 0, 0, 3, 3],
        [0, 0, 2, 2, 0],
        [0, 1, 1, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
      ],
      robot: {
        x: 0,
        y: 4,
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
    commands: ['move', 'turn_left', 'turn_right'],
    features: ['for'],
    blockLimit: 6,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-04.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-04.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'for i in range(3):\n    move()\n    turn_left()\n    move()\n    turn_right()',
  },
  {
    id: 'can-05',
    bugKind: 'count',
    messages: canyonMessages['can-05'],
    region: 'loop-canyon',
    order: 5,
    boss: false,
    titleKey: 'can-05.title',
    missionKey: 'can-05.mission',
    room: {
      theme: 'mesa',
      machine: 'gate',
      props: ['pipes', 'tank'],
      mount: [2, 0],
      socket: [3, 1],
    },
    story: {
      system: 'Crossing gate',
      intro: ['Stop before the hole.'],
      win: ['Phew! That gate swings again.'],
      failure: 'I kept going and going!',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: { blocks: ['move'], count: 2 },
    concepts: ['loop.repeat', 'loop.pattern', 'debug.find', 'debug.fix'],
    world: {
      schemaVersion: 1,
      map: ['######', '#...o#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'wave',
          x: 3,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'wave'],
    features: ['for'],
    starterSource: 'for i in range(3):\n    move()\nwave()',
    blockLimit: 4,
    starTarget: 3,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-05.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-05.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(2):\n    move()\nwave()',
  },
  {
    id: 'can-06',
    easierVariant: 'can-06-small',
    messages: canyonMessages['can-06'],
    region: 'loop-canyon',
    order: 6,
    boss: false,
    titleKey: 'can-06.title',
    missionKey: 'can-06.mission',
    room: {
      theme: 'amethyst',
      machine: 'water',
      props: ['windows', 'lamps'],
      mount: [2, 0],
      socket: [1, 1],
    },
    story: {
      system: 'Water tower',
      intro: ['Turn at each corner.'],
      win: ['Four corners! The tank is full.'],
      failure: 'Which corner still has a snack?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'speed'],
    },
    pattern: { blocks: ['move', 'move', 'pick_up', 'turn_right'], count: 4 },
    concepts: ['loop.repeat', 'loop.pattern'],
    world: {
      schemaVersion: 1,
      map: ['#####', '.b.b#', '#.#.#', '#b.b#', '#####'],
      robot: {
        x: 0,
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
    commands: ['move', 'pick_up', 'turn_right'],
    features: ['for'],
    blockLimit: 7,
    starTarget: 6,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-06.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-06.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'move()\nfor i in range(4):\n    move()\n    move()\n    pick_up()\n    turn_right()',
  },
  {
    id: 'can-07',
    messages: canyonMessages['can-07'],
    region: 'loop-canyon',
    order: 7,
    boss: false,
    titleKey: 'can-07.title',
    missionKey: 'can-07.mission',
    room: {
      theme: 'sandstone',
      machine: 'points',
      props: ['rails', 'girders'],
      mount: [2, 0],
      socket: [4, 2],
    },
    story: {
      system: 'Points switch',
      intro: ['Turn after the repeat.'],
      win: ['The points picked a new track!'],
      failure: 'Did my turn happen too soon?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'predict', 'speed'],
    },
    pattern: { blocks: ['move'], count: 3 },
    concepts: ['loop.repeat', 'loop.pattern'],
    world: {
      schemaVersion: 1,
      map: ['######', '#....#', '####.#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'reach',
          x: 4,
          y: 2,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_right'],
    features: ['for'],
    blockLimit: 4,
    starTarget: 4,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-07.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-07.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(3):\n    move()\nturn_right()\nmove()',
  },
  {
    id: 'can-08',
    bugKind: 'placement',
    messages: canyonMessages['can-08'],
    region: 'loop-canyon',
    order: 8,
    boss: false,
    titleKey: 'can-08.title',
    missionKey: 'can-08.mission',
    room: {
      theme: 'mesa',
      machine: 'crystal',
      props: ['pipes', 'tank'],
      mount: [2, 0],
      socket: [1, 1],
    },
    story: {
      system: 'Crystal cave',
      intro: ['Grab after the repeat.'],
      win: ['Look! The whole cave sparkles.'],
      failure: 'My grabber woke up too early!',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: { blocks: ['move'], count: 3 },
    concepts: ['loop.repeat', 'loop.pattern', 'debug.find', 'debug.fix'],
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
    commands: ['move', 'pick_up'],
    features: ['for'],
    starterSource: 'for i in range(3):\n    move()\n    pick_up()',
    blockLimit: 4,
    starTarget: 3,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-08.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-08.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution: 'for i in range(3):\n    move()\npick_up()',
  },
  {
    id: 'can-09',
    easierVariant: 'can-09-small',
    messages: canyonMessages['can-09'],
    region: 'loop-canyon',
    order: 9,
    boss: false,
    titleKey: 'can-09.title',
    missionKey: 'can-09.mission',
    room: {
      theme: 'amethyst',
      machine: 'platform',
      props: ['windows', 'lamps'],
      mount: [2, 0],
      socket: [1, 1],
    },
    story: {
      system: 'Platform lights',
      intro: ['Repeat a whole row.'],
      win: ['Both platforms glow! I could dance.'],
      failure: 'Where does the next row begin?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: {
      blocks: ['repeat', 'turn_right', 'move', 'turn_right'],
      count: 2,
    },
    concepts: ['loop.repeat', 'loop.pattern', 'loop.nested'],
    world: {
      schemaVersion: 1,
      map: ['######', '#.bbb#', '#bbb.#', '######'],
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
    commands: ['move', 'pick_up', 'turn_right'],
    features: ['for'],
    blockLimit: 8,
    starTarget: 7,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-09.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-09.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'for i in range(2):\n    for j in range(3):\n        move()\n        pick_up()\n    turn_right()\n    move()\n    turn_right()',
  },
  {
    id: 'can-10',
    easierVariant: 'can-10-small',
    messages: canyonMessages['can-10'],
    region: 'loop-canyon',
    order: 10,
    boss: false,
    titleKey: 'can-10.title',
    missionKey: 'can-10.mission',
    room: {
      theme: 'sandstone',
      machine: 'freight',
      props: ['rails', 'girders'],
      mount: [2, 0],
      socket: [0, 1],
    },
    story: {
      system: 'Freight lift',
      intro: ['Take each box to stripes.'],
      win: ['Every parcel has a platform!'],
      failure: 'Which stripes needs this box?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'speed'],
    },
    pattern: { blocks: ['move', 'pick_up', 'move', 'drop'], count: 3 },
    concepts: ['loop.repeat', 'loop.pattern'],
    world: {
      schemaVersion: 1,
      map: ['#######', '.cPcPcP', '#######'],
      robot: {
        x: 0,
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
    commands: ['move', 'pick_up', 'drop'],
    features: ['for'],
    blockLimit: 6,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-10.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-10.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'for i in range(3):\n    move()\n    pick_up()\n    move()\n    drop()',
  },
  {
    id: 'can-11',
    bugKind: 'count',
    messages: canyonMessages['can-11'],
    region: 'loop-canyon',
    order: 11,
    boss: false,
    titleKey: 'can-11.title',
    missionKey: 'can-11.mission',
    room: {
      theme: 'mesa',
      machine: 'beacon',
      props: ['pipes', 'tank'],
      mount: [2, 0],
      socket: [4, 4],
    },
    story: {
      system: 'Lookout beacon',
      intro: ['Fix the smaller repeat.'],
      win: ['That beacon can see for miles!'],
      failure: 'Was that little repeat too short?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'speed'],
    },
    pattern: { blocks: ['repeat', 'turn_right'], count: 2 },
    concepts: [
      'loop.repeat',
      'loop.pattern',
      'loop.nested',
      'debug.find',
      'debug.fix',
    ],
    world: {
      schemaVersion: 1,
      map: ['######', '#....#', '####.#', '####.#', '####.#', '######'],
      robot: {
        x: 1,
        y: 1,
        facing: 'E',
      },
      goals: [
        {
          type: 'wave',
          x: 4,
          y: 4,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'turn_right', 'wave'],
    features: ['for'],
    starterSource:
      'for i in range(2):\n    for j in range(2):\n        move()\n    turn_right()\nwave()',
    blockLimit: 5,
    starTarget: 5,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-11.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-11.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'for i in range(2):\n    for j in range(3):\n        move()\n    turn_right()\nwave()',
  },
  {
    id: 'can-12',
    easierVariant: 'can-12-small',
    messages: canyonMessages['can-12'],
    region: 'loop-canyon',
    order: 12,
    boss: false,
    titleKey: 'can-12.title',
    missionKey: 'can-12.mission',
    room: {
      theme: 'amethyst',
      machine: 'dynamo',
      props: ['windows', 'lamps'],
      mount: [2, 0],
      socket: [1, 1],
    },
    story: {
      system: 'Rim dynamo',
      intro: ['Grab batteries around the track.'],
      win: ['Every ridge light is twinkling!'],
      failure: 'Which side still has lights?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'speed'],
    },
    pattern: { blocks: ['repeat', 'turn_right'], count: 4 },
    concepts: ['loop.repeat', 'loop.pattern', 'loop.nested'],
    world: {
      schemaVersion: 1,
      map: ['######', '.bbbb#', '#b##b#', '#b##b#', '#bbbb#', '######'],
      robot: {
        x: 0,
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
    commands: ['move', 'pick_up', 'turn_right'],
    features: ['for'],
    blockLimit: 7,
    starTarget: 6,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-12.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-12.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'move()\nfor i in range(4):\n    for j in range(3):\n        move()\n        pick_up()\n    turn_right()',
  },
  {
    id: 'can-boss',
    easierVariant: 'can-boss-small',
    messages: canyonMessages['can-boss'],
    region: 'loop-canyon',
    order: 13,
    boss: true,
    titleKey: 'can-boss.title',
    missionKey: 'can-boss.mission',
    room: {
      theme: 'sandstone',
      machine: 'clock',
      props: ['rails', 'girders'],
      mount: [2, 0],
      socket: [3, 1],
    },
    story: {
      system: 'Station clock',
      intro: ['Send the train around.'],
      win: ['All aboard! Our Loop Line lives!'],
      failure: 'Can the station clock see me?',
    },
    ui: {
      mode: 'plan',
      controls: ['go', 'undo', 'clear', 'step', 'predict', 'speed'],
    },
    pattern: { blocks: ['repeat', 'pick_up', 'turn_right'], count: 4 },
    concepts: ['loop.repeat', 'loop.pattern', 'loop.nested'],
    world: {
      schemaVersion: 1,
      map: [
        '#######',
        '.bcP.b#',
        '#.###.#',
        '#.###.#',
        '#.###.#',
        '#b...b#',
        '#######',
      ],
      robot: {
        x: 0,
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
          x: 3,
          y: 1,
        },
        {
          type: 'wave',
          x: 3,
          y: 1,
        },
      ],
      maxActions: 200,
    },
    commands: ['move', 'pick_up', 'turn_right', 'drop', 'wave'],
    features: ['for'],
    blockLimit: 12,
    starTarget: 11,
    hints: [
      {
        type: 'nudge',
        textKey: 'can-boss.nudge',
      },
      {
        type: 'show_failure',
      },
      {
        type: 'example',
        textKey: 'can-boss.example',
        source: 'for i in range(2):\n    wave()',
      },
      {
        type: 'partial',
        lines: 1,
      },
    ],
    referenceSolution:
      'move()\nfor i in range(4):\n    for j in range(4):\n        move()\n    pick_up()\n    turn_right()\nmove()\npick_up()\nmove()\ndrop()\nwave()',
  },
];

export const moods = [
  'sleepy',
  'idle',
  'happy',
  'curious',
  'surprised',
  'dizzy',
  'proud',
  'worried',
] as const;
export type Mood = (typeof moods)[number];
export const openingLines = [
  'Whoa! Hello!',
  "I'm {robot}.",
  "I only do what I'm told.",
  "Teach me well and one day I'll learn by myself!",
  'Will you give me instructions?',
];
export const lessons = [
  {
    intro: ["Tap wave to say hello."],
    win: ['I waved! That was your first instruction!'],
    system: 'Wake light',
  },
  {
    intro: ["Move to my light."],
    win: ['Two steps! My charger is humming.'],
    system: 'Charging light',
  },
  {
    intro: ["Walk to the ring. Wave there."],
    win: ['A list of instructions is called a program.', 'You just wrote one!'],
    system: 'Signal tower',
  },
  {
    intro: ["Turn toward the light."],
    win: ['I turned the corner! Hello, hallway lights!'],
    system: 'Hallway lights',
  },
  {
    intro: ["Take the left turn."],
    win: ['Left turn! The lift is awake!'],
    system: 'Lift',
  },
  {
    intro: ["Fix my turn."],
    win: ['You fixed my route! The fan spins again.'],
    system: 'Air vents',
  },
  {
    intro: ["Pick up my battery."],
    win: ['Slurp! The pump is running!'],
    system: 'Water pump',
  },
  {
    intro: ["Pick up both batteries."],
    win: ['Both batteries! The greenhouse lights are on.'],
    system: 'Greenhouse',
  },
  {
    intro: ["Fix my battery plan."],
    win: ['One more step woke the radio!'],
    system: 'Radio',
  },
  {
    intro: ["Go around the hole."],
    win: ['Solid ground! The bridge is ready.'],
    system: 'Bridge',
  },
  {
    intro: ["Put the box on stripes."],
    win: ['Delivery complete! The crane is awake.'],
    system: 'Crane',
  },
  {
    intro: ["Fix my box delivery."],
    win: ['Nice repair! The workshop doors opened.'],
    system: 'Workshop doors',
  },
  {
    intro: ["Batteries go in my tummy.", "The box goes on the stripes!"],
    win: ['We did it! Beep-boop!'],
    system: 'Generator',
  },
] as const;
export const prompts = {
  go: "Press GO and I'll do them all, in order!",
  counts: ['One!', 'Two!'],
  snack: 'Snack! Mmm, electric.',
  yawn: 'Yaaawn…',
  waveHint: 'Which block can I do while standing still?',
  moveHint: 'Count the spaces between me and my light.',
};
export const reactions: Record<string, readonly [string, string, ...string[]]> =
  {
    bumped_wall: [
      "Ouch! Walls don't move. Noted.",
      'Bonk! My antenna found a wall.',
    ],
    left_the_map: ['Whoa! Where did the floor go?', 'My map ends right here!'],
    fell_in_hole: [
      "Whoaaa! ...I really don't like holes.",
      'Eep! That floor had a missing piece!',
    ],
    nothing_to_pick_up: ['I grabbed... air?', 'Hmm. Invisible snack?'],
    hands_full: [
      'My arms are already full!',
      'Two boxes? I only have two hands!',
    ],
    nothing_to_drop: [
      'I dropped… absolutely nothing!',
      'Where did my box go?',
    ],
    tile_occupied: [
      'Oops! This spot has company.',
      'Someone parked something here!',
    ],
    too_many_actions: [
      'Phew! That was my last step.',
      'My step counter just beeped!',
    ],
    reach: [
      'I stopped here. Where’s my switch?',
      'Is my light over there?',
      'You said move, so I moved!',
    ],
    collect_all_batteries: [
      'I can still smell a snack!',
      'Another battery is blinking!',
    ],
    deliver_all_crates: [
      'That box is waiting for a ride!',
      'Where are the stripes?',
    ],
    wave: ['My waving arm is ready!', 'Did somebody order a wave?'],
    wave_at: ['Hello? Is this my waving spot?', 'Where should I say hello?'],
    runtime_error: ['Beep? I lost my place!', 'Hmm. Can we look together?'],
  };
export const clues: Record<string, string> = {
  bumped_wall: 'Check which way I’m facing.',
  left_the_map: 'Look at the edge beside me.',
  fell_in_hole: 'Look at the tile ahead of that step.',
  nothing_to_pick_up: 'Check the tile under me.',
  hands_full: 'Look at my cargo.',
  nothing_to_drop: 'Where did I last pick something up?',
  tile_occupied: 'Look at the tile under me.',
  too_many_actions: 'Check how far I travelled.',
  reach: 'Look for my glowing tile.',
  collect_all_batteries: 'Look for lightning marks on the floor.',
  deliver_all_crates: 'Can you spot the stripes?',
  wave: 'Check the blocks I ran.',
  wave_at: 'Look for the hand sign.',
  runtime_error: 'Look at the highlighted block.',
};

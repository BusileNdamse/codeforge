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
    intro: ['Can you tell me to wave?', 'Tap the wave block!'],
    win: ['I waved! That was your first instruction!'],
    system: 'Wake light',
  },
  {
    intro: [
      'That lightning mark is my charging pad.',
      'Each move is one step!',
    ],
    win: ['Two steps! My charger is humming.'],
    system: 'Charging pad',
  },
  {
    intro: [
      'New trick! Build me a list of blocks.',
      'Try the moves first. Add a wave last.',
    ],
    win: ['A list of instructions is called a program.', 'You just wrote one!'],
    system: 'Signal tower',
  },
  {
    intro: ['Turning means I spin on the spot.', 'MY left and MY right!'],
    win: ['I turned the corner! Hello, hallway lights!'],
    system: 'Hallway lights',
  },
  {
    intro: ['Which way should my nose point?'],
    win: ['Left turn! The lift is awake!'],
    system: 'Lift',
  },
  {
    intro: [
      'Bugs like to hide.',
      'Press Step to watch me one block at a time!',
    ],
    win: ['You fixed my route! The fan spins again.'],
    system: 'Air vents',
  },
  {
    intro: ['I smell a battery. Snack time?'],
    win: ['Slurp! The pump is running!'],
    system: 'Water pump',
  },
  {
    intro: ['Two snacks? Best day ever!'],
    win: ['Both batteries! The greenhouse lights are on.'],
    system: 'Greenhouse',
  },
  {
    intro: ['My plan stops a little early.'],
    win: ['One more step woke the radio!'],
    system: 'Radio',
  },
  {
    intro: ['Gulp. Can we go around that hole?'],
    win: ['Solid ground! The bridge is ready.'],
    system: 'Bridge',
  },
  {
    intro: ['Shall we deliver that crate?'],
    win: ['Delivery complete! The crane is awake.'],
    system: 'Crane',
  },
  {
    intro: ['My crate went round the wrong corner.'],
    win: ['Nice repair! The workshop doors opened.'],
    system: 'Workshop doors',
  },
  {
    intro: ['First, get the nearest battery.'],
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
  moveHint: 'Count the spaces between me and my pad.',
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
      'Two crates? I only have two hands!',
    ],
    nothing_to_drop: [
      'I dropped… absolutely nothing!',
      'Where did my crate go?',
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
      'Is my charging pad over there?',
      'You said move, so I moved!',
    ],
    collect_all_batteries: [
      'I can still smell a snack!',
      'Another battery is blinking!',
    ],
    deliver_all_crates: [
      'That crate is waiting for a ride!',
      'Which pad needs my delivery?',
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
  deliver_all_crates: 'Can you spot the striped pad?',
  wave: 'Check the blocks I ran.',
  wave_at: 'Look for the hand sign.',
  runtime_error: 'Look at the highlighted block.',
};

const player = (text: string) => ({ audience: 'player', text }) as const;
export const en = {
  describe_move: player('Move one tile forward.'),
  describe_turn_left: player('Turn left without moving.'),
  describe_turn_right: player('Turn right without moving.'),
  describe_pick_up: player('Collect a battery or lift a crate on this tile.'),
  describe_drop: player('Put the crate down on this tile.'),
  describe_wave: player('Wave from this tile.'),
  describe_path_clear: player('Is the tile ahead safe to enter?'),
  describe_on_battery: player('Is there a battery on this tile?'),
  describe_on_crate: player('Is there a crate on this tile?'),
  describe_carrying_crate: player('Is {robot} holding a crate?'),
  describe_at_goal: player('Is {robot} on a marked reach or wave tile?'),
  success: player('You did it! {robot} used {n} blocks.'),
  success_one: player('You did it! {robot} used 1 block.'),
  bumped_wall: player(
    "Line {line}: A wall blocked {robot}'s way! Check which way {robot} is facing.",
  ),
  left_the_map: player(
    'Line {line}: That step would take {robot} off the map! Look at the edge.',
  ),
  fell_in_hole: player(
    'Line {line}: {robot} fell into a hole! Look at the tile ahead of that step.',
  ),
  nothing_to_pick_up: player(
    'Line {line}: There’s nothing here for {robot} to pick up. Check the tile under {robot}.',
  ),
  hands_full: player(
    'Line {line}: {robot} is already holding a crate. Look at {robot}’s cargo.',
  ),
  nothing_to_drop: player(
    'Line {line}: {robot}’s hands are empty. Check where {robot} last picked something up.',
  ),
  tile_occupied: player(
    'Line {line}: There’s already an item here. Look at the tile under {robot}.',
  ),
  too_many_actions: player(
    'Line {line}: {robot} ran out of steps. Check how far {robot} travelled.',
  ),
  collect_all_batteries: player(
    '{robot} stopped with batteries still on the floor. Look for their lightning marks.',
  ),
  reach: player('{robot} stopped outside the ring. Look for the glowing tile.'),
  deliver_all_crates: player(
    'A crate is away from its pad. Look for the striped tile.',
  ),
  wave: player('{robot} hasn’t waved yet. Check the blocks {robot} ran.'),
  wave_at: player(
    '{robot} hasn’t waved on the marked tile. Look for the hand sign.',
  ),
  runtime_error: player('Line {line}: {detail}'),
  runtime_help: player('Line {line}: {robot} needs help. Ask a grown-up.'),
} as const;
export type MessageKey = keyof typeof en;

# Authoring a CodeForge world

A world definition describes Bolt’s starting position and what the player must achieve. Use `schemaVersion: 1`, a rectangular `map`, a `robot`, and a nonempty `goals` list. Pass the object or its JSON text to `parseWorld`. A valid definition includes the default action budget. On error, the returned array identifies each problem by path and message. For example, `["map", 2]` identifies the third row.

## Drawing the map

Use 1–16 rows of equal width, with 1–16 characters per row. Spaces count as invalid characters.

| Symbol | Meaning                            |
| ------ | ---------------------------------- |
| `.`    | Empty floor                        |
| `#`    | Wall                               |
| `o`    | Hole                               |
| `P`    | Delivery pad. Bolt can stand here. |
| `b`    | Battery on floor                   |
| `c`    | Crate on floor                     |

Coordinates start at `(0, 0)` in the top-left corner. Moving east adds one to x. Moving south adds one to y. North subtracts one from y and west subtracts one from x. Set `robot.facing` to `N`, `E`, `S` or `W`. Start Bolt on empty floor or a pad. Goal coordinates can point to walkable floor under an item.

The optional `heights` grid uses the same rows and columns as `map`. Give each tile a whole number from 0 to 8. An omitted grid means every tile is at height 0. The toy view raises each tile by its height and the simple view draws step marks. Movement, sensors and goals use the map coordinates.

## Choosing goals

| Goal                               | When it is met                                                                                             |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `{"type":"reach","x":2,"y":1}`     | Bolt currently stands at (2, 1). Leaving the tile makes this goal unmet again.                             |
| `{"type":"collect_all_batteries"}` | Bolt has picked up every battery. Include at least one battery.                                            |
| `{"type":"deliver_all_crates"}`    | Every crate rests on a pad. Include at least one crate and at least one pad per crate.                     |
| `{"type":"wave"}`                  | Bolt has waved at least once.                                                                              |
| `{"type":"wave","x":2,"y":1}`      | Bolt has waved at (2, 1). This stays met after Bolt leaves. Supply both coordinates for a positioned wave. |

Each goal must be distinct. Bolt wins when all goals are met together after a successful action. Later commands are ignored. An empty or unfinished program has outcome `incomplete` while its final snapshot is still `running`.

## Budget, items and failure

`maxActions` accepts whole numbers from 0 to 1000 and defaults to 200. Turns, waves, pickups and drops each cost one action, just like movement. Picking up a battery absorbs it even while Bolt holds a crate. Dropping requires an empty floor tile or pad under Bolt.

The first failed attempt ends the run. Its event records Bolt’s position in the failure snapshot and the zero-based index of the attempted command. The replay counts that attempt in `actionsUsed`. For example, with a limit of 3, an attempted fourth action produces a fourth snapshot after the start and a `too_many_actions` failure. Only three actions could have changed the world.

| Failure reason       | Message for the learner                                         | Bolt in the failure snapshot                       |
| -------------------- | --------------------------------------------------------------- | -------------------------------------------------- |
| `bumped_wall`        | A wall blocked Bolt’s way! Try turning first.                   | On the original tile, facing the wall.             |
| `left_the_map`       | That step would take Bolt off the map!                          | On the edge tile, facing out.                      |
| `fell_in_hole`       | Bolt fell into a hole! Can you find a path around it?           | On the hole tile, facing the direction of travel.  |
| `nothing_to_pick_up` | There’s nothing here for Bolt to pick up.                       | On the empty pickup tile.                          |
| `hands_full`         | Bolt is already holding a crate. Put it down first.             | On the tile holding the second crate.              |
| `nothing_to_drop`    | Bolt’s hands are empty.                                         | On the attempted drop tile.                        |
| `tile_occupied`      | There’s already an item here. Find an empty tile for the crate. | On the occupied drop tile.                         |
| `too_many_actions`   | Bolt ran out of steps. Can you find a shorter program?          | On the tile and facing from the previous snapshot. |

## Example 1 · Wave at the end of a corridor

```json
{
  "schemaVersion": 1,
  "map": ["#####", "#...#", "#####"],
  "robot": { "x": 1, "y": 1, "facing": "E" },
  "goals": [
    { "type": "reach", "x": 3, "y": 1 },
    { "type": "wave", "x": 3, "y": 1 }
  ],
  "maxActions": 3
}
```

Use `move_forward`, `move_forward`, `wave`. After two steps Bolt is at (3, 1). The third action records the wave and completes the world.

## Example 2 · Deliver a crate

```json
{
  "schemaVersion": 1,
  "map": ["######", "#.c.P#", "######"],
  "robot": { "x": 1, "y": 1, "facing": "E" },
  "goals": [{ "type": "deliver_all_crates" }]
}
```

Use `move_forward`, `pick_up`, `move_forward`, `move_forward`, `drop`. Bolt picks up the crate at (2, 1), carries it to (4, 1), then drops it on the pad. The final ASCII view shows Bolt’s arrow over the delivered crate. The line below the map reads `Bolt is on: crate, pad`. The snapshot retains the pad, crate and robot separately.

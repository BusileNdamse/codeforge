# Designing a CodeForge level

Register each new region in the content package’s exported `regions` catalogue so CI discovers its levels. For Awakening Lab, add an entry to the region in `packages/content/src/awakening-lab.ts`. Use the next order and a stable level ID. Draw a rectangular world using the symbols in [World design](world-format.md). Pick the robot’s starting direction and a goal that tests one idea. Use a positioned wave when the location matters. Write a short reference in ForgeScript, count its blocks, and set that number as the star target. Allow four extra blocks, or six for the boss.

List every command the child can use in this mission. Compare the list with the union of earlier palettes when identifying a new command. Region 1 uses action blocks and an empty feature list. Choose concept tags from the schema. For a Fix it mission, introduce one edit of its declared kind: replace, insert, remove, change a count, or move a block into or out of a loop. Run it and check that Bolt’s stopping point tells a child something about the repair.

Put the title, mission, nudge and example sentence in `packages/content/src/messages/en.ts`. Read the mission aloud. Keep it to 15 words and use familiar words. The four hints offer a question or observation, the runner’s explanation attached to the stopping block, a tiny read-only example, and a tappable prefix of the reference. Keep the prefix shorter than the solution. A one-block mission has a zero-length prefix.

## Validation

Run `pnpm --filter @codeforge/content test`. The suite prints each reference size, star target and block limit. It checks the Zod schema, unique IDs, uninterrupted region order, a single final boss and at most one new command at each stop. It checks every English key, mission length and the player vocabulary rules.

Each reference must prepare under the declared unlocks, convert to blocks, and simulate to success. The language size must equal the target and fit the limit. In this region maps fit 7 × 7, loops are unavailable and bonus space follows the four/six rule. Each starter must prepare, fit the editor, and fail or leave goals incomplete. The starter must differ from the reference by exactly one edit of the declared kind. Watching the untouched starter is part of the investigation. The reference and starter use block structure and command identity for comparison, independent of generated IDs.

## Awakening Lab

| ID       | Title                  | Teaching idea                                      | Size | Star target |
| -------- | ---------------------- | -------------------------------------------------- | ---: | ----------: |
| lab-01   | Wake up!               | Give one instruction                               |    1 |           1 |
| lab-02   | First steps            | Count two steps                                    |    2 |           2 |
| lab-03   | Walk and wave          | Wave at a specific tile                            |    4 |           4 |
| lab-04   | Turn the corner        | Turn right at a bend                               |    5 |           5 |
| lab-05   | The other way          | Turn left at a bend                                |    4 |           4 |
| lab-06   | Fix it: wrong turn     | Replace the wrong turn                             |    4 |           4 |
| lab-07   | Power up               | Step onto a battery before collecting it           |    5 |           5 |
| lab-08   | Two batteries          | Collect along a two-turn route                     |    8 |           8 |
| lab-09   | Fix it: one step short | Add the missing move                               |    4 |           4 |
| lab-10   | Mind the gap           | Detour around a hole                               |    7 |           7 |
| lab-11   | Crate carrier          | Carry and release a crate                          |    5 |           5 |
| lab-12   | Fix it: tidy up        | Remove the extra move before the turn              |    6 |           6 |
| lab-boss | Restore the power      | Combine collection, delivery and a positioned wave |   16 |          16 |

## Loop Canyon

Stops 1–4, 5–8 and 9–12 form the first three chapters. The station clock is chapter four. Commands carry forward from the lab. Repeat is the new block. A non-debugging mission must fit fewer blocks than its fully expanded reference. CI compiles the reference and starter with the room’s own commands, checks each example for overlapping adjacent commands and simulates every goal. A nested repeat starts counting at one again each time its parent starts a new iteration.

| ID       | Title                      | Teaching idea                                         | Map (w × h) | Reference plan                                                                           | Size | Unrolled size | Star target | Block limit | Machine         |
| -------- | -------------------------- | ----------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- | ---: | ------------: | ----------: | ----------: | --------------- |
| can-01   | Again and again            | Repeat one move six times                             | 7 × 3       | `repeat 6 [move]`                                                                        |    2 |             6 |           2 |           3 | Track joint     |
| can-02   | Count it out               | Choose a count, then wave once                        | 6 × 3       | `repeat 3 [move], wave`                                                                  |    3 |             4 |           3 |           3 | Signal lamp     |
| can-03   | Repeat a pattern           | Repeat a move and a pickup                            | 6 × 3       | `repeat 3 [move, pick_up]`                                                               |    3 |             6 |           3 |           4 | Ridge turbine   |
| can-04   | Staircase                  | Repeat four actions for each ledge                    | 5 × 6       | `repeat 3 [move, turn_left, move, turn_right]`                                           |    5 |            12 |           5 |           6 | Cable car       |
| can-05   | Fix it: one too many       | Fix an off-by-one count before a hole                 | 6 × 3       | `repeat 2 [move], wave`                                                                  |    3 |             3 |           3 |           4 | Crossing gate   |
| can-06   | Round the pillar           | Collect a battery at each corner                      | 5 × 5       | `move, repeat 4 [move, move, pick_up, turn_right]`                                       |    6 |            17 |           6 |           7 | Water tower     |
| can-07   | Loop, then go              | Follow a loop with ordinary commands                  | 6 × 4       | `repeat 3 [move], turn_right, move`                                                      |    4 |             5 |           4 |           4 | Points switch   |
| can-08   | Fix it: inside or outside? | Move the pickup outside the loop                      | 6 × 3       | `repeat 3 [move], pick_up`                                                               |    3 |             4 |           3 |           4 | Crystal cave    |
| can-09   | Loops in loops             | Repeat rows with an inner battery pattern             | 6 × 4       | `repeat 2 [repeat 3 [move, pick_up], turn_right, move, turn_right]`                      |    7 |            18 |           7 |           8 | Platform lights |
| can-10   | Crate run                  | Deliver crates at regular intervals                   | 7 × 3       | `repeat 3 [move, pick_up, move, drop]`                                                   |    5 |            12 |           5 |           6 | Freight lift    |
| can-11   | Fix it: wrong inner count  | Repair the inner count                                | 6 × 6       | `repeat 2 [repeat 3 [move], turn_right], wave`                                           |    5 |             9 |           5 |           6 | Lookout beacon  |
| can-12   | Efficient engineer         | Fit a battery circuit into six blocks                 | 6 × 6       | `move, repeat 4 [repeat 3 [move, pick_up], turn_right]`                                  |    6 |            29 |           6 |           6 | Rim dynamo      |
| can-boss | The Loop Line              | Combine nested travel, delivery and a positioned wave | 7 × 7       | `move, repeat 4 [repeat 4 [move], pick_up, turn_right], move, pick_up, move, drop, wave` |   11 |            30 |          11 |          11 | Station clock   |

## Practice and chapter boundaries

Both regions group stops 1–4, 5–8, 9–12 and the boss into four chapters. On the first clear of each chapter end, offer an optional feeling and a region-specific follow-up. Reflections are separate from the evidence used for mastery.

Author optional missions in the lazy practice catalogue. Each review teaches one concept in its island's theme, with two distinct puzzles for each of the ten concepts. Give the puzzle a stable ID, a new world, a short goal, and a reference that solves it using its palette. A debugging review starts with one wrong block. Allow one extra block in a loop review whenever the limit remains below the unrolled size. Otherwise use the reference size. Run the content tests after changing a world, reference or limit.

Link a smaller mission from its campaign level using `easierVariant`. Use a smaller map and trim at least two reference blocks. Lab-11 and can-10 retain a complete pickup and delivery in four and five blocks respectively. A practice visit preserves the full mission's plan. Five credits are available for completing a maintenance mission. Smaller versions award no currency or stars.

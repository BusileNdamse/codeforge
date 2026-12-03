# Designing a CodeForge level

Register each new region in the content package’s exported `regions` catalogue so CI discovers its levels. For Awakening Lab, add an entry to the region in `packages/content/src/awakening-lab.ts`. Use the next order and a stable level ID. Draw a rectangular world using the symbols in [World design](world-format.md). Pick the robot’s starting direction and a goal that tests one idea. Use a positioned wave when the location matters. Write a short reference in ForgeScript, count its blocks, and set that number as the star target. Allow four extra blocks, or six for the boss.

List every command the child can use in this mission. Compare the list with the union of earlier palettes when identifying a new command. Region 1 uses action blocks and an empty feature list. Choose concept tags from the schema. For a Fix it mission, start with the working document and make one or two deliberate edits. Run it and check that Bolt’s stopping point tells a child something about the repair.

Put the title, mission, nudge and example sentence in `packages/content/src/messages/en.ts`. Read the mission aloud. Keep it to 15 words and use familiar words. The four hints offer a question or observation, the runner’s explanation attached to the stopping block, a tiny read-only example, and a tappable prefix of the reference. Keep the prefix shorter than the solution. A one-block mission has a zero-length prefix.

## Validation

Run `pnpm --filter @codeforge/content test`. The suite prints each reference size, star target and block limit. It checks the Zod schema, unique IDs, uninterrupted region order, a single final boss and at most one new command at each stop. It checks every English key, mission length and the player vocabulary rules.

Each reference must prepare under the declared unlocks, convert to blocks, and simulate to success. The language size must equal the target and fit the limit. In this region maps fit 7 × 7, loops are unavailable and bonus space follows the four/six rule. Each starter must prepare, fit the editor, and fail or leave goals incomplete. A block edit distance of at most two allows insertion, deletion or replacement. The reference and starter use block structure and command identity for comparison, independent of generated IDs.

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
| lab-09   | Fix it: one step short | Insert a missing move                              |    4 |           4 |
| lab-10   | Mind the gap           | Detour around a hole                               |    7 |           7 |
| lab-11   | Crate carrier          | Carry and release a crate                          |    5 |           5 |
| lab-12   | Fix it: tidy up        | Remove a wall bump and a spare wave                |    6 |           6 |
| lab-boss | Restore the power      | Combine collection, delivery and a positioned wave |   16 |          16 |

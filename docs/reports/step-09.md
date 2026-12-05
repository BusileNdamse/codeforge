## 1. Summary

Loop Canyon adds 12 stations and a railway boss to CodeForge. Restoring the lab opens the airship route. In the canyon, children build repeats, count through nested loops, catch Glitch and restore the Loop Line. Their field notes, certificate and downloadable Python file record what they accomplished. The work is on the local `step/09-loop-canyon` branch from `3848bb8`.

## 2. Step 8D follow-ups

- **A1.** The certificate uses day, a written month in the device locale, and year. English month names provide a fallback. Tests cover English, French and an invalid locale. The certificate is the only player-facing calendar date.
- **A2.** Glitch uses the editor’s icons, labels and block colours. Indentation shows which blocks belong inside a repeat. The change animation still distinguishes inserted and removed blocks.
- **A3.** Two intersecting rings surround the glowing gyro hub on the portrait, in all four world orientations and during installation. The portrait’s motion respects the device preference. The app icons depict the original unequipped Bolt.
- **A4.** The algorithm note uses the saved generator solution. A 16-instruction solve reads “You can write an algorithm: your winning plan restored the generator in 16 instructions.” Older profiles can use their recorded boss size.

## 3. Loop iteration

A ForgeScript `for` header reports the one-based iteration index and the number of elements in its evaluated range. A frame keeps an immutable snapshot of all active repeats. The editor locates their blocks by source line, including when an inner repeat restarts. Property tests compare the indices on each executed action with the expected outer and inner sequence. `unrolledSize` recursively counts expanded commands. The existing block count still counts each repeat header once.

## 4. Sky map and journey

The sky chart shows all seven islands. Lab lights reflect restored rooms. The canyon becomes selectable after the generator clear, while the five later regions show their names and a question mark. Continue opens the next unfinished stop of the current region. The profile remembers its island and first journey. The skippable three-scene flight takes about 19.5 seconds and takes the inventor and Bolt from the dock to the broken canyon railway.

## 5. Loop Canyon

Sandstone, mesa and amethyst rooms line the Loop Line. The station clock overlooks the track, with turbines on the ridges and crystals in the canyon. Each completed stop lights a stretch of track and restores its machine. The boss starts the train. Reduced motion parks it at the station. The four chapters cover stops 1–4, 5–8, 9–12 and the boss.

| ID       | Title                      | Teaching idea                                         | Map (w × h) | Reference plan                                                                           | Size | Unrolled size | Star target | Block limit | Machine         |
| -------- | -------------------------- | ----------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- | ---: | ------------: | ----------: | ----------: | --------------- |
| can-01   | Again and again            | Repeat one move six times                             | 7 × 3       | `repeat 6 [move]`                                                                        |    2 |             6 |           2 |           3 | Track joint     |
| can-02   | Count it out               | Choose a count, then wave once                        | 6 × 3       | `repeat 3 [move], wave`                                                                  |    3 |             4 |           3 |           3 | Signal lamp     |
| can-03   | Repeat a pattern           | Repeat a move and a pickup                            | 6 × 3       | `repeat 3 [move, pick_up]`                                                               |    3 |             6 |           3 |           4 | Ridge turbine   |
| can-04   | Staircase                  | Repeat four actions for each ledge                    | 5 × 6       | `repeat 3 [move, turn_left, move, turn_right]`                                           |    5 |            12 |           5 |           6 | Cable car       |
| can-05   | Fix it: one too many       | Fix an off-by-one count before a hole                 | 6 × 3       | `repeat 2 [move], wave`                                                                  |    3 |             3 |           3 |           4 | Crossing gate   |
| can-06   | Round the pillar           | Collect a battery at each corner                      | 5 × 5       | `move, repeat 4 [move, move, pick_up, turn_right]`                                       |    6 |            17 |           6 |           7 | Water tower     |
| can-07   | Loop, then go              | Follow a loop with ordinary commands                  | 6 × 4       | `repeat 3 [move], turn_right, move`                                                      |    4 |             5 |           4 |           4 | Points switch   |
| can-08   | Fix it: inside or outside? | Move the pickup outside the repeat                    | 6 × 3       | `repeat 3 [move], pick_up`                                                               |    3 |             4 |           3 |           4 | Crystal cave    |
| can-09   | Loops in loops             | Repeat rows with an inner battery pattern             | 6 × 4       | `repeat 2 [repeat 3 [move, pick_up], turn_right, move, turn_right]`                      |    7 |            18 |           7 |           8 | Platform lights |
| can-10   | Crate run                  | Deliver crates at regular intervals                   | 7 × 3       | `repeat 3 [move, pick_up, move, drop]`                                                   |    5 |            12 |           5 |           6 | Freight lift    |
| can-11   | Fix it: wrong inner count  | Repair the inner count                                | 6 × 6       | `repeat 2 [repeat 3 [move], turn_right], wave`                                           |    5 |             9 |           5 |           6 | Lookout beacon  |
| can-12   | Efficient engineer         | Fit a battery circuit into six blocks                 | 6 × 6       | `move, repeat 4 [repeat 3 [move, pick_up], turn_right]`                                  |    6 |            29 |           6 |           6 | Rim dynamo      |
| can-boss | The Loop Line              | Combine nested travel, delivery and a positioned wave | 7 × 7       | `move, repeat 4 [repeat 4 [move], pick_up, turn_right], move, pick_up, move, drop, wave` |   11 |            30 |          11 |          11 | Station clock   |

## 6. Teaching loops

Bolt gathers six move blocks into a single repeat. A hand points to the repeat, its body and its count controls. Playback highlights each command and counts every enclosing loop. The first clear pairs the child’s blocks with their actual Python and explains the range count. The learned card reads “Loops”, “Doing something again without writing it again.” and “Programmers call this a loop.” It remains available in Bolt’s bay.

## 7. Story, brain, cards and proof

Each station has its own introduction, success line and failure reaction. At the crossing, an extra iteration sends Bolt into the gap. At the crystal cave, an early pickup finds empty air. The Repeating circuit fills with the stations and lights fully on the boss clear. The four discovery cards show a washing machine, welding arm, animation frames and repeated AI training examples.

The field notes use the best saving from a successful submitted plan, calculated as expanded commands minus authored blocks. The reference rim patrol saves 23 and the boss saves 19. A nested win adds its own observation. These observations appear under Loop Canyon on the exported certificate. The shop adds explorer goggles, a fluttering scarf, a desert-orange shell and a train-whistle topper.

The station clock starts the train and its repeating jingle. Bolt rides a lap before the Eye Sensor glints on Sensor Grove. The Python download uses the player’s own last successful canyon boss source. The browser test swaps the final wave and drop and checks that exact source in the file. The exported reference also finished all 30 actions in a real Python 3.12 turtle window. The smoke test removed wait times and closed the window after success.

`python3 bolt_canyon.py --text` printed the following winning run. The final two lines are a separate deliberately failing run.

```text
1. move() -> (1, 1) E
 2. move() -> (2, 1) E
 3. move() -> (3, 1) E
 4. move() -> (4, 1) E
 5. move() -> (5, 1) E
 6. pick_up() -> (5, 1) E
 7. turn_right() -> (5, 1) S
 8. move() -> (5, 2) S
 9. move() -> (5, 3) S
10. move() -> (5, 4) S
11. move() -> (5, 5) S
12. pick_up() -> (5, 5) S
13. turn_right() -> (5, 5) W
14. move() -> (4, 5) W
15. move() -> (3, 5) W
16. move() -> (2, 5) W
17. move() -> (1, 5) W
18. pick_up() -> (1, 5) W
19. turn_right() -> (1, 5) N
20. move() -> (1, 4) N
21. move() -> (1, 3) N
22. move() -> (1, 2) N
23. move() -> (1, 1) N
24. pick_up() -> (1, 1) N
25. turn_right() -> (1, 1) E
26. move() -> (2, 1) E
27. pick_up() -> (2, 1) E
28. move() -> (3, 1) E
29. drop() -> (3, 1) E
30. wave() -> (3, 1) E
The Loop Line is running. All aboard!

 1. turn_left() -> (0, 1) N
Line 2: A wall blocked Bolt's way! Check which way Bolt is facing.
```

## 8. Tests changed

- Glitch’s three lab scenes now compare displayed block labels with the correct plan and starter. The original tests expected Python call syntax.
- The lab boss ending and map now expect a reachable canyon destination where the previous tests expected “coming soon”.
- The catalogue uniqueness check expects 17 cosmetic IDs after adding four. All 13 previous items retain their positions and prices.
- The discovery test resolves card missions across all regions. A factory-arm card belongs to a canyon mission.
- Region validation starts the canyon with the lab’s previously taught commands. It still limits the introduction of new commands, simulates references and failing starters, verifies the hint ladder, checks authored sizes and retains the lab-only rules.
- New tests cover written dates, loop ordinals and enclosing stacks, region locks, one-time travel, first-four-plan construction, all three new Glitch scenes, the boss, proof of learning, Python download, reduced motion, touch size and accessibility.

## 9. Commands run and results

| Check                     | Result                                                                                                                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`       | Passed                                                                                                                                                                                            |
| `pnpm lint`               | Passed                                                                                                                                                                                            |
| `pnpm typecheck`          | Passed                                                                                                                                                                                            |
| `pnpm test`               | 362 passed across eight packages                                                                                                                                                                  |
| `pnpm build`              | Production build passed                                                                                                                                                                           |
| `pnpm check`              | Lint, typecheck, unit tests and build passed                                                                                                                                                      |
| `pnpm test:python`        | All 47 CPython compatibility traces matched. Both boss exports compiled and returned the expected successful and failing outcomes                                                                 |
| `pnpm test:browser`       | 84 Chromium tests passed                                                                                                                                                                          |
| `pnpm screenshots:step09` | Two viewport capture runs and one audio/video recording                                                                                                                                           |
| `pnpm perf:step09`        | Passed at 6× CPU. Railway main-thread paint p95 **1.248 ms** (60 painted frames), compositor draw p95 **0.307 ms** (2,160 frames), boss canvas draw p95 **1.400 ms** (669 draws). Budget **4 ms** |

| Package  | Unit tests |
| -------- | ---------: |
| blocks   |         17 |
| content  |         39 |
| engine   |         53 |
| game     |         69 |
| lang     |        148 |
| learning |          9 |
| runner   |         25 |
| ui       |          2 |

All 13 canyon rooms passed the 36 CSS pixel tile floor at 390 × 844. Axe reported zero violations on the sky map, canyon map, repeat lesson, loop reveal and boss ending. The map performance test sums the Chromium layer-paint intervals in each painted frame while the train and turbines run. The level test times the actual canvas draw in the largest room. Both use 6× CPU throttling.

- action-errors.spec.ts — create failure is announced and logged
- action-errors.spec.ts — delete failure is announced and logged
- action-errors.spec.ts — save failure is announced and logged
- action-errors.spec.ts — switch failure is announced and logged
- adventure.spec.ts — lab-03 unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — lab-04 unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — lab-06 unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — lab-07 unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — lab-11 unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — lab-boss unlocks its illustrated card once and keeps it in the bay
- adventure.spec.ts — the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room
- adventure.spec.ts — the soundtrack waits for a gesture, changes theme, ducks and remembers its volume
- audibility.spec.ts — every effect, machine and voice has audible phone-band output at default volume
- audibility.spec.ts — the browser plays a queued gesture sound after resume and expires older sounds
- blocks.spec.ts — Blocks solves a public mission offline after reload
- blocks.spec.ts — Python matches the built program and Text imports supported changes
- blocks.spec.ts — axe finds no violations in Blocks idle or after failure
- blocks.spec.ts — empty repeat gives a repair message and disables Run
- blocks.spec.ts — keyboard edits move, delete, undo, redo and run blocks
- blocks.spec.ts — keyboard handle lifts, chooses a gap and drops a block
- blocks.spec.ts — mouse handle moves a command into another repeat
- blocks.spec.ts — palette taps build a corridor solution
- blocks.spec.ts — repeat holds three moves and its count can change before running
- blocks.spec.ts — running block has an execution marker and a failure keeps its bubble
- blocks.spec.ts — touch handles › phone touch reorders a block and drags it to trash
- browser-support.spec.ts — denied offline and persistent storage APIs do not interrupt a successful save
- browser-support.spec.ts — dev creates a player and saves lab-01 on plain HTTP without randomUUID
- browser-support.spec.ts — memory saves, older media listeners and confirmation work without newer browser APIs
- browser-support.spec.ts — production creates a player and saves lab-01 on plain HTTP without randomUUID
- canyon.spec.ts — build the first four canyon plans, watch the count and collect the loop lesson
- canyon.spec.ts — every canyon station has touch-sized tiles and each Glitch shows the actual starter blocks
- canyon.spec.ts — nested counts, railway ending, earned saving and downloadable winning canyon Python
- canyon.spec.ts — the generator unlocks the sky route and the airship flies once
- companion.spec.ts — a cold offline browser restart restores the profile and unlocks
- companion.spec.ts — a database version change closes the connection and offers reload
- companion.spec.ts — a reload keeps stars and a replay never pays twice
- companion.spec.ts — blocked IndexedDB offers a dismissible notice and a playable session
- companion.spec.ts — boss installs the gyro ring and opens the Region 2 notice
- companion.spec.ts — delete requires a full hold and separate confirmation; keyboard can cancel
- companion.spec.ts — profile picker, bay, shop and reward results pass axe
- companion.spec.ts — shop previews, confirms a purchase, equips and removes the look
- companion.spec.ts — two players keep separate wallets, stars and looks
- dev-worker.spec.ts — the Vite dev server never registers a worker
- foundation.spec.ts — Play and Back navigate between accessible screens
- foundation.spec.ts — the shell reloads and accepts keyboard input offline
- hook.spec.ts — Skip works in every scene and settings replay and volumes survive reload
- hook.spec.ts — an inventor wakes Bolt, counts steps, writes a plan and previews a turn
- hook.spec.ts — each mission exposes its authored controls and instant hints change stars
- luminance.spec.ts — all thirteen real rooms visibly recover colour and luminance
- mix.spec.ts — a busy four-second mix stays below the master ceiling
- payoff.spec.ts — Glitch edits lab-06 and goes into a jar
- payoff.spec.ts — Glitch edits lab-09 and goes into a jar
- payoff.spec.ts — Glitch edits lab-12 and goes into a jar
- payoff.spec.ts — Predict grades the final tile on incomplete plans and pays once across replays
- payoff.spec.ts — phone Continue and Menu lead to the next machine and earned-only field notes
- payoff.spec.ts — the boss teaches from actual labels and exports the child’s winning plan and certificate
- phone.spec.ts — edge drag scrolls a long program and reaches the pinned trash
- phone.spec.ts — nested repeat buttons fit the phone and have spaced touch targets
- phone.spec.ts — phone keeps the canvas and all twelve executing blocks in view
- region.spec.ts — extra blocks earn two stars and an efficient replay improves the best score
- region.spec.ts — hints highlight an incomplete run, copy ghost blocks and cost the independent star
- region.spec.ts — map, briefing, player, hints and results pass axe
- region.spec.ts — one corrected turn fixes the lab-06 starter
- region.spec.ts — the level palette and hard limit constrain every insertion
- region.spec.ts — the second hint can show a stopping block before the first run
- region.spec.ts — three missions earn stars and unlock the next tile; locked stops cannot open
- repairs.spec.ts — a blocked audio device shows a recovery chip after the first gesture
- repairs.spec.ts — a populated version-two profile receives the new story once and keeps its progress and chosen volume
- repairs.spec.ts — lab-02 animates its repair, saves the lit room and supports replay
- repairs.spec.ts — lab-07 animates its repair, saves the lit room and supports replay
- repairs.spec.ts — lab-10 animates its repair, saves the lit room and supports replay
- repairs.spec.ts — lab-boss animates its repair, saves the lit room and supports replay
- touch-audio.spec.ts — a finger tap renders block audio with native strict autoplay
- touch-audio.spec.ts — a finger tap renders block audio with pending pre-activation resume
- workshop.spec.ts — axe finds no violations idle or after a failure
- workshop.spec.ts — corridor reaches success with feedback at the goal tile
- workshop.spec.ts — falling into a hole marks the failing span
- workshop.spec.ts — keyboard alone opens the Workshop, runs, pauses, steps and resets
- workshop.spec.ts — offline shell loads the player and advances to a second mission
- workshop.spec.ts — reduced motion finishes and stops scheduling animation frames
- workshop.spec.ts — seeking to zero restores the start pose
- workshop.spec.ts — syntax feedback appears under its line without starting playback
- workshop.spec.ts — three line steps highlight the loop body, header and body again
- world-size.spec.ts — all 13 lab worlds have touch-sized tiles at 390 by 844

## 10. Bundle

The initial JS is **74.62 kB** against an 85 kB budget. All production files together are **234.61 kB** against 380 kB. Each file was individually compressed with Node’s default `gzipSync`, including HTML, styles, icons, manifest and service worker. Region 2 definitions and text, machine drawings, sky chart, railway, teaching sequence and cinema load in separate modules on demand.

| Production file                     |  Gzip bytes |
| ----------------------------------- | ----------: |
| `app.webmanifest`                   |         202 |
| `assets/Brain-CPm7Pg4w.js`          |       1,182 |
| `assets/Building-BUT73bk4.js`       |       3,199 |
| `assets/Certificate-CrKahCIw.js`    |       1,319 |
| `assets/Cinema-CcDiwW2B.js`         |       1,411 |
| `assets/Discovery-CDjQO_54.js`      |       1,902 |
| `assets/Ending-MQ0AbFlp.js`         |       1,178 |
| `assets/LocalGame-B39V9Dn4.js`      |      80,371 |
| `assets/LocalGame-CuB9jgSt.css`     |      10,589 |
| `assets/Opening-DHlQad9y.js`        |       1,169 |
| `assets/PythonPlan-Dj8h0TOU.js`     |         808 |
| `assets/Railway-BVGJdQpa.js`        |       1,557 |
| `assets/Scenery-C0cVr9B7.js`        |       1,772 |
| `assets/Skills-BsUdCvXG.js`         |       1,676 |
| `assets/Sky-BkpynBOw.js`            |       1,285 |
| `assets/SnackLesson-BzPnSJj9.js`    |       2,862 |
| `assets/Teach-CyjZrR2S.js`          |         667 |
| `assets/adventure-DJY42Y2N.js`      |       1,104 |
| `assets/canyon-DKVtFs9J.css`        |       1,580 |
| `assets/discoveries.en-yJbIkOGz.js` |         542 |
| `assets/game-BwGdCMoI.css`          |       1,168 |
| `assets/game-IqwQQSq9.js`           |      74,616 |
| `assets/loop-canyon-B13WNCTw.js`    |       3,153 |
| `assets/machines-DAgeUi59.js`       |         906 |
| `assets/music-Dty9yymx.js`          |         784 |
| `assets/takeHome-M4l6m-Jp.js`       |       2,074 |
| `bolt-192.png`                      |       8,474 |
| `bolt-512.png`                      |      25,873 |
| `index.html`                        |         318 |
| `sw.js`                             |         865 |
| **Total**                           | **234,606** |

## 11. Screenshots and video

Phone captures are 390 × 844. Desktop captures are 1280 × 800. Each contact sheet pairs all 13 dim rooms with their restored rooms.

| Phone                                                                         | Desktop                                                                           |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [phone-boss-ending.png](../screenshots/step-09/phone-boss-ending.png)         | [desktop-boss-ending.png](../screenshots/step-09/desktop-boss-ending.png)         |
| [phone-can-05-glitch.png](../screenshots/step-09/phone-can-05-glitch.png)     | [desktop-can-05-glitch.png](../screenshots/step-09/desktop-can-05-glitch.png)     |
| [phone-can-08-glitch.png](../screenshots/step-09/phone-can-08-glitch.png)     | [desktop-can-08-glitch.png](../screenshots/step-09/desktop-can-08-glitch.png)     |
| [phone-can-11-glitch.png](../screenshots/step-09/phone-can-11-glitch.png)     | [desktop-can-11-glitch.png](../screenshots/step-09/desktop-can-11-glitch.png)     |
| [phone-certificate.png](../screenshots/step-09/phone-certificate.png)         | [desktop-certificate.png](../screenshots/step-09/desktop-certificate.png)         |
| [phone-field-notes.png](../screenshots/step-09/phone-field-notes.png)         | [desktop-field-notes.png](../screenshots/step-09/desktop-field-notes.png)         |
| [phone-journey.png](../screenshots/step-09/phone-journey.png)                 | [desktop-journey.png](../screenshots/step-09/desktop-journey.png)                 |
| [phone-loop-counter.png](../screenshots/step-09/phone-loop-counter.png)       | [desktop-loop-counter.png](../screenshots/step-09/desktop-loop-counter.png)       |
| [phone-loop-reveal.png](../screenshots/step-09/phone-loop-reveal.png)         | [desktop-loop-reveal.png](../screenshots/step-09/desktop-loop-reveal.png)         |
| [phone-map-complete.png](../screenshots/step-09/phone-map-complete.png)       | [desktop-map-complete.png](../screenshots/step-09/desktop-map-complete.png)       |
| [phone-map-fresh.png](../screenshots/step-09/phone-map-fresh.png)             | [desktop-map-fresh.png](../screenshots/step-09/desktop-map-fresh.png)             |
| [phone-map-half.png](../screenshots/step-09/phone-map-half.png)               | [desktop-map-half.png](../screenshots/step-09/desktop-map-half.png)               |
| [phone-nested-counters.png](../screenshots/step-09/phone-nested-counters.png) | [desktop-nested-counters.png](../screenshots/step-09/desktop-nested-counters.png) |
| [phone-rooms.png](../screenshots/step-09/phone-rooms.png)                     | [desktop-rooms.png](../screenshots/step-09/desktop-rooms.png)                     |
| [phone-sky-after.png](../screenshots/step-09/phone-sky-after.png)             | [desktop-sky-after.png](../screenshots/step-09/desktop-sky-after.png)             |
| [phone-sky-before.png](../screenshots/step-09/phone-sky-before.png)           | [desktop-sky-before.png](../screenshots/step-09/desktop-sky-before.png)           |
| [phone-teaching-moves.png](../screenshots/step-09/phone-teaching-moves.png)   | [desktop-teaching-moves.png](../screenshots/step-09/desktop-teaching-moves.png)   |
| [phone-teaching-repeat.png](../screenshots/step-09/phone-teaching-repeat.png) | [desktop-teaching-repeat.png](../screenshots/step-09/desktop-teaching-repeat.png) |

The phone film includes the flight, first repeat, nested playback and station ending with the game’s master audio. [loop-canyon.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-09/loop-canyon.webm)

## 12. Deviations from this prompt, and why

The square patrol includes an explicit `pick_up` at each corner. The engine requires that command to collect a battery. It also requires Bolt to start on an empty tile or pad, so the pillar, rim and boss routes begin with one move onto the circuit. The remaining design choices, including room maps and cosmetic prices, follow the discretion given in the brief.

## 13. Open questions

No product decisions are outstanding. The phone measurements use throttled Chromium at 390 × 844. Physical low-cost Android hardware was outside this run.

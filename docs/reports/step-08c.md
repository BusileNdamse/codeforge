## 1. Summary

Bolt’s first region now connects a block a child can tap to Python they can read and a real machine they can recognise. The map is a floating, four-floor laboratory. Each repaired room adds power, advances Instructions in Bolt’s brain and, at six milestones, unlocks an illustrated real-world example. The first generator clear ends at a window overlooking Loop Canyon. Art, mechanics, voices and four musical themes are generated locally without new runtime dependencies.

## 2. Step 8B follow-ups

The final bus runs through a −6 dB, 20∶1 compressor with a 1 ms attack and then a bounded WaveShaper with a 0.885 full-scale ceiling. The four-second OfflineAudioContext stress test combines GO, movement, battery, generator, success, three star sounds, speech and the production boss music score. At full effects and voice volume its peak was **-1.19 dBFS**, with **0 clipped samples**. The separate single-event audibility thresholds remain covered by the original 38 measurements.

Unrepaired machines have a cracked casing, a loose wire and dust. The terrain loses saturation under a dark wash with a pool of light around Bolt. Repairs restore colour, add warm light and leave the machines running. Reduced motion freezes idle movement. The following figures come from displayed world canvases at 390 × 844, comparing the first unsolved visit with the first lit replay. Luminance is linear-light relative luminance. Saturation is mean HSV saturation, measured over the same sampled pixels.

| Room     | Dim luminance | Lit luminance | Lit / dim | Dim saturation | Lit saturation |
| -------- | ------------- | ------------- | --------- | -------------- | -------------- |
| lab-01   | 0.067         | 0.198         | 2.96×     | 0.080          | 0.451          |
| lab-02   | 0.046         | 0.155         | 3.38×     | 0.148          | 0.357          |
| lab-03   | 0.038         | 0.131         | 3.44×     | 0.124          | 0.241          |
| lab-04   | 0.053         | 0.196         | 3.69×     | 0.079          | 0.220          |
| lab-05   | 0.053         | 0.177         | 3.35×     | 0.095          | 0.116          |
| lab-06   | 0.053         | 0.175         | 3.27×     | 0.111          | 0.242          |
| lab-07   | 0.057         | 0.185         | 3.26×     | 0.147          | 0.370          |
| lab-08   | 0.050         | 0.187         | 3.76×     | 0.094          | 0.238          |
| lab-09   | 0.044         | 0.156         | 3.50×     | 0.079          | 0.293          |
| lab-10   | 0.063         | 0.216         | 3.41×     | 0.102          | 0.183          |
| lab-11   | 0.049         | 0.186         | 3.79×     | 0.071          | 0.275          |
| lab-12   | 0.053         | 0.171         | 3.20×     | 0.086          | 0.212          |
| lab-boss | 0.046         | 0.183         | 3.97×     | 0.124          | 0.197          |

The dim charging room measured 4.78∶1 for the walkable tile, 3.76∶1 for Bolt and 3.18∶1 for the goal.

## 3. The building map

A copper roof, skylight, aerial and chimneys sit over three floors of four rooms and a basement core chamber. The windows reuse the mission machine painter, with structural details determined by the room’s props. Sky, distant ridges and the rock below the building establish the floating island. The floors wrap vertically on a phone. Desktop shows the full cutaway.

The lab power meter counts solved rooms. Locked rooms have a padlock and expose a focusable, guarded button. The next room glows. Repaired windows show their running machines, stars and replay action. The controls follow floor order. Selecting a room sends Bolt to its door and zooms in. Returning from a first clear brings that room into view and lights it. Reduced motion uses a short fade. Story, bay, brain, Settings and player switching are available in the map header.

## 4. Bolt's brain

The map and bay both open the same brain. The seven numbered circuit nodes correspond to an ordered list. Each skill button reveals a real technology example. Instructions gains one segment per solved room and becomes learned on the boss clear. The other regions remain ahead.

| Part         | Region             | State in this release  | Example                                          |
| ------------ | ------------------ | ---------------------- | ------------------------------------------------ |
| Instructions | Awakening Lab      | Learning now → Learned | A space rover follows commands from Earth.       |
| Repeating    | Loop Canyon        | Ahead                  | A washing machine repeats a cycle.               |
| Sensing      | Sensor Grove       | Ahead                  | An automatic door senses arrivals.               |
| Routines     | Automation Factory | Ahead                  | A robot reuses its packing routine.              |
| Remembering  | Data Plains        | Ahead                  | A lift remembers selected floors.                |
| Deciding     | Decision City      | Ahead                  | Traffic lights choose when cars move.            |
| Learning     | Learning Peaks     | Ahead                  | Face and speech recognition learn from examples. |

## 5. Real robots

First-clear rewards trigger a card after the machine repair. Collecting the card continues the journey. Replaying the room goes straight to the award. The gallery derives its collection from saved progress, including earlier saves.

| First solve | Card            | Connection                                                             |
| ----------- | --------------- | ---------------------------------------------------------------------- |
| lab-03      | Mars rover      | An ordered command list becomes a route.                               |
| lab-04      | Warehouse robot | Move and turn instructions carry shelves.                              |
| lab-06      | Debugging       | Engineers once found a real moth inside a computer.                    |
| lab-07      | Robot vacuum    | A planned path collects dirt.                                          |
| lab-11      | Delivery robot  | A route brings a parcel to its destination.                            |
| lab-boss    | City of lights  | The first winning plan’s block count is compared with a large program. |

The moth card uses the founder-approved wording. Engineers used the term “bug” before the Mark II incident. [Smithsonian account](https://americanhistory.si.edu/explore/stories/grace-under-pressure)

## 6. Code reveal

After the first signal tower repair and rover card, Bolt offers **Show me!** and **Later**. The reveal uses the submitted plan, including the child’s extra instructions. Tapping either representation highlights the same row. The Code toggle becomes available in plan missions after lab-03. It sits in the top bar on phones and next to Bolt’s plan on desktop. Each visible Python line shares its row with the real editable block. Selection and execution use the compiler’s source map. Showing the reveal enables Code, and each profile remembers subsequent toggle changes.

## 7. Music

All four themes have eight bars of four beats. A 90 ms timer schedules only the upcoming 240 ms on the audio clock. Each theme has its own gain and envelope. The old theme decays while the new theme rises over 420 ms. A separate gain stage ducks to 0.398, approximately −8 dB, while Bolt speaks or a machine repairs. Music shares the final limiter, the profile mute and the gesture-unlocked AudioContext.

| Theme   | Tempo   | Sound and use                                          |
| ------- | ------- | ------------------------------------------------------ |
| Opening | 84 BPM  | Sparse, lower notes shift upward when Bolt wakes.      |
| Map     | 92 BPM  | A calm, curious phrase above changing roots.           |
| Level   | 112 BPM | Shorter, bouncy notes mixed below the map theme.       |
| Boss    | 138 BPM | A denser pulse under the generator mission and ending. |

Settings includes Music at 50% by default. Populated old databases upgrade to v4. Existing stars, wallet, equipment, mute, effects and voice remain per player.

## 8. Boss ending

The first boss clear plays five scenes over approximately fifteen seconds. The island lab lights floor by floor. Bolt’s chest pulses and his eyes flicker as he recognises a battery. Instructions fills and Learning flickers once. The Gyro Spinner ceremony grants the repeat module. A window opens onto a glowing canyon and a “Loop Canyon - coming soon” sign. Each moment can be advanced, and Skip ending goes to the earned reward. Reduced motion keeps the words and still illustrations with fades. The original module detail is also reachable from the reward.

## 9. Tests changed

- The map geometry test now covers adjacent doors sharing a floor and rows stacking without overlap. Locked doors must take keyboard focus, announce their state and ignore activation. Existing star, unlock and touch assertions remain.
- Reward helpers and older review scripts collect the discovery, dismiss the code offer or skip the ending when checking an existing award. The hint and corrected-turn tests still check the original scores. First-clear integration tests also verify that the winning board stays in its solved state behind the reward after each discovery.
- Populated save fixtures now cover v1, v2 and v3 upgrading to v4. The cross-tab upgrade test opens v5 to trigger the existing reload path. The default music slider is checked after migration and a changed slider survives a return visit.
- The audio fixture includes the fast compressor and WaveShaper. The overlap test schedules notes from the shipped boss score. Single-event peak, RMS and high-frequency share keep their original limits.
- The boss test traverses the five timed scenes, checks the reward and verifies the module. A separate browser test exercises Skip ending. The previous generator draw benchmark also handles the new intervening card.
- New browser tests measure all thirteen rooms, follow both directions of the Python link, check execution highlighting and persistence, collect and reopen all six cards, trace keyboard room order and test music gesture, theme and ducking behaviour. Axe covers the map, brain, card, reveal and ending.

## 10. Commands run and results

| Command                    | Result                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm format:check`        | Passed                                                                                       |
| `pnpm lint`                | All workspaces and root tooling passed                                                       |
| `pnpm typecheck`           | All workspaces and root tooling passed                                                       |
| `pnpm test`                | 326 passed. blocks 17, content 24, engine 53, game 53, lang 147, learning 6, runner 24, ui 2 |
| `pnpm test:python`         | CPython matched all 47 traces                                                                |
| `pnpm build`               | Production build passed                                                                      |
| `pnpm check`               | Lint, types, tests and build passed together                                                 |
| `pnpm test:browser`        | 72 passed in 3.2m                                                                            |
| `pnpm perf:step08c`        | Passed at 390 × 844 with 6× Chromium CPU throttling                                          |
| `pnpm screenshots:step08c` | Both sizes and the phone video passed                                                        |

| 6× benchmark   | Samples | p95 (ms) | Maximum (ms) | Calls over 50 ms |
| -------------- | ------- | -------- | ------------ | ---------------- |
| building-draw  | 36      | 1.40     | 1.50         | 0                |
| music-schedule | 72      | 0.40     | 0.60         | 0                |

The map sample includes all thirteen repaired rooms during one redraw. The scheduler measurement covers each complete music timer callback.

| Browser spec            | Passing case                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| action-errors.spec.ts   | create failure is announced and logged                                                               |
| action-errors.spec.ts   | delete failure is announced and logged                                                               |
| action-errors.spec.ts   | save failure is announced and logged                                                                 |
| action-errors.spec.ts   | switch failure is announced and logged                                                               |
| adventure.spec.ts       | the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room  |
| adventure.spec.ts       | lab-03 unlocks its illustrated card once and keeps it in the bay                                     |
| adventure.spec.ts       | lab-04 unlocks its illustrated card once and keeps it in the bay                                     |
| adventure.spec.ts       | lab-06 unlocks its illustrated card once and keeps it in the bay                                     |
| adventure.spec.ts       | lab-07 unlocks its illustrated card once and keeps it in the bay                                     |
| adventure.spec.ts       | lab-11 unlocks its illustrated card once and keeps it in the bay                                     |
| adventure.spec.ts       | lab-boss unlocks its illustrated card once and keeps it in the bay                                   |
| adventure.spec.ts       | the soundtrack waits for a gesture, changes theme, ducks and remembers its volume                    |
| audibility.spec.ts      | every effect, machine and voice has audible phone-band output at default volume                      |
| audibility.spec.ts      | the browser plays a queued gesture sound after resume and expires older sounds                       |
| blocks.spec.ts          | palette taps build a corridor solution                                                               |
| blocks.spec.ts          | repeat holds three moves and its count can change before running                                     |
| blocks.spec.ts          | keyboard edits move, delete, undo, redo and run blocks                                               |
| blocks.spec.ts          | touch handles › phone touch reorders a block and drags it to trash                                   |
| blocks.spec.ts          | running block has an execution marker and a failure keeps its bubble                                 |
| blocks.spec.ts          | empty repeat gives a repair message and disables Run                                                 |
| blocks.spec.ts          | Python matches the built program and Text imports supported changes                                  |
| blocks.spec.ts          | axe finds no violations in Blocks idle or after failure                                              |
| blocks.spec.ts          | Blocks solves a public mission offline after reload                                                  |
| blocks.spec.ts          | keyboard handle lifts, chooses a gap and drops a block                                               |
| blocks.spec.ts          | mouse handle moves a command into another repeat                                                     |
| browser-support.spec.ts | dev creates a player and saves lab-01 on plain HTTP without randomUUID                               |
| browser-support.spec.ts | production creates a player and saves lab-01 on plain HTTP without randomUUID                        |
| browser-support.spec.ts | memory saves, older media listeners and confirmation work without newer browser APIs                 |
| browser-support.spec.ts | denied offline and persistent storage APIs do not interrupt a successful save                        |
| companion.spec.ts       | a reload keeps stars and a replay never pays twice                                                   |
| companion.spec.ts       | a cold offline browser restart restores the profile and unlocks                                      |
| companion.spec.ts       | two players keep separate wallets, stars and looks                                                   |
| companion.spec.ts       | shop previews, confirms a purchase, equips and removes the look                                      |
| companion.spec.ts       | delete requires a full hold and separate confirmation; keyboard can cancel                           |
| companion.spec.ts       | blocked IndexedDB offers a dismissible notice and a playable session                                 |
| companion.spec.ts       | a database version change closes the connection and offers reload                                    |
| companion.spec.ts       | boss installs the gyro ring and opens the Region 2 notice                                            |
| companion.spec.ts       | profile picker, bay, shop and reward results pass axe                                                |
| dev-worker.spec.ts      | the Vite dev server never registers a worker                                                         |
| foundation.spec.ts      | Play and Back navigate between accessible screens                                                    |
| foundation.spec.ts      | the shell reloads and accepts keyboard input offline                                                 |
| hook.spec.ts            | an inventor wakes Bolt, counts steps, writes a plan and previews a turn                              |
| hook.spec.ts            | Skip works in every scene and settings replay and volumes survive reload                             |
| hook.spec.ts            | each mission exposes its authored controls and instant hints change stars                            |
| luminance.spec.ts       | all thirteen real rooms visibly recover colour and luminance                                         |
| mix.spec.ts             | a busy four-second mix stays below the master ceiling                                                |
| phone.spec.ts           | phone keeps the canvas and all twelve executing blocks in view                                       |
| phone.spec.ts           | nested repeat buttons fit the phone and have spaced touch targets                                    |
| phone.spec.ts           | edge drag scrolls a long program and reaches the pinned trash                                        |
| region.spec.ts          | three missions earn stars and unlock the next tile; locked stops cannot open                         |
| region.spec.ts          | extra blocks earn two stars and an efficient replay improves the best score                          |
| region.spec.ts          | hints highlight an incomplete run, copy ghost blocks and cost the independent star                   |
| region.spec.ts          | one corrected turn fixes the lab-06 starter                                                          |
| region.spec.ts          | map, briefing, player, hints and results pass axe                                                    |
| region.spec.ts          | the level palette and hard limit constrain every insertion                                           |
| region.spec.ts          | the second hint can show a stopping block before the first run                                       |
| repairs.spec.ts         | a populated version-two profile receives the new story once and keeps its progress and chosen volume |
| repairs.spec.ts         | lab-02 animates its repair, saves the lit room and supports replay                                   |
| repairs.spec.ts         | lab-07 animates its repair, saves the lit room and supports replay                                   |
| repairs.spec.ts         | lab-10 animates its repair, saves the lit room and supports replay                                   |
| repairs.spec.ts         | lab-boss animates its repair, saves the lit room and supports replay                                 |
| repairs.spec.ts         | a blocked audio device shows a recovery chip after the first gesture                                 |
| workshop.spec.ts        | corridor reaches success with feedback at the goal tile                                              |
| workshop.spec.ts        | three line steps highlight the loop body, header and body again                                      |
| workshop.spec.ts        | seeking to zero restores the start pose                                                              |
| workshop.spec.ts        | falling into a hole marks the failing span                                                           |
| workshop.spec.ts        | syntax feedback appears under its line without starting playback                                     |
| workshop.spec.ts        | reduced motion finishes and stops scheduling animation frames                                        |
| workshop.spec.ts        | keyboard alone opens the Workshop, runs, pauses, steps and resets                                    |
| workshop.spec.ts        | axe finds no violations idle or after a failure                                                      |
| workshop.spec.ts        | offline shell loads the player and advances to a second mission                                      |
| world-size.spec.ts      | all 13 lab worlds have touch-sized tiles at 390 by 844                                               |

## 11. Bundle

Initial JavaScript is **74,129 gzip bytes** against 85,000. The whole app is **206,630 gzip bytes** against 300,000. Sizes are per production file, compressed independently at level six. The cutaway, brain, cards, reveal, ending and music scheduler load on demand.

| Production file                 | Gzip bytes |
| ------------------------------- | ---------- |
| `app.webmanifest`               | 202        |
| `assets/Brain-CQ-Dbkua.js`      | 1,065      |
| `assets/Building-BGAGpuod.js`   | 3,212      |
| `assets/Discovery-v6qsWNSg.js`  | 1,591      |
| `assets/Ending-C13MS5u0.js`     | 638        |
| `assets/LocalGame-DvLhCfQ2.js`  | 46,669     |
| `assets/LocalGame-aQpHStcF.css` | 9,021      |
| `assets/Opening-B-cs6slt.js`    | 2,820      |
| `assets/PythonPlan-CZ8oL-II.js` | 627        |
| `assets/game-BwGdCMoI.css`      | 1,168      |
| `assets/game-CEuqiNNh.js`       | 74,129     |
| `assets/music-DdW6AimU.js`      | 779        |
| `assets/src-DdXC49rb.js`        | 29,374     |
| `bolt-192.png`                  | 8,474      |
| `bolt-512.png`                  | 25,873     |
| `index.html`                    | 315        |
| `sw.js`                         | 673        |

## 12. Screenshots and video

94 PNGs cover the two requested viewports. Each after image is taken on a saved, fully lit replay. The contact sheets compare the actual canvas views.

| Capture         | 390 × 844 phone                                                                | 1280 × 800 desktop                                                                 |
| --------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| brain-after     | [phone-brain-after.png](../screenshots/step-08c/phone-brain-after.png)         | [desktop-brain-after.png](../screenshots/step-08c/desktop-brain-after.png)         |
| brain-before    | [phone-brain-before.png](../screenshots/step-08c/phone-brain-before.png)       | [desktop-brain-before.png](../screenshots/step-08c/desktop-brain-before.png)       |
| code-toggle     | [phone-code-toggle.png](../screenshots/step-08c/phone-code-toggle.png)         | [desktop-code-toggle.png](../screenshots/step-08c/desktop-code-toggle.png)         |
| contact-sheet   | [phone-contact-sheet.png](../screenshots/step-08c/phone-contact-sheet.png)     | [desktop-contact-sheet.png](../screenshots/step-08c/desktop-contact-sheet.png)     |
| ending-1        | [phone-ending-1.png](../screenshots/step-08c/phone-ending-1.png)               | [desktop-ending-1.png](../screenshots/step-08c/desktop-ending-1.png)               |
| ending-2        | [phone-ending-2.png](../screenshots/step-08c/phone-ending-2.png)               | [desktop-ending-2.png](../screenshots/step-08c/desktop-ending-2.png)               |
| ending-3        | [phone-ending-3.png](../screenshots/step-08c/phone-ending-3.png)               | [desktop-ending-3.png](../screenshots/step-08c/desktop-ending-3.png)               |
| ending-4        | [phone-ending-4.png](../screenshots/step-08c/phone-ending-4.png)               | [desktop-ending-4.png](../screenshots/step-08c/desktop-ending-4.png)               |
| ending-5        | [phone-ending-5.png](../screenshots/step-08c/phone-ending-5.png)               | [desktop-ending-5.png](../screenshots/step-08c/desktop-ending-5.png)               |
| enter-room      | [phone-enter-room.png](../screenshots/step-08c/phone-enter-room.png)           | [desktop-enter-room.png](../screenshots/step-08c/desktop-enter-room.png)           |
| lab-01-after    | [phone-lab-01-after.png](../screenshots/step-08c/phone-lab-01-after.png)       | [desktop-lab-01-after.png](../screenshots/step-08c/desktop-lab-01-after.png)       |
| lab-01-before   | [phone-lab-01-before.png](../screenshots/step-08c/phone-lab-01-before.png)     | [desktop-lab-01-before.png](../screenshots/step-08c/desktop-lab-01-before.png)     |
| lab-02-after    | [phone-lab-02-after.png](../screenshots/step-08c/phone-lab-02-after.png)       | [desktop-lab-02-after.png](../screenshots/step-08c/desktop-lab-02-after.png)       |
| lab-02-before   | [phone-lab-02-before.png](../screenshots/step-08c/phone-lab-02-before.png)     | [desktop-lab-02-before.png](../screenshots/step-08c/desktop-lab-02-before.png)     |
| lab-03-after    | [phone-lab-03-after.png](../screenshots/step-08c/phone-lab-03-after.png)       | [desktop-lab-03-after.png](../screenshots/step-08c/desktop-lab-03-after.png)       |
| lab-03-before   | [phone-lab-03-before.png](../screenshots/step-08c/phone-lab-03-before.png)     | [desktop-lab-03-before.png](../screenshots/step-08c/desktop-lab-03-before.png)     |
| lab-03-card     | [phone-lab-03-card.png](../screenshots/step-08c/phone-lab-03-card.png)         | [desktop-lab-03-card.png](../screenshots/step-08c/desktop-lab-03-card.png)         |
| lab-04-after    | [phone-lab-04-after.png](../screenshots/step-08c/phone-lab-04-after.png)       | [desktop-lab-04-after.png](../screenshots/step-08c/desktop-lab-04-after.png)       |
| lab-04-before   | [phone-lab-04-before.png](../screenshots/step-08c/phone-lab-04-before.png)     | [desktop-lab-04-before.png](../screenshots/step-08c/desktop-lab-04-before.png)     |
| lab-04-card     | [phone-lab-04-card.png](../screenshots/step-08c/phone-lab-04-card.png)         | [desktop-lab-04-card.png](../screenshots/step-08c/desktop-lab-04-card.png)         |
| lab-05-after    | [phone-lab-05-after.png](../screenshots/step-08c/phone-lab-05-after.png)       | [desktop-lab-05-after.png](../screenshots/step-08c/desktop-lab-05-after.png)       |
| lab-05-before   | [phone-lab-05-before.png](../screenshots/step-08c/phone-lab-05-before.png)     | [desktop-lab-05-before.png](../screenshots/step-08c/desktop-lab-05-before.png)     |
| lab-06-after    | [phone-lab-06-after.png](../screenshots/step-08c/phone-lab-06-after.png)       | [desktop-lab-06-after.png](../screenshots/step-08c/desktop-lab-06-after.png)       |
| lab-06-before   | [phone-lab-06-before.png](../screenshots/step-08c/phone-lab-06-before.png)     | [desktop-lab-06-before.png](../screenshots/step-08c/desktop-lab-06-before.png)     |
| lab-06-card     | [phone-lab-06-card.png](../screenshots/step-08c/phone-lab-06-card.png)         | [desktop-lab-06-card.png](../screenshots/step-08c/desktop-lab-06-card.png)         |
| lab-07-after    | [phone-lab-07-after.png](../screenshots/step-08c/phone-lab-07-after.png)       | [desktop-lab-07-after.png](../screenshots/step-08c/desktop-lab-07-after.png)       |
| lab-07-before   | [phone-lab-07-before.png](../screenshots/step-08c/phone-lab-07-before.png)     | [desktop-lab-07-before.png](../screenshots/step-08c/desktop-lab-07-before.png)     |
| lab-07-card     | [phone-lab-07-card.png](../screenshots/step-08c/phone-lab-07-card.png)         | [desktop-lab-07-card.png](../screenshots/step-08c/desktop-lab-07-card.png)         |
| lab-08-after    | [phone-lab-08-after.png](../screenshots/step-08c/phone-lab-08-after.png)       | [desktop-lab-08-after.png](../screenshots/step-08c/desktop-lab-08-after.png)       |
| lab-08-before   | [phone-lab-08-before.png](../screenshots/step-08c/phone-lab-08-before.png)     | [desktop-lab-08-before.png](../screenshots/step-08c/desktop-lab-08-before.png)     |
| lab-09-after    | [phone-lab-09-after.png](../screenshots/step-08c/phone-lab-09-after.png)       | [desktop-lab-09-after.png](../screenshots/step-08c/desktop-lab-09-after.png)       |
| lab-09-before   | [phone-lab-09-before.png](../screenshots/step-08c/phone-lab-09-before.png)     | [desktop-lab-09-before.png](../screenshots/step-08c/desktop-lab-09-before.png)     |
| lab-10-after    | [phone-lab-10-after.png](../screenshots/step-08c/phone-lab-10-after.png)       | [desktop-lab-10-after.png](../screenshots/step-08c/desktop-lab-10-after.png)       |
| lab-10-before   | [phone-lab-10-before.png](../screenshots/step-08c/phone-lab-10-before.png)     | [desktop-lab-10-before.png](../screenshots/step-08c/desktop-lab-10-before.png)     |
| lab-11-after    | [phone-lab-11-after.png](../screenshots/step-08c/phone-lab-11-after.png)       | [desktop-lab-11-after.png](../screenshots/step-08c/desktop-lab-11-after.png)       |
| lab-11-before   | [phone-lab-11-before.png](../screenshots/step-08c/phone-lab-11-before.png)     | [desktop-lab-11-before.png](../screenshots/step-08c/desktop-lab-11-before.png)     |
| lab-11-card     | [phone-lab-11-card.png](../screenshots/step-08c/phone-lab-11-card.png)         | [desktop-lab-11-card.png](../screenshots/step-08c/desktop-lab-11-card.png)         |
| lab-12-after    | [phone-lab-12-after.png](../screenshots/step-08c/phone-lab-12-after.png)       | [desktop-lab-12-after.png](../screenshots/step-08c/desktop-lab-12-after.png)       |
| lab-12-before   | [phone-lab-12-before.png](../screenshots/step-08c/phone-lab-12-before.png)     | [desktop-lab-12-before.png](../screenshots/step-08c/desktop-lab-12-before.png)     |
| lab-boss-after  | [phone-lab-boss-after.png](../screenshots/step-08c/phone-lab-boss-after.png)   | [desktop-lab-boss-after.png](../screenshots/step-08c/desktop-lab-boss-after.png)   |
| lab-boss-before | [phone-lab-boss-before.png](../screenshots/step-08c/phone-lab-boss-before.png) | [desktop-lab-boss-before.png](../screenshots/step-08c/desktop-lab-boss-before.png) |
| lab-boss-card   | [phone-lab-boss-card.png](../screenshots/step-08c/phone-lab-boss-card.png)     | [desktop-lab-boss-card.png](../screenshots/step-08c/desktop-lab-boss-card.png)     |
| map-basement    | [phone-map-basement.png](../screenshots/step-08c/phone-map-basement.png)       | [desktop-map-basement.png](../screenshots/step-08c/desktop-map-basement.png)       |
| map-complete    | [phone-map-complete.png](../screenshots/step-08c/phone-map-complete.png)       | [desktop-map-complete.png](../screenshots/step-08c/desktop-map-complete.png)       |
| map-fresh       | [phone-map-fresh.png](../screenshots/step-08c/phone-map-fresh.png)             | [desktop-map-fresh.png](../screenshots/step-08c/desktop-map-fresh.png)             |
| map-half        | [phone-map-half.png](../screenshots/step-08c/phone-map-half.png)               | [desktop-map-half.png](../screenshots/step-08c/desktop-map-half.png)               |
| python-reveal   | [phone-python-reveal.png](../screenshots/step-08c/phone-python-reveal.png)     | [desktop-python-reveal.png](../screenshots/step-08c/desktop-python-reveal.png)     |

The 39.5-second phone recording opens on a returning player’s map, follows the delivery repair and discovery, shows its room lighting on return, then follows the first generator clear through the full ending and reward. The recording starts from ten saved clears and omits the intervening lab-12 solve. Both chapters use the same profile. VP9 video and Opus audio were captured from the game. [adventure.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-08c/adventure.webm)

## 13. Deviations from this prompt, and why

The lab-06 card uses the wording approved during implementation after checking the Mark II account. A legacy boss record has only its best saved size, so its gallery card uses that value when the original size is unavailable. A score-only record with no size gets a count-free sentence. New clears store the first size in the reward transaction. The existing optional Gyro Spinner detail remains reachable after the ending.

## 14. Open questions

On the founder’s Android phone, can a child point from a running block to the matching Python instruction and explain what the rover does with it? Can they describe how following instructions differs from eventually learning from examples? Automated coverage used Chromium and CPU throttling. Physical speaker balance and the child’s understanding still need a playtest.

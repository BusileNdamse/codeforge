## 1. Summary

Step 8A is committed locally on `step/08a-hook`. A new inventor wakes Bolt, gives him one instruction, counts two steps, and then writes a first program. Each clear restores a named system on the island. The phone capture reached the first celebration in 1.912 seconds after Yes! with animation enabled. All 308 unit tests, 47 Python traces and 54 browser tests passed.

## 2. Story and Bolt

The Great Core fell silent a hundred years ago. The player climbs into the floating Forge Lab and wakes its last waiting robot. Bolt is curious, literal and a little clumsy. His portrait and directional sprite share poses for sleepy, idle, happy, curious, surprised, dizzy, proud and worried. A seeded blink interval varies from three to six seconds. The map records which system each clear restores. [Character bible](../design/story-and-bolt.md)

| Situation               | Bolt’s lines, in display order                                                       |
| ----------------------- | ------------------------------------------------------------------------------------ |
| Wake-up                 | Yaaawn…                                                                              |
| First meeting           | Whoa! Hello! / I'm Bolt. / I only do what I'm told. / Will you give me instructions? |
| First wave hint         | Which block can I do while standing still?                                           |
| Movement hint           | Count the spaces between me and my ring.                                             |
| Count one tile per move | One! / Two!                                                                          |
| First block in a plan   | Press GO and I'll do them all, in order!                                             |
| Pick up a battery       | Snack! Mmm, electric.                                                                |

| Mission  | Intro bubbles                                                    | Success bubbles                                                   |
| -------- | ---------------------------------------------------------------- | ----------------------------------------------------------------- |
| lab-01   | Can you tell me to wave? / Tap the wave block!                   | I waved! That was your first instruction!                         |
| lab-02   | That glowing ring is my charging pad. / Each move is one step!   | Two steps! My charger is humming.                                 |
| lab-03   | New trick! Build me a list of blocks.                            | A list of instructions is called a program. / You just wrote one! |
| lab-04   | Turning means I spin on the spot. / MY left and MY right!        | I turned the corner! Hello, hallway lights!                       |
| lab-05   | Which way should my nose point?                                  | Left turn! The lift is awake!                                     |
| lab-06   | Bugs like to hide. / Press Step to watch me one block at a time! | You fixed my route! The fan spins again.                          |
| lab-07   | I smell a battery. Snack time?                                   | Slurp! The pump is running!                                       |
| lab-08   | Two snacks? Best day ever!                                       | Both batteries! The greenhouse lights are on.                     |
| lab-09   | My plan stops a little early.                                    | One more step woke the radio!                                     |
| lab-10   | Gulp. Can we go around that hole?                                | Solid ground! The bridge is ready.                                |
| lab-11   | Shall we deliver that crate?                                     | Delivery complete! The crane is awake.                            |
| lab-12   | Something in my plan feels extra.                                | Nice repair! The workshop doors opened.                           |
| lab-boss | Ready to wake the Great Core?                                    | We did it! Beep-boop!                                             |

On a failed plan Bolt cycles through the reactions for that reason. The second bubble gives the clue selected from the engine’s explanation. The editor retains the source-block marker.

| Situation             | Rotating reactions                                                                             | Follow-up clue                         |
| --------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------- |
| bumped wall           | Ouch! Walls don't move. Noted. / Bonk! My antenna found a wall.                                | Check which way I’m facing.            |
| left the map          | Whoa! Where did the floor go? / My map ends right here!                                        | Look at the edge beside me.            |
| fell in hole          | Whoaaa! ...I really don't like holes. / Eep! That floor had a missing piece!                   | Look at the tile ahead of that step.   |
| nothing to pick up    | I grabbed... air? / Hmm. Invisible snack?                                                      | Check the tile under me.               |
| hands full            | My arms are already full! / Two crates? I only have two hands!                                 | Look at my cargo.                      |
| nothing to drop       | I dropped… absolutely nothing! / Where did my crate go?                                        | Where did I last pick something up?    |
| tile occupied         | Oops! This spot has company. / Someone parked something here!                                  | Look at the tile under me.             |
| too many actions      | Phew! That was my last step. / My step counter just beeped!                                    | Check how far I travelled.             |
| reach                 | I stopped here. Where’s my ring? / Is my charging pad over there? / You said move, so I moved! | Look for my glowing tile.              |
| collect all batteries | I can still smell a snack! / Another battery is blinking!                                      | Look for lightning marks on the floor. |
| deliver all crates    | That crate is waiting for a ride! / Which pad needs my delivery?                               | Can you spot the striped pad?          |
| wave                  | My waving arm is ready! / Did somebody order a wave?                                           | Check the blocks I ran.                |
| wave at               | Hello? Is this my waving spot? / Where should I say hello?                                     | Look for the hand sign.                |
| runtime error         | Beep? I lost my place! / Hmm. Can we look together?                                            | Look at the highlighted block.         |

## 3. Opening sequence

| Scene            | What the inventor sees or does                                                                          | Timing                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| 1. Island        | Clouds drift past a dark lab. “Long ago, the Forge Lab went dark.”                                      | 10.8 s or advance                                            |
| 2. Lab           | A tiny slumped Bolt glows inside the workshop. “Every machine fell asleep. Except one.”                 | 10.2 s or advance                                            |
| 3. Wake-up       | “Tap Bolt to wake him up!” Touch or activate Bolt for sparks, flickering eyes, a rising hum and a yawn. | Wait for input, then 1.5 s                                   |
| 4. First contact | Bolt looks up and introduces himself in four bubbles. Yes! opens lab-01.                                | 4.8 s per first three lines or advance. Yes! waits for input |

The paced route takes 36.9 seconds plus the two responses. Taps, Space or Enter can advance it faster. Captions expose each complete line to screen readers while sighted players see it type in. Reduced motion shows the line immediately. Skip is visible from frame one of every scene and opens lab-01. Existing version-1 profiles go to the map, and every profile can replay the opening from Settings.

## 4. Teaching by doing

Instant play applies one engine action to the current world per tap. A hand points to the first action. The first star rewards solving, the second rewards using at most the target number of taps, and the third rewards solving independently. Plan play uses the same criteria with program size. In lab-03 the hand moves from the palette to GO. A turn block previews a robot-relative arrow on focus or press. GO becomes Pause during playback. The selected-block menu keeps mouse and keyboard editing available alongside touch dragging. The Workshop keeps its full transport.

| Mission                         | Mode    | Visible plan controls        | Star target | System restored |
| ------------------------------- | ------- | ---------------------------- | ----------- | --------------- |
| lab-01 · Wake up!               | instant | None                         | 1           | Wake light      |
| lab-02 · First steps            | instant | None                         | 2           | Charging pad    |
| lab-03 · Walk and wave          | plan    | GO, Clear                    | 4           | Signal tower    |
| lab-04 · Turn the corner        | plan    | GO, Clear, Undo              | 5           | Hallway lights  |
| lab-05 · The other way          | plan    | GO, Clear, Undo              | 4           | Lift            |
| lab-06 · Fix it: wrong turn     | plan    | GO, Clear, Undo, Step        | 4           | Air vents       |
| lab-07 · Power up               | plan    | GO, Clear, Undo, Step, Reset | 5           | Water pump      |
| lab-08 · Two batteries          | plan    | GO, Clear, Undo, Step, Reset | 8           | Greenhouse      |
| lab-09 · Fix it: one step short | plan    | GO, Clear, Undo, Step, Reset | 4           | Radio           |
| lab-10 · Mind the gap           | plan    | GO, Clear, Undo, Step, Reset | 7           | Bridge          |
| lab-11 · Crate carrier          | plan    | GO, Clear, Undo, Step, Reset | 5           | Crane           |
| lab-12 · Fix it: tidy up        | plan    | GO, Clear, Undo, Step, Reset | 6           | Workshop doors  |
| lab-boss · Restore the power    | plan    | GO, Clear, Undo, Step, Reset | 16          | Generator       |

Labs 01–05 introduce the mission beside the world. Lab-06 introduces Step, and the remaining briefings stay short. Lab-03 teaches the word “program” on success and unlocks the reminder in Bolt’s bay. [Design decision](../adr/0013-hook-and-teaching-by-doing.md)

## 5. Sound

A gesture unlocks Web Audio. The audio clock schedules short oscillator and gain envelopes. The voice uses at most six chirps per utterance and the synth allows twelve simultaneous voices. Sound effects default to 55% and voice to 40%. Settings has separate sliders, and the top bar and Settings share a mute switch. IndexedDB version 2 stores each preference per profile.

| Event             | Generated sound                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Instant block tap | 65 ms sine pop, 430→180 Hz                                                                                                            |
| Add to plan       | 35 ms triangle click, 680→340 Hz                                                                                                      |
| GO                | 190 ms sawtooth whoosh, 140→760 Hz                                                                                                    |
| Move              | 120→200 Hz triangle whirr, followed by an 80→45 Hz sine footstep                                                                      |
| Turn              | 160 ms descending triangle servo                                                                                                      |
| Pick up battery   | Three sine chimes at 660, 880 and 1320 Hz                                                                                             |
| Lift crate        | 120→350 Hz square clunk                                                                                                               |
| Drop crate        | 150→48 Hz sine thud                                                                                                                   |
| Wave              | Two sine chirps at 560 and 760 Hz                                                                                                     |
| Bump wall         | Low square clunk followed by a descending triangle boing                                                                              |
| Fall in hole      | 400 ms sine slide, 910→70 Hz                                                                                                          |
| Success           | Four triangle notes at 392, 494, 587 and 784 Hz                                                                                       |
| Stars             | Sine ding starting at 700 Hz with a higher pitch for each star                                                                        |
| Credits           | Short 900 Hz triangle ticks during the reward count                                                                                   |
| Button            | 35 ms soft 280 Hz sine tick                                                                                                           |
| Boot              | Rising triangle hum with a delayed higher sine sweep                                                                                  |
| Bolt speaks       | 45 ms sine chirps spaced 74 ms apart. Mood sets the pitch and contour. Happy starts at 680 Hz. Dizzy starts at 350 Hz and bends down. |

## 6. Juice

Bolt bobs, blinks and leans into a step. Each move squashes and stretches the sprite and kicks up dust. Lab-02 counts in the bubble and flashes a number at the destination. The ring brightens on approach, batteries sparkle, and a wall bump sends three stars around his head. A win adds a hop, confetti, staggered stars and a reward card over the board. Next, Try for more stars and Map stay in place. Reduced motion retains the story, clues and rewards while removing the movement effects.

Chromium at 6× CPU throttling and 4× playback visited 128 tiles. Across 1105 draws, p50 was 0.8 ms, p95 1.7 ms and the maximum 2.5 ms. The 762 movement frames with active particles had a 1.6 ms p95 against the 4 ms limit. Mean frame interval was 16.67 ms, with no long tasks over 50 ms.

## 7. Tests changed

| Existing coverage                                  | Reason for the updated expectation                                                                                                                                                                                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundation Play and Back                           | Checks the player-facing device-save footer. The title no longer displays an engine label.                                                                                                                                                                          |
| Saving failure is announced and logged             | Faults the wave tap and retries the same tap in lab-01.                                                                                                                                                                                                             |
| Three missions earn stars and unlock the next tile | Taps the first two missions directly, then builds and runs the third with GO.                                                                                                                                                                                       |
| Extra blocks and efficient replay                  | Uses the in-place Try for more stars button.                                                                                                                                                                                                                        |
| Hints, ghost blocks and the independent star       | Exercises the first plan in lab-03. Checks its marked wave tile, example, hints, editable ghost and two-star outcome.                                                                                                                                               |
| One corrected turn fixes the lab-06 starter        | Uses GO and checks two different wall reactions plus Bolt’s directional clue before repairing the turn.                                                                                                                                                             |
| Level palette and hard limit                       | Checks both legal palette commands and the eight-block limit in the first planning mission.                                                                                                                                                                         |
| Second hint before first run                       | Uses the lab-03 stop and verifies the exact highlighted move and marked-wave clue.                                                                                                                                                                                  |
| Map, briefing, player, hints and results axe       | The early mission now has an in-world intro and an overlay. The new authored-controls test separately audits the real lab-06 briefing.                                                                                                                              |
| Blocked IndexedDB                                  | Dismisses the storage notice after leaving the success overlay for the map.                                                                                                                                                                                         |
| Database version change                            | Opens v3 to trigger version-change recovery on a running v2 connection.                                                                                                                                                                                             |
| Offline shell advances to a second mission         | Uses Next and completes the two instant lessons offline.                                                                                                                                                                                                            |
| All thirteen worlds have touch-sized tiles         | Uses Next and checks the same tile measurements throughout both play modes.                                                                                                                                                                                         |
| Region journey and save fixtures                   | New-profile helpers skip the story and return to the map when the test starts there. Mission helpers tap instant actions or build a plan and press GO. Seed data opens schema v2. Offline, wallet, boss, isolation and plain-HTTP journeys retain their assertions. |
| Empty database migration and concurrent clears     | Expects schema v2 and the settings store, retaining the concurrency and payout assertions.                                                                                                                                                                          |
| Region authoring checks                            | For instant levels the reference actions are also applied individually and must finish at the target tap count.                                                                                                                                                     |
| Step 6 and Step 7 evidence scripts                 | Capture lab-04’s in-world intro and use GO, Pause and Next in the redesigned player.                                                                                                                                                                                |
| Renderer benchmark                                 | Separately measures and enforces the particle-frame p95 as well as the original overall budget.                                                                                                                                                                     |

New coverage includes a populated v1 migration with reopen, dialogue length and catalogue checks, sixteen sound scores and the voice cap, the first-time keyboard flow, every opening skip point, settings persistence, all authored controls, instant hint stars, turn previews and accessibility checks.

## 8. Commands run and results

| Command                                       | Result                                                                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| pnpm format:check                             | Passed                                                                                                      |
| pnpm lint                                     | Passed within pnpm check                                                                                    |
| pnpm typecheck                                | Passed within pnpm check                                                                                    |
| pnpm test                                     | lang 147, engine 53, learning 6, ui 2, runner 24, blocks 17, content 23, game 36                            |
| pnpm build                                    | All eight workspace builds passed                                                                           |
| pnpm check                                    | Passed lint, typecheck, tests and build                                                                     |
| pnpm test:python                              | CPython parsed, compiled and matched all 47 traces                                                          |
| pnpm test:browser                             | 54 passed                                                                                                   |
| pnpm perf:step05                              | Passed the 6× CPU benchmark                                                                                 |
| pnpm screenshots:step08a                      | Both evidence journeys passed                                                                               |
| Playwright region-review and companion-review | All four historical evidence journeys passed at phone and desktop sizes using a temporary capture directory |

Yes! to first visible success overlay took 1.299 s in the keyboard test with reduced motion and 1.912 s in the animated phone capture, including a screenshot before the tap. Both are below the 20-second target. These are automated timings.

| Playwright suite        | Passing scenario                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------ |
| action-errors.spec.ts   | create failure is announced and logged                                               |
| action-errors.spec.ts   | switch failure is announced and logged                                               |
| action-errors.spec.ts   | delete failure is announced and logged                                               |
| action-errors.spec.ts   | save failure is announced and logged                                                 |
| blocks.spec.ts          | palette taps build a corridor solution                                               |
| blocks.spec.ts          | repeat holds three moves and its count can change before running                     |
| blocks.spec.ts          | keyboard edits move, delete, undo, redo and run blocks                               |
| blocks.spec.ts          | touch handles › phone touch reorders a block and drags it to trash                   |
| blocks.spec.ts          | running block has an execution marker and a failure keeps its bubble                 |
| blocks.spec.ts          | empty repeat gives a repair message and disables Run                                 |
| blocks.spec.ts          | Python matches the built program and Text imports supported changes                  |
| blocks.spec.ts          | axe finds no violations in Blocks idle or after failure                              |
| blocks.spec.ts          | Blocks solves a public mission offline after reload                                  |
| blocks.spec.ts          | keyboard handle lifts, chooses a gap and drops a block                               |
| blocks.spec.ts          | mouse handle moves a command into another repeat                                     |
| browser-support.spec.ts | dev creates a player and saves lab-01 on plain HTTP without randomUUID               |
| browser-support.spec.ts | production creates a player and saves lab-01 on plain HTTP without randomUUID        |
| browser-support.spec.ts | memory saves, older media listeners and confirmation work without newer browser APIs |
| browser-support.spec.ts | denied offline and persistent storage APIs do not interrupt a successful save        |
| companion.spec.ts       | a reload keeps stars and a replay never pays twice                                   |
| companion.spec.ts       | a cold offline browser restart restores the profile and unlocks                      |
| companion.spec.ts       | two players keep separate wallets, stars and looks                                   |
| companion.spec.ts       | shop previews, confirms a purchase, equips and removes the look                      |
| companion.spec.ts       | delete requires a full hold and separate confirmation; keyboard can cancel           |
| companion.spec.ts       | blocked IndexedDB offers a dismissible notice and a playable session                 |
| companion.spec.ts       | a database version change closes the connection and offers reload                    |
| companion.spec.ts       | boss installs the gyro ring and opens the Region 2 notice                            |
| companion.spec.ts       | profile picker, bay, shop and reward results pass axe                                |
| dev-worker.spec.ts      | the Vite dev server never registers a worker                                         |
| foundation.spec.ts      | Play and Back navigate between accessible screens                                    |
| foundation.spec.ts      | the shell reloads and accepts keyboard input offline                                 |
| hook.spec.ts            | an inventor wakes Bolt, counts steps, writes a plan and previews a turn              |
| hook.spec.ts            | Skip works in every scene and settings replay and volumes survive reload             |
| hook.spec.ts            | each mission exposes its authored controls and instant hints change stars            |
| phone.spec.ts           | phone keeps the canvas and all twelve executing blocks in view                       |
| phone.spec.ts           | nested repeat buttons fit the phone and have spaced touch targets                    |
| phone.spec.ts           | edge drag scrolls a long program and reaches the pinned trash                        |
| region.spec.ts          | three missions earn stars and unlock the next tile; locked stops cannot open         |
| region.spec.ts          | extra blocks earn two stars and an efficient replay improves the best score          |
| region.spec.ts          | hints highlight an incomplete run, copy ghost blocks and cost the independent star   |
| region.spec.ts          | one corrected turn fixes the lab-06 starter                                          |
| region.spec.ts          | map, briefing, player, hints and results pass axe                                    |
| region.spec.ts          | the level palette and hard limit constrain every insertion                           |
| region.spec.ts          | the second hint can show a stopping block before the first run                       |
| workshop.spec.ts        | corridor reaches success with feedback at the goal tile                              |
| workshop.spec.ts        | three line steps highlight the loop body, header and body again                      |
| workshop.spec.ts        | seeking to zero restores the start pose                                              |
| workshop.spec.ts        | falling into a hole marks the failing span                                           |
| workshop.spec.ts        | syntax feedback appears under its line without starting playback                     |
| workshop.spec.ts        | reduced motion finishes and stops scheduling animation frames                        |
| workshop.spec.ts        | keyboard alone opens the Workshop, runs, pauses, steps and resets                    |
| workshop.spec.ts        | axe finds no violations idle or after a failure                                      |
| workshop.spec.ts        | offline shell loads the player and advances to a second mission                      |
| world-size.spec.ts      | all 13 lab worlds have touch-sized tiles at 390 by 844                               |

## 9. Bundle

The initial JavaScript is 71,656 gzip bytes against an 85,000-byte budget. The complete production directory is 187,102 gzip bytes against 250,000. Each file was compressed separately. Opening and synth are asynchronous chunks.

| Production file                 | Gzip bytes |
| ------------------------------- | ---------- |
| `app.webmanifest`               | 202        |
| `assets/LocalGame-B7auRADZ.js`  | 68,181     |
| `assets/LocalGame-CcbeL3wr.css` | 6,807      |
| `assets/Opening-CER7T-5a.js`    | 2,784      |
| `assets/game-BilFNzNo.js`       | 71,656     |
| `assets/game-BwGdCMoI.css`      | 1,168      |
| `assets/synth-D1TlIAx5.js`      | 1,052      |
| `bolt-192.png`                  | 8,474      |
| `bolt-512.png`                  | 25,873     |
| `index.html`                    | 314        |
| `sw.js`                         | 591        |

## 10. Screenshots and video

| Moment        | 390 × 844                                                                  | 1280 × 800                                                                     |
| ------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| island        | [phone-island.png](../screenshots/step-08a/phone-island.png)               | [desktop-island.png](../screenshots/step-08a/desktop-island.png)               |
| sleeping-lab  | [phone-sleeping-lab.png](../screenshots/step-08a/phone-sleeping-lab.png)   | [desktop-sleeping-lab.png](../screenshots/step-08a/desktop-sleeping-lab.png)   |
| wake-bolt     | [phone-wake-bolt.png](../screenshots/step-08a/phone-wake-bolt.png)         | [desktop-wake-bolt.png](../screenshots/step-08a/desktop-wake-bolt.png)         |
| hello-bolt    | [phone-hello-bolt.png](../screenshots/step-08a/phone-hello-bolt.png)       | [desktop-hello-bolt.png](../screenshots/step-08a/desktop-hello-bolt.png)       |
| first-wave    | [phone-first-wave.png](../screenshots/step-08a/phone-first-wave.png)       | [desktop-first-wave.png](../screenshots/step-08a/desktop-first-wave.png)       |
| counting      | [phone-counting.png](../screenshots/step-08a/phone-counting.png)           | [desktop-counting.png](../screenshots/step-08a/desktop-counting.png)           |
| plan-reveal   | [phone-plan-reveal.png](../screenshots/step-08a/phone-plan-reveal.png)     | [desktop-plan-reveal.png](../screenshots/step-08a/desktop-plan-reveal.png)     |
| turn-preview  | [phone-turn-preview.png](../screenshots/step-08a/phone-turn-preview.png)   | [desktop-turn-preview.png](../screenshots/step-08a/desktop-turn-preview.png)   |
| wall-reaction | [phone-wall-reaction.png](../screenshots/step-08a/phone-wall-reaction.png) | [desktop-wall-reaction.png](../screenshots/step-08a/desktop-wall-reaction.png) |
| celebration   | [phone-celebration.png](../screenshots/step-08a/phone-celebration.png)     | [desktop-celebration.png](../screenshots/step-08a/desktop-celebration.png)     |
| moods         | [phone-moods.png](../screenshots/step-08a/phone-moods.png)                 | [desktop-moods.png](../screenshots/step-08a/desktop-moods.png)                 |
| settings      | [phone-settings.png](../screenshots/step-08a/phone-settings.png)           | [desktop-settings.png](../screenshots/step-08a/desktop-settings.png)           |

The 16.48-second, 390 × 844 phone recording begins at the title screen, includes player creation and holds on the third success overlay after the credits finish counting. Playwright records picture only. The game plays synthesized audio during the live flow. [first-five-minutes.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-08a/first-five-minutes.webm)

## 11. Deviations from this prompt, and why

Fetched main (63c79a5) contained Step 7. The new branch was created from main and fast-forwarded locally to the existing Step 7.1 hotfix (ea0d364) before story work began. All Step 8A commits are local. Longer requested dialogue is divided at sentence boundaries to keep each Bolt bubble within ten words. The authored opening runs about 37 seconds at its paced speed and can be tapped through faster.

## 12. Open questions

When the original playtester returns, can they predict where two move blocks will take Bolt, explain what GO will do, and choose to play another level unaided? The automated journeys and CPU throttle cannot answer how the game feels on their own phone.

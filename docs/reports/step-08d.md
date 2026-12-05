## 1. Summary

After restoring the generator, a child can teach Bolt from examples, see him make and correct a biased guess, and take their own working Python program home. The phone map brings the next room to the top. Predict & GO and three Glitch missions turn reading and debugging a plan into observable skills. The certificate and field notes reflect the active profile’s actual evidence.

## 2. Sound fix

The first touch can create a suspended Web Audio context before the browser grants activation. Step 8C listened to pointerdown and keydown. It also held a flag while an earlier resume promise was pending, which prevented an eligible later event from retrying. The handler now creates the graph on first input and calls resume synchronously on pointerdown, pointerup, touchend, click and keydown whenever needed. Fresh queued sounds flush once the context runs.

| Test condition                                                                                         | Step 8C path                                                    | Step 8D path                                                                                      |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Native desktop Chromium, mobile touch context, strict autoplay flag                                    | Passed                                                          | Passed                                                                                            |
| Same Chromium and real audio graph, with a pending pre-release resume as on the affected Android phone | Failed after 2,500 ms. Expected running and received suspended. | Passed after the first tap. A later wave block produced a measured signal above 0.005 full scale. |

The detached reproduction commit was `e8a8807`. The reproduction worktree was restored and removed. Both permanent cases use `--autoplay-policy=user-gesture-required`, mobile touch input and a real analyser connected to the final WaveShaper. All interactions in these cases are taps. The second case supplies the Android activation timing. Desktop Chromium alone also passed the original code with the stronger document-user-activation flag.

In Settings, **Sound diagnostics** reports the context state and sample rate and offers **Play test sound**. The recovery chip is available across screens after an unsuccessful activation. Device volume guidance stays visible with diagnostics closed.

## 3. Snack lesson

Find-S starts with the first positive example’s shape, colour and mark. Each subsequent positive example removes constraints it contradicts. Negative labels stay in the on-screen history. With no positive examples Bolt predicts no snacks. If no feature is shared, he predicts every object is a snack. The pure learner exports `learnRule`, `predict` and `describeRule`. Its property test covers all 32³ ordered triples in the feature space.

The inventor labels a yellow battery, grey crate, second yellow battery, yellow ball, blue can and red book. Labelling the two batteries as snacks produces “tube-shaped, yellow, with a lightning mark.” A new yellow battery passes, the beach ball fails and the blue battery is wrongly rejected. Labelling the blue battery as a seventh example removes yellow. The same three tests then all agree with the objects’ actual purposes.

Labelling the yellow ball as a snack leaves just yellow in the rule. Bolt consequently calls the new yellow ball a snack, shows the mistake, and offers **Teach again**. Guesses use a local English system voice when available. Bolt’s generated voice and visible words also work without one. Finishing stores the rule, example count and correction flag, lights the Learning spark, and unlocks the face-recognition card. Completing the boss unlocks lesson replay in Bolt’s brain.

## 4. Predict & GO

From lab-04 onward, Predict sits beside GO. The first hallway visit introduces it, and the profile remembers the toggle. GO pauses for a tile when Predict is on. Touch chooses directly. Arrow keys move tile focus and Enter confirms. The mark stays on the world while the actual trail plays. Bolt compares the final coordinates even after an incomplete or failed run.

The first correct prediction in each eligible room earns one crystal. The profile evidence and wallet update in one transaction. Replaying a correct prediction or an imperfect mission keeps that entitlement at one. The economy property test now varies predictions alongside scores. An IndexedDB test submits concurrent correct incomplete runs and checks isolation from another profile.

## 5. Glitch

In the vents, radio loft and workshop doors, a three-second introduction shows the correct plan and Glitch’s changes. A longest-common-subsequence comparison preserves the unchanged instructions. The altered plan is the authored buggy starter. Tapping skips the scene. Reduced motion shows the changed plan immediately. Glitch hides beside the editor, chirps and tumbles into a jar on a successful fix. The bay displays one jar per different bug caught.

## 6. Ending and map

The opening’s full-screen cinema now hosts the first generator clear. The real cutaway lights from roof to basement over the generator roar. Bolt’s chest and eyes flash as he recognises a battery. The interactive snack lesson waits for each label and guess. The Gyro Spinner fits onto Bolt and spins, then a window opens onto Loop Canyon. The ending reaches **What you can do now** before the earned reward. Each scene has a way forward. Skip ending goes directly to the reward and the lesson remains available in the brain. Reduced motion uses still poses and short fades.

On phones, Continue names and opens the next machine. After all thirteen clears, Replay a room moves focus to the room list. Menu holds the secondary actions. Desktop keeps those actions visible.

## 7. Proof of learning

The field notes show an earned statement or the next action for each skill. A saved plan size supports the algorithm statement. Viewed Python records command names. Successful Fix it runs record distinct catches. Correct predictions record distinct rooms. Finishing the lesson records the number of labelled examples. A legacy best plan size can support the algorithm statement. A missing historical boss program becomes downloadable after the child solves the boss again.

The PNG certificate contains the profile nickname, date, current Bolt appearance and earned skills. Save image downloads it. Share appears when the browser supports sharing the actual PNG file. **Take your code home** downloads `bolt_lab.py` with the authored boss map and commands, the child’s latest winning calls and IDLE instructions. Turtle animates the grid by default. Text mode uses standard Python without a display. CI compiles and runs each reference boss export and a deliberately failing turn. A separate graphical smoke run used Python 3.12.16 and Tk 9.0. Its real turtle canvas contained 41 items at the generator, and its window title reported power restored. The test closed the window automatically. The browser download test adds a seventeenth instruction and compares the exported program with those exact calls.

```text
$ python3 bolt_lab.py --text
 1. move() -> (2, 1) E
 2. pick_up() -> (2, 1) E
 3. move() -> (3, 1) E
 4. move() -> (4, 1) E
 5. turn_right() -> (4, 1) S
 6. move() -> (4, 2) S
 7. pick_up() -> (4, 2) S
 8. move() -> (4, 3) S
 9. pick_up() -> (4, 3) S
10. turn_left() -> (4, 3) E
11. move() -> (5, 3) E
12. drop() -> (5, 3) E
13. move() -> (6, 3) E
14. turn_right() -> (6, 3) S
15. move() -> (6, 4) S
16. wave() -> (6, 4) S
Bolt reached the generator! Power restored.
```

The deliberate wall collision reported `Line 2: A wall blocked Bolt's way! Check which way Bolt is facing.`

## 8. Tests changed

- Map actions in the shared browser helpers and existing evidence scripts now open Menu when required. The keyboard-only foundation and workshop tests follow Continue, Menu, Back and Workshop in their new focus order. The production Workshop absence check inspects every button, including collapsed menu items. Existing room order, touch sizes, stars, wallet and offline assertions are retained.
- The lab-06 briefing assertion expects Glitch’s new line. The corrected-turn test still fixes the starter and checks its result. New cases compare both displayed plans in all three introductions and check the resulting jar.
- The original boss ceremony test now encounters the interactive lesson, skips that scene and continues through the skills screen to its original award and module checks. It checks the still canyon under reduced motion. The earlier review capture follows the same navigation. A separate test plays the complete lesson, including the blue-battery mistake, correction and a mislabelled replay.
- The volume migration test opens diagnostics, checks the running state, and locates the renamed test-sound button. Its prior settings and progress expectations remain. The native and release-gated touch tests add output measurements. The existing synth event matrix now covers Bug caught.
- The no-grinding property test now includes prediction entitlement. New tests cover transactional prediction awards, correct and incorrect tile guesses, rule properties, skills, the PNG download and actual exported Python. A local-voice test double records each spoken guess, and a file-sharing double verifies that Share receives the actual certificate PNG. Accessibility checks cover the lesson, tile selection, Glitch scene, full-screen ending, skills and certificate.

## 9. Commands run and results

| Command                    | Result                                                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`        | Passed                                                                                                                      |
| `pnpm lint`                | Passed across all eight packages and root tooling                                                                           |
| `pnpm typecheck`           | Passed across all eight packages and root tooling                                                                           |
| `pnpm test`                | 331 passed. blocks 17, content 24, engine 53, game 55, lang 147, learning 9, runner 24, ui 2                                |
| `pnpm build`               | Production build passed                                                                                                     |
| `pnpm check`               | Lint, type checking, unit tests and build passed together                                                                   |
| `pnpm test:python`         | Python 3.12.16 matched all 47 compatibility traces. Both generated files passed py_compile and the text-mode output checks. |
| `pnpm test:browser`        | 80 passed in 3.6m                                                                                                           |
| `pnpm screenshots:step08d` | Both viewport suites and the audio/video recording passed                                                                   |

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
| payoff.spec.ts          | phone Continue and Menu lead to the next machine and earned-only field notes                         |
| payoff.spec.ts          | Predict grades the final tile on incomplete plans and pays once across replays                       |
| payoff.spec.ts          | Glitch edits lab-06 and goes into a jar                                                              |
| payoff.spec.ts          | Glitch edits lab-09 and goes into a jar                                                              |
| payoff.spec.ts          | Glitch edits lab-12 and goes into a jar                                                              |
| payoff.spec.ts          | the boss teaches from actual labels and exports the child’s winning plan and certificate             |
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
| touch-audio.spec.ts     | a finger tap renders block audio with native strict autoplay                                         |
| touch-audio.spec.ts     | a finger tap renders block audio with pending pre-activation resume                                  |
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

## 10. Bundle

The initial JavaScript is **74,186 gzip bytes** against the 85,000-byte budget. The complete app is **219,433 gzip bytes** against 320,000. Each production file is compressed independently at level six. The lesson, ending, certificate and Python generator are separate on-demand chunks.

| Production file                     | Gzip bytes |
| ----------------------------------- | ---------- |
| `app.webmanifest`                   | 202        |
| `assets/Brain-Ra2EHoVl.js`          | 1,140      |
| `assets/Building-Bk9MiOsf.js`       | 3,209      |
| `assets/Certificate-BuA5PlEA.js`    | 1,101      |
| `assets/Discovery-B2lbdP4r.js`      | 1,542      |
| `assets/Ending-D_msK8pa.js`         | 1,207      |
| `assets/LocalGame-C-efFxYA.js`      | 49,226     |
| `assets/LocalGame-CuB9jgSt.css`     | 10,589     |
| `assets/Opening-CY6urwLl.js`        | 1,180      |
| `assets/PythonPlan-CJ-hi_uV.js`     | 629        |
| `assets/Scenery-Dr6cPZjH.js`        | 1,772      |
| `assets/Skills-vHeFJSJ_.js`         | 1,435      |
| `assets/SnackLesson-BKmXCK8E.js`    | 2,879      |
| `assets/discoveries.en-HD7cJHwj.js` | 399        |
| `assets/game-BwGdCMoI.css`          | 1,168      |
| `assets/game-DYInYDKJ.js`           | 74,186     |
| `assets/music-DS1pHLym.js`          | 779        |
| `assets/src-Br__Qr5I.js`            | 29,393     |
| `assets/takeHome-DObA6wIH.js`       | 1,964      |
| `bolt-192.png`                      | 8,474      |
| `bolt-512.png`                      | 25,873     |
| `index.html`                        | 318        |
| `sw.js`                             | 768        |

## 11. Screenshots and video

95 PNG files include 390 × 844 and 1280 × 800 views, with separate 1000 × 780 certificate downloads. The 46.6-second phone recording follows GO through the generator repair, city card, entire lesson, Gyro ceremony, canyon and skills screen. It contains VP9 video and game audio in Opus. [payoff.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-08d/payoff.webm)

| Scene                 | Phone                                                                                      | Desktop                                                                                        |
| --------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| bug-jars              | [phone-bug-jars.png](../screenshots/step-08d/phone-bug-jars.png)                           | [desktop-bug-jars.png](../screenshots/step-08d/desktop-bug-jars.png)                           |
| certificate-export    | [phone-certificate-export.png](../screenshots/step-08d/phone-certificate-export.png)       | [desktop-certificate-export.png](../screenshots/step-08d/desktop-certificate-export.png)       |
| certificate           | [phone-certificate.png](../screenshots/step-08d/phone-certificate.png)                     | [desktop-certificate.png](../screenshots/step-08d/desktop-certificate.png)                     |
| corrected-rule        | [phone-corrected-rule.png](../screenshots/step-08d/phone-corrected-rule.png)               | [desktop-corrected-rule.png](../screenshots/step-08d/desktop-corrected-rule.png)               |
| ending-1              | [phone-ending-1.png](../screenshots/step-08d/phone-ending-1.png)                           | [desktop-ending-1.png](../screenshots/step-08d/desktop-ending-1.png)                           |
| ending-2              | [phone-ending-2.png](../screenshots/step-08d/phone-ending-2.png)                           | [desktop-ending-2.png](../screenshots/step-08d/desktop-ending-2.png)                           |
| ending-4              | [phone-ending-4.png](../screenshots/step-08d/phone-ending-4.png)                           | [desktop-ending-4.png](../screenshots/step-08d/desktop-ending-4.png)                           |
| ending-5              | [phone-ending-5.png](../screenshots/step-08d/phone-ending-5.png)                           | [desktop-ending-5.png](../screenshots/step-08d/desktop-ending-5.png)                           |
| extra-example         | [phone-extra-example.png](../screenshots/step-08d/phone-extra-example.png)                 | [desktop-extra-example.png](../screenshots/step-08d/desktop-extra-example.png)                 |
| face-recognition-card | [phone-face-recognition-card.png](../screenshots/step-08d/phone-face-recognition-card.png) | [desktop-face-recognition-card.png](../screenshots/step-08d/desktop-face-recognition-card.png) |
| lab-06-caught         | [phone-lab-06-caught.png](../screenshots/step-08d/phone-lab-06-caught.png)                 | [desktop-lab-06-caught.png](../screenshots/step-08d/desktop-lab-06-caught.png)                 |
| lab-06-changed        | [phone-lab-06-changed.png](../screenshots/step-08d/phone-lab-06-changed.png)               | [desktop-lab-06-changed.png](../screenshots/step-08d/desktop-lab-06-changed.png)               |
| lab-06-original       | [phone-lab-06-original.png](../screenshots/step-08d/phone-lab-06-original.png)             | [desktop-lab-06-original.png](../screenshots/step-08d/desktop-lab-06-original.png)             |
| lab-09-caught         | [phone-lab-09-caught.png](../screenshots/step-08d/phone-lab-09-caught.png)                 | [desktop-lab-09-caught.png](../screenshots/step-08d/desktop-lab-09-caught.png)                 |
| lab-09-changed        | [phone-lab-09-changed.png](../screenshots/step-08d/phone-lab-09-changed.png)               | [desktop-lab-09-changed.png](../screenshots/step-08d/desktop-lab-09-changed.png)               |
| lab-09-original       | [phone-lab-09-original.png](../screenshots/step-08d/phone-lab-09-original.png)             | [desktop-lab-09-original.png](../screenshots/step-08d/desktop-lab-09-original.png)             |
| lab-12-caught         | [phone-lab-12-caught.png](../screenshots/step-08d/phone-lab-12-caught.png)                 | [desktop-lab-12-caught.png](../screenshots/step-08d/desktop-lab-12-caught.png)                 |
| lab-12-changed        | [phone-lab-12-changed.png](../screenshots/step-08d/phone-lab-12-changed.png)               | [desktop-lab-12-changed.png](../screenshots/step-08d/desktop-lab-12-changed.png)               |
| lab-12-original       | [phone-lab-12-original.png](../screenshots/step-08d/phone-lab-12-original.png)             | [desktop-lab-12-original.png](../screenshots/step-08d/desktop-lab-12-original.png)             |
| learned-rule          | [phone-learned-rule.png](../screenshots/step-08d/phone-learned-rule.png)                   | [desktop-learned-rule.png](../screenshots/step-08d/desktop-learned-rule.png)                   |
| learning-spark        | [phone-learning-spark.png](../screenshots/step-08d/phone-learning-spark.png)               | [desktop-learning-spark.png](../screenshots/step-08d/desktop-learning-spark.png)               |
| lesson-intro          | [phone-lesson-intro.png](../screenshots/step-08d/phone-lesson-intro.png)                   | [desktop-lesson-intro.png](../screenshots/step-08d/desktop-lesson-intro.png)                   |
| map                   | [phone-map.png](../screenshots/step-08d/phone-map.png)                                     | [desktop-map.png](../screenshots/step-08d/desktop-map.png)                                     |
| menu                  | [phone-menu.png](../screenshots/step-08d/phone-menu.png)                                   | Desktop navigation stays expanded                                                              |
| mislabel-rule         | [phone-mislabel-rule.png](../screenshots/step-08d/phone-mislabel-rule.png)                 | [desktop-mislabel-rule.png](../screenshots/step-08d/desktop-mislabel-rule.png)                 |
| mislabel-yellow-ball  | [phone-mislabel-yellow-ball.png](../screenshots/step-08d/phone-mislabel-yellow-ball.png)   | [desktop-mislabel-yellow-ball.png](../screenshots/step-08d/desktop-mislabel-yellow-ball.png)   |
| predict-after         | [phone-predict-after.png](../screenshots/step-08d/phone-predict-after.png)                 | [desktop-predict-after.png](../screenshots/step-08d/desktop-predict-after.png)                 |
| predict-before        | [phone-predict-before.png](../screenshots/step-08d/phone-predict-before.png)               | [desktop-predict-before.png](../screenshots/step-08d/desktop-predict-before.png)               |
| retest-1-guess        | [phone-retest-1-guess.png](../screenshots/step-08d/phone-retest-1-guess.png)               | [desktop-retest-1-guess.png](../screenshots/step-08d/desktop-retest-1-guess.png)               |
| retest-1-reveal       | [phone-retest-1-reveal.png](../screenshots/step-08d/phone-retest-1-reveal.png)             | [desktop-retest-1-reveal.png](../screenshots/step-08d/desktop-retest-1-reveal.png)             |
| retest-2-guess        | [phone-retest-2-guess.png](../screenshots/step-08d/phone-retest-2-guess.png)               | [desktop-retest-2-guess.png](../screenshots/step-08d/desktop-retest-2-guess.png)               |
| retest-2-reveal       | [phone-retest-2-reveal.png](../screenshots/step-08d/phone-retest-2-reveal.png)             | [desktop-retest-2-reveal.png](../screenshots/step-08d/desktop-retest-2-reveal.png)             |
| retest-3-guess        | [phone-retest-3-guess.png](../screenshots/step-08d/phone-retest-3-guess.png)               | [desktop-retest-3-guess.png](../screenshots/step-08d/desktop-retest-3-guess.png)               |
| retest-3-reveal       | [phone-retest-3-reveal.png](../screenshots/step-08d/phone-retest-3-reveal.png)             | [desktop-retest-3-reveal.png](../screenshots/step-08d/desktop-retest-3-reveal.png)             |
| skills                | [phone-skills.png](../screenshots/step-08d/phone-skills.png)                               | [desktop-skills.png](../screenshots/step-08d/desktop-skills.png)                               |
| teach-again           | [phone-teach-again.png](../screenshots/step-08d/phone-teach-again.png)                     | [desktop-teach-again.png](../screenshots/step-08d/desktop-teach-again.png)                     |
| test-1-guess          | [phone-test-1-guess.png](../screenshots/step-08d/phone-test-1-guess.png)                   | [desktop-test-1-guess.png](../screenshots/step-08d/desktop-test-1-guess.png)                   |
| test-1-reveal         | [phone-test-1-reveal.png](../screenshots/step-08d/phone-test-1-reveal.png)                 | [desktop-test-1-reveal.png](../screenshots/step-08d/desktop-test-1-reveal.png)                 |
| test-2-guess          | [phone-test-2-guess.png](../screenshots/step-08d/phone-test-2-guess.png)                   | [desktop-test-2-guess.png](../screenshots/step-08d/desktop-test-2-guess.png)                   |
| test-2-reveal         | [phone-test-2-reveal.png](../screenshots/step-08d/phone-test-2-reveal.png)                 | [desktop-test-2-reveal.png](../screenshots/step-08d/desktop-test-2-reveal.png)                 |
| test-3-guess          | [phone-test-3-guess.png](../screenshots/step-08d/phone-test-3-guess.png)                   | [desktop-test-3-guess.png](../screenshots/step-08d/desktop-test-3-guess.png)                   |
| test-3-reveal         | [phone-test-3-reveal.png](../screenshots/step-08d/phone-test-3-reveal.png)                 | [desktop-test-3-reveal.png](../screenshots/step-08d/desktop-test-3-reveal.png)                 |
| training-1            | [phone-training-1.png](../screenshots/step-08d/phone-training-1.png)                       | [desktop-training-1.png](../screenshots/step-08d/desktop-training-1.png)                       |
| training-2            | [phone-training-2.png](../screenshots/step-08d/phone-training-2.png)                       | [desktop-training-2.png](../screenshots/step-08d/desktop-training-2.png)                       |
| training-3            | [phone-training-3.png](../screenshots/step-08d/phone-training-3.png)                       | [desktop-training-3.png](../screenshots/step-08d/desktop-training-3.png)                       |
| training-4            | [phone-training-4.png](../screenshots/step-08d/phone-training-4.png)                       | [desktop-training-4.png](../screenshots/step-08d/desktop-training-4.png)                       |
| training-5            | [phone-training-5.png](../screenshots/step-08d/phone-training-5.png)                       | [desktop-training-5.png](../screenshots/step-08d/desktop-training-5.png)                       |
| training-6            | [phone-training-6.png](../screenshots/step-08d/phone-training-6.png)                       | [desktop-training-6.png](../screenshots/step-08d/desktop-training-6.png)                       |

## 12. Deviations from this prompt, and why

Native desktop Chromium granted enough activation for the old code to pass the strict mobile-tap case. The deterministic red case therefore models the Android pending-resume behaviour on a real Chromium AudioContext and measures real output. The app now links to the existing pure learning workspace. No external runtime dependency or third-party asset was added.

The game cannot recover the contents of a boss program from older star-only records. It offers the export once a winning source has been recorded. The browser’s ability to share files determines whether the certificate offers Share.

## 13. Open questions

Does the founder’s Android handset produce sound on the first tap, and what state and sample rate does it report? Can an inventor explain why adding a blue example changed Bolt’s guesses, then change a command in IDLE and predict the result? The checks cover Chromium, Python’s text mode and the default turtle animation. Physical speaker balance, the Android share sheet and a child’s experience editing in IDLE still need a playtest.

## 1. Summary

Step 12 adds offline narration, a robot name and reading preferences per player, and a translation kit for human translators. The six campaign debugging missions now teach five different repairs. Watching the starter leaves mastery, hints, rewards and the easier-version offer alone. Both bosses passed the requested phone layout checks. The production entry is 77.10 kB gzip and the complete build is 270.45 kB gzip.

## 2. Step 11 follow-ups

A run identical to a Fix it starter is a demonstration. Returning to that same plan with Undo also counts as watching. An unsuccessful edited plan still counts. This applies to campaign and practice, including leaving and reopening the app. The longer-plan hint appears for wrong-block, count and placement bugs. The swap picker remains available for all five kinds.

In the Step 11 worked example, lab-04 raises turning from 0.2000 to 0.6000 and lab-05 raises it to 0.8903. In lab-06 the child runs the unchanged plan twice, swaps the incorrect turn and solves. Turning rises to **0.9774** on its third observation. Finding and fixing a bug each rise from 0.2000 to **0.6000** on a correct observation. The child earns all three stars. The worked example in [the Step 11 report](step-11.md) now includes this outcome.

| Mission | Bug kind  | Repair                                         | Glitch scene and after-run hint                                        |
| ------- | --------- | ---------------------------------------------- | ---------------------------------------------------------------------- |
| lab-06  | wrong     | Swap the right turn for a left turn.           | Glitch swapped one of my blocks. Tap it to change it!                  |
| lab-09  | missing   | Insert one move before picking up the battery. | Glitch took one of my blocks away. Can you put it back?                |
| lab-12  | extra     | Remove the extra move before the right turn.   | Glitch sneaked an extra block in. Can you find it?                     |
| can-05  | count     | Change the repeat count from 3 to 2.           | Glitch changed a number. Check how many times I repeat!                |
| can-08  | placement | Move the pickup outside the three-move loop.   | Glitch moved a block into the wrong place. Inside or outside the loop? |
| can-11  | count     | Change the inner repeat count from 2 to 3.     | Glitch changed a number. Check how many times I repeat!                |

A loop review gets one extra block if the resulting budget is strictly smaller than its unrolled solution. Otherwise the budget equals the reference size.

| Review           | Reference blocks | New limit | Unrolled actions |
| ---------------- | ---------------- | --------- | ---------------- |
| review-repeat-1  | 2                | 3         | 5                |
| review-repeat-2  | 2                | 3         | 4                |
| review-pattern-1 | 3                | 4         | 8                |
| review-pattern-2 | 5                | 6         | 8                |
| review-nested-1  | 5                | 6         | 12               |
| review-nested-2  | 5                | 6         | 15               |

## 3. Read aloud

Read aloud defaults to on. Bolt's lines follow his chirps by 550 ms, at rate 0.9, using the player's voice volume. Music ducks while the voice is speaking. Starting playback cancels queued and active narration. The success or failure line can play when the plan stops. A drawn speaker replays bubbles, mission text, hints, learned and real-robot cards, snack lessons, quiz questions and answer choices, and feedback prompts. Long panels wait for a tap.

The browser must report an installed local voice matching the UI locale or its base language. A late voice-list update enables the controls. With a missing speech API, only remote voices or an unmatched language, the replay buttons disappear and Settings displays one explanation. No speech text leaves the device.

## 4. Translation readiness

The English inventory contains **1,131** distinct messages from the game, curriculum, editor and execution feedback. Named slots carry values such as robot names and counts. Paired entries cover singular and plural wording. Production coverage is English 100%, isiXhosa 0% and Afrikaans 0%. The grown-up area displays all three. The language picker checks the 95% threshold and each untranslated entry falls back to English. Non-English catalogues load when selected.

The developer-only pseudo-locale wraps messages in brackets, accents letters and adds 35% to the letter count with upward rounding. It preserves placeholders and Python syntax. The phone and desktop journeys checked the map, grown-up tables, early missions, editor controls and discovery card for horizontal overflow and clipped text, with axe checks in the editor, tables and card. Translated block labels have the literal Python command underneath. The English editor keeps its existing progressive Show Python control.

[Translator guide](../translation/README.md) · [English CSV](../translation/en.csv) · [isiXhosa CSV](../translation/xh.csv) · [Afrikaans CSV](../translation/af.csv) · [Architecture decision](../adr/0020-reach-narration-and-translation.md)

The CSVs include the reference text, key, context, maximum length, placeholders and translation column. Importing checks each supplied row against the current English kit. A validation failure preserves the previous catalogue. The local preview can opt into an incomplete language. Neither human-language CSV contains a machine translation.

## 5. Name your robot

Rename is in the robot bay. It accepts 1–12 Unicode letters, spaces and hyphens, with at least one letter, and offers Restore default name. The name is stored with the local player. The browser test names the robot Nova and verifies the greeting, learned card, certificate description, exported Python comment and bay description after reload. The certificate canvas also draws the name. The grown-up note explains that the name stays on the device like the nickname.

## 6. Easier reading

Normal, Large and Extra large use 100%, 118.75% and 137.5% of the base type size. Easy-read uses system fonts, increases spacing and text weight, removes italics and aligns text to the left. At 390 × 844 with both Extra large and Easy-read enabled, the world canvas, palette row, three program blocks and Go control were fully in view in lab-boss and can-boss. Both layouts also passed at 1280 × 800. Long hints, bubbles and program lists scroll.

## 7. Tests changed

| File                                     | Expectation and reason                                                                                                                                                                                                                                      |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/content/test/regions.test.ts`  | Each starter still fails and has edit distance one. The declared kind now determines the expected size delta and whether command, repeat count or nesting changes. This replaces the former equal-size requirement and the canyon-specific swap assumption. |
| `packages/content/test/practice.test.ts` | Loop reviews must use the new spare-block rule and remain smaller than their unrolled solutions. Each wrong-block practice starter must differ in one line at the same nesting depth and fail on simulation.                                                |
| `apps/game/test/learning.test.ts`        | The worked example checks the actual saved mastery values and star reward after two observations of the starter and a repair.                                                                                                                               |
| `apps/game/test/catalogues.test.ts`      | A React syntax-tree scan checks rendered copy and accessible labels. Message tests exercise pseudo expansion, protected commands, named slots, the 95% boundary and per-message fallback.                                                                   |
| `apps/game/e2e/browser-support.spec.ts`  | Finishes pending asset handlers before tearing down the insecure-origin simulation. Its two server journeys retain every profile, capability and reward assertion.                                                                                          |
| `apps/game/e2e/fix-it.spec.ts`           | The canyon test still swaps, undoes and checks the longer-plan hint, then solves can-08 by moving the pickup outside the loop with the keyboard. Lab-06 still requires the swap.                                                                            |
| `apps/game/e2e/region.spec.ts`           | Both untouched lab-06 runs now expect the specified Glitch instruction. The test also checks the hint pulse and easier offer stay absent.                                                                                                                   |
| `apps/game/e2e/payoff.spec.ts`           | The six spoken snack guesses stay exact. The fake collects the guess-phase utterances and advances through the chirps because narration now also speaks the other lesson phases.                                                                            |
| `apps/game/e2e/reach.spec.ts`            | Covers all six starters, the worked example, budgets, voice matching and timing, persistence, availability, rename and exports, pseudo-English overflow, both boss layouts and accessibility.                                                               |
| `apps/game/e2e/translation.spec.ts`      | A sample import succeeds with the original placeholder. Substituting a different placeholder fails and preserves the previously imported catalogue.                                                                                                         |

## 8. Commands run and results

- `pnpm format:check` passed.
- `pnpm check` passed, including `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.
- Unit tests passed, **410 total**. blocks 17, content 73, engine 53, game 77, lang 148, learning 15, runner 25, ui 2.
- `pnpm test:python` passed. CPython parsed, compiled and matched 47 traces. Both take-home boss programs also ran through successful and failing paths.
- `python3 tooling/translations.py export` refreshed all three CSVs.
- `pnpm screenshots:step12` passed 30 viewport cases. The screenshot pairs are listed below.
- `pnpm test:browser` passed **114 tests in 4.7m** with four local workers. The individual tests are grouped by spec below. An earlier run exposed an extra space in the loop counter. The replay assertions were kept and the rendered counter was corrected. A subsequent run was interrupted after an export refreshed the development server. Re-exporting identical coverage now leaves the running game alone. A later compatibility run exposed a route-teardown race, which was corrected before the final run.

- **action-errors.spec.ts**
  - create failure is announced and logged.
  - delete failure is announced and logged.
  - save failure is announced and logged.
  - switch failure is announced and logged.

- **adventure.spec.ts**
  - lab-03 unlocks its illustrated card once and keeps it in the bay.
  - lab-04 unlocks its illustrated card once and keeps it in the bay.
  - lab-06 unlocks its illustrated card once and keeps it in the bay.
  - lab-07 unlocks its illustrated card once and keeps it in the bay.
  - lab-11 unlocks its illustrated card once and keeps it in the bay.
  - lab-boss unlocks its illustrated card once and keeps it in the bay.
  - the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room.
  - the soundtrack waits for a gesture, changes theme, ducks and remembers its volume.

- **audibility.spec.ts**
  - every effect, machine and voice has audible phone-band output at default volume.
  - the browser plays a queued gesture sound after resume and expires older sounds.

- **blocks.spec.ts**
  - Blocks solves a public mission offline after reload.
  - Python matches the built program and Text imports supported changes.
  - axe finds no violations in Blocks idle or after failure.
  - empty repeat gives a repair message and disables Run.
  - keyboard edits move, delete, undo, redo and run blocks.
  - keyboard handle lifts, chooses a gap and drops a block.
  - mouse handle moves a command into another repeat.
  - palette taps build a corridor solution.
  - repeat holds three moves and its count can change before running.
  - running block has an execution marker and a failure keeps its bubble.
  - touch handles › phone touch reorders a block and drags it to trash.

- **browser-support.spec.ts**
  - denied offline and persistent storage APIs do not interrupt a successful save.
  - dev creates a player and saves lab-01 on plain HTTP without randomUUID.
  - memory saves, older media listeners and confirmation work without newer browser APIs.
  - production creates a player and saves lab-01 on plain HTTP without randomUUID.

- **canyon.spec.ts**
  - build the first four canyon plans, watch the count and collect the loop lesson.
  - every canyon station has touch-sized tiles and each Glitch shows the actual starter blocks.
  - nested counts, railway ending, earned saving and downloadable winning canyon Python.
  - the generator unlocks the sky route and the airship flies once.

- **companion.spec.ts**
  - a cold offline browser restart restores the profile and unlocks.
  - a database version change closes the connection and offers reload.
  - a reload keeps stars and a replay never pays twice.
  - blocked IndexedDB offers a dismissible notice and a playable session.
  - boss installs the gyro ring and opens the Region 2 notice.
  - delete requires a full hold and separate confirmation; keyboard can cancel.
  - profile picker, bay, shop and reward results pass axe.
  - shop previews, confirms a purchase, equips and removes the look.
  - two players keep separate wallets, stars and looks.

- **dev-worker.spec.ts**
  - the Vite dev server never registers a worker.

- **fix-it.spec.ts**
  - swap a Fix it block and explain an extended plan in can-08.
  - swap a Fix it block and explain an extended plan in lab-06.

- **foundation.spec.ts**
  - Play and Back navigate between accessible screens.
  - the shell reloads and accepts keyboard input offline.

- **hook.spec.ts**
  - Skip works in every scene and settings replay and volumes survive reload.
  - an inventor wakes Bolt, counts steps, writes a plan and previews a turn.
  - each mission exposes its authored controls and instant hints change stars.

- **learning.spec.ts**
  - both islands show due work, and two visits use the shared daily allowance.
  - chapter feelings, skip and first learned cards in Awakening Lab.
  - chapter feelings, skip and first learned cards in Loop Canyon.
  - smaller practice preserves the plan and pays no campaign reward in can-06.
  - smaller practice preserves the plan and pays no campaign reward in lab-04.
  - turn mastery schedules and rotates maintenance, pays once and resets after an unsuccessful visit.

- **luminance.spec.ts**
  - all thirteen real rooms visibly recover colour and luminance.

- **mix.spec.ts**
  - a busy four-second mix stays below the master ceiling.

- **payoff.spec.ts**
  - Glitch edits lab-06 and goes into a jar.
  - Glitch edits lab-09 and goes into a jar.
  - Glitch edits lab-12 and goes into a jar.
  - Predict grades the final tile on incomplete plans and pays once across replays.
  - phone Continue and Menu lead to the next machine and earned-only field notes.
  - the boss teaches from actual labels and exports the child’s winning plan and certificate.

- **phone-code.spec.ts**
  - every editable reference shows unwrapped Python beneath each block and both bosses fit five rows.

- **phone.spec.ts**
  - edge drag scrolls a long program and reaches the pinned trash.
  - nested repeat buttons fit the phone and have spaced touch targets.
  - phone keeps the canvas and all twelve executing blocks in view.

- **playtest.spec.ts**
  - HTTPS local playtest, gate, sound, copy, feedback, exports and private static requests.
  - opening skip and first lab boss offer form B and feedback.
  - shared-device tables and exports keep each nickname’s measurements together.

- **reach.spec.ts**
  - a late local voice enables reading and a remote-only list keeps it hidden.
  - can-05 shows its debugging instruction in the scene and after an untouched run.
  - can-08 shows its debugging instruction in the scene and after an untouched run.
  - can-11 shows its debugging instruction in the scene and after an untouched run.
  - devices without speech show the voice explanation once and hide replay buttons.
  - extra large easy-read preserves the playable area in can-boss.
  - extra large easy-read preserves the playable area in lab-boss.
  - installed local voice reads after chirps, stays quiet during runs and replays a card on demand.
  - lab-06 shows its debugging instruction in the scene and after an untouched run.
  - lab-09 shows its debugging instruction in the scene and after an untouched run.
  - lab-12 shows its debugging instruction in the scene and after an untouched run.
  - pseudo-English map, level editor and discovery card fit without clipped text.
  - reading preferences belong to each profile and survive reload.
  - renaming reaches the greeting, learned card and certificate and can be restored.
  - watching twice then repairing preserves three stars and produces a correct mastery observation.

- **region.spec.ts**
  - extra blocks earn two stars and an efficient replay improves the best score.
  - hints highlight an incomplete run, copy ghost blocks and cost the independent star.
  - map, briefing, player, hints and results pass axe.
  - one corrected turn fixes the lab-06 starter.
  - the level palette and hard limit constrain every insertion.
  - the second hint can show a stopping block before the first run.
  - three missions earn stars and unlock the next tile; locked stops cannot open.

- **repairs.spec.ts**
  - a blocked audio device shows a recovery chip after the first gesture.
  - a populated version-two profile receives the new story once and keeps its progress and chosen volume.
  - lab-02 animates its repair, saves the lit room and supports replay.
  - lab-07 animates its repair, saves the lit room and supports replay.
  - lab-10 animates its repair, saves the lit room and supports replay.
  - lab-boss animates its repair, saves the lit room and supports replay.

- **session-update.spec.ts**
  - HTTPS waiting worker prompts at the map then reloads with the saved player.
  - active sessions pause when hidden and after two idle minutes.

- **touch-audio.spec.ts**
  - a finger tap renders block audio with native strict autoplay.
  - a finger tap renders block audio with pending pre-activation resume.

- **translation.spec.ts**
  - CSV importer preserves named parameters and rejects an invalid translation before writing.

- **workshop.spec.ts**
  - axe finds no violations idle or after a failure.
  - corridor reaches success with feedback at the goal tile.
  - falling into a hole marks the failing span.
  - keyboard alone opens the Workshop, runs, pauses, steps and resets.
  - offline shell loads the player and advances to a second mission.
  - reduced motion finishes and stops scheduling animation frames.
  - seeking to zero restores the start pose.
  - syntax feedback appears under its line without starting playback.
  - three line steps highlight the loop body, header and body again.

- **world-size.spec.ts**
  - all 13 lab worlds have touch-sized tiles at 390 by 844.

## 9. Bundle

The production build measured here was generated by the final browser run. Sizes are decimal kB using gzip level 6 on each production file independently. The entry script in the built HTML is **77.10 kB** against a 90 kB budget. All delivered files plus the hosting header file total **270.45 kB** against a 500 kB budget.

| Production file                     | Gzip kB |
| ----------------------------------- | ------- |
| `_headers`                          | 0.32    |
| `app.webmanifest`                   | 0.20    |
| `assets/Brain-EnZAwvTG.js`          | 1.37    |
| `assets/Building-DM0xxqzE.js`       | 3.30    |
| `assets/Cards-k44funnV.js`          | 0.58    |
| `assets/Certificate-snQZd7-N.js`    | 1.32    |
| `assets/Cinema-l8kOKG_f.js`         | 2.59    |
| `assets/Device-LIzrnooj.js`         | 2.12    |
| `assets/Discovery-DtVyk034.js`      | 2.01    |
| `assets/Ending-CMzltoqK.js`         | 1.26    |
| `assets/Feedback-DGCvyhsI.js`       | 1.07    |
| `assets/Grown-DZalbp0t.js`          | 3.80    |
| `assets/LocalGame-Cm0vSHZ0.js`      | 92.84   |
| `assets/LocalGame-CvFSDKjb.css`     | 11.53   |
| `assets/Opening-Cfv6i10m.js`        | 1.36    |
| `assets/Practice-DjUVyhgl.js`       | 1.00    |
| `assets/PythonPlan-BGG8IFKP.js`     | 1.02    |
| `assets/Quiz-Rz-VdXWM.js`           | 2.55    |
| `assets/Railway-C_NgEmNp.js`        | 1.67    |
| `assets/Reflection-PNEzEyvz.js`     | 0.81    |
| `assets/Scenery-D45amnQt.js`        | 1.77    |
| `assets/Skills-B-pwa7Ek.js`         | 1.90    |
| `assets/Sky-DlFSZrVb.js`            | 1.55    |
| `assets/SnackLesson-DFu-GAH5.js`    | 3.35    |
| `assets/adventure-DJY42Y2N.js`      | 1.10    |
| `assets/af-DOwCrGXH.js`             | 0.05    |
| `assets/canyon-Beh3D0gY.css`        | 1.68    |
| `assets/conceptCards-DXJ7bSSE.js`   | 0.67    |
| `assets/discoveries.en-yJbIkOGz.js` | 0.54    |
| `assets/download-BS-GDMvw.js`       | 0.17    |
| `assets/game-BDdVDDcX.css`          | 1.76    |
| `assets/game-C5ZZQWU2.js`           | 77.10   |
| `assets/loop-canyon-DbGEWF0Q.js`    | 3.21    |
| `assets/machines-C2mqaQKE.js`       | 0.91    |
| `assets/music-Dty9yymx.js`          | 0.78    |
| `assets/playtest-ZCyA1y1x.css`      | 0.86    |
| `assets/practice-B6I49EEs.js`       | 2.25    |
| `assets/takeHome-Dg6fQ2UP.js`       | 2.33    |
| `assets/xh-DOwCrGXH.js`             | 0.05    |
| `bolt-192.png`                      | 8.47    |
| `bolt-512.png`                      | 25.87   |
| `index.html`                        | 0.32    |
| `sw.js`                             | 1.02    |

## 10. Screenshots and evidence

The repository contains 30 full-resolution, palette-compressed PNGs, totaling 1176.19 kB. The largest is 94.58 kB. The Evidence workflow publishes the original captures as **reach-evidence**. It also retains the existing **playtest-evidence** and **learning-evidence** artifacts for earlier steps. Local captures are in the ignored `evidence/step-12/` folder. [Evidence workflow instructions](../deploy.md)

| Capture        | 390 × 844                                                                   | 1280 × 800                                                                      |
| -------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| easy-can-boss  | [phone-easy-can-boss.png](../screenshots/step-12/phone-easy-can-boss.png)   | [desktop-easy-can-boss.png](../screenshots/step-12/desktop-easy-can-boss.png)   |
| easy-lab-boss  | [phone-easy-lab-boss.png](../screenshots/step-12/phone-easy-lab-boss.png)   | [desktop-easy-lab-boss.png](../screenshots/step-12/desktop-easy-lab-boss.png)   |
| hint-can-05    | [phone-hint-can-05.png](../screenshots/step-12/phone-hint-can-05.png)       | [desktop-hint-can-05.png](../screenshots/step-12/desktop-hint-can-05.png)       |
| hint-can-08    | [phone-hint-can-08.png](../screenshots/step-12/phone-hint-can-08.png)       | [desktop-hint-can-08.png](../screenshots/step-12/desktop-hint-can-08.png)       |
| hint-can-11    | [phone-hint-can-11.png](../screenshots/step-12/phone-hint-can-11.png)       | [desktop-hint-can-11.png](../screenshots/step-12/desktop-hint-can-11.png)       |
| hint-lab-06    | [phone-hint-lab-06.png](../screenshots/step-12/phone-hint-lab-06.png)       | [desktop-hint-lab-06.png](../screenshots/step-12/desktop-hint-lab-06.png)       |
| hint-lab-09    | [phone-hint-lab-09.png](../screenshots/step-12/phone-hint-lab-09.png)       | [desktop-hint-lab-09.png](../screenshots/step-12/desktop-hint-lab-09.png)       |
| hint-lab-12    | [phone-hint-lab-12.png](../screenshots/step-12/phone-hint-lab-12.png)       | [desktop-hint-lab-12.png](../screenshots/step-12/desktop-hint-lab-12.png)       |
| named-greeting | [phone-named-greeting.png](../screenshots/step-12/phone-named-greeting.png) | [desktop-named-greeting.png](../screenshots/step-12/desktop-named-greeting.png) |
| pseudo-card    | [phone-pseudo-card.png](../screenshots/step-12/phone-pseudo-card.png)       | [desktop-pseudo-card.png](../screenshots/step-12/desktop-pseudo-card.png)       |
| pseudo-player  | [phone-pseudo-player.png](../screenshots/step-12/phone-pseudo-player.png)   | [desktop-pseudo-player.png](../screenshots/step-12/desktop-pseudo-player.png)   |
| rename         | [phone-rename.png](../screenshots/step-12/phone-rename.png)                 | [desktop-rename.png](../screenshots/step-12/desktop-rename.png)                 |
| settings       | [phone-settings.png](../screenshots/step-12/phone-settings.png)             | [desktop-settings.png](../screenshots/step-12/desktop-settings.png)             |
| speaker-bubble | [phone-speaker-bubble.png](../screenshots/step-12/phone-speaker-bubble.png) | [desktop-speaker-bubble.png](../screenshots/step-12/desktop-speaker-bubble.png) |
| speaker-card   | [phone-speaker-card.png](../screenshots/step-12/phone-speaker-card.png)     | [desktop-speaker-card.png](../screenshots/step-12/desktop-speaker-card.png)     |

## 11. Deviations from this prompt, and why

Verification used local Chromium at both requested viewport sizes and an instrumented speech synthesizer. Physical Android hardware and individual installed voices were not exercised. The Evidence workflow was configured and reproduced locally. No remote artifact was uploaded because the branch remains local.

## 12. Open questions

None for implementation. isiXhosa and Afrikaans remain ready for review and translation by fluent speakers.

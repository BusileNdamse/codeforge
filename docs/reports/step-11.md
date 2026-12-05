## 1. Summary

Step 11 adds in-place Fix it repairs, per-profile concept mastery, optional maintenance missions and smaller practice worlds. Children collect concept cards and can reflect at the end of a chapter. Grown-ups can inspect or export the evidence on the device. Work is on the local `step/11-learning` branch.

## 2. Fix it changes

Tapping the plan or pressing Enter on a block opens the level’s palette. A replacement retains the selected block ID, position and undo history. Repeat blocks also offer adjacent counts. Escape or Cancel returns focus to the plan. Glitch ends with Bolt’s instruction, “Glitch swapped one of my blocks. Tap the wrong one to change it!” The drawn hand points to Bolt’s plan.

After an incomplete or failed run with a longer plan, Bolt says “Glitch hid a wrong block in my plan. Try changing one, not adding more!” A two-second outline identifies blocks whose IDs were absent in the starter. All six starters solve with one replacement or count change. Lab-09 replaces an unneeded turn with a move, lab-12 corrects the direction while carrying a crate, and can-08 changes a pickup inside the loop to a move. Their goals and reference solutions are preserved.

## 3. Mastery model

Each concept starts at 0.20. The default learning transition is 0.15, slip probability 0.10 and guess probability 0.20. Each parameter can be overridden per concept. Correct observations use the likelihoods 0.9 and 0.2 for known and unknown. Incorrect observations use 0.1 and 0.8. Normalize these weighted probabilities to obtain the posterior, then add 0.15 times its remaining distance to 1. Cap an incorrect result at its prior.

A solve with zero or one unsuccessful run and zero or one hint yields one correct observation for each tag. Other solves and leaving after two or more unsuccessful runs yield one incorrect observation per tag. Leaving earlier yields none. The mastery threshold is 0.85. Moving averages sequence and turning. Collecting averages collecting and carrying. Fixing bugs averages finding and fixing. Repeating averages all three loop concepts. Sensing displays “Coming later.”

| One child’s visit | Evidence                                                                               | Result                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| lab-04            | Solves after one incomplete run and the first nudge                                    | Sequence and turning each rise from 0.2000 to 0.6000.                                                                                                                   |
| lab-05            | Solves independently                                                                   | Turning rises from 0.6000 to 0.8903. Its first review becomes due in two days.                                                                                          |
| lab-06            | Watches Glitch’s unchanged starter twice, then swaps the turn and solves without hints | Turning rises from 0.8903 to 0.9774. Finding and fixing a bug each rise from 0.2000 to 0.6000. The two demonstrations supply no unsuccessful runs (Step 12 correction). |

## 4. Maintenance missions

On first mastery, schedule the concept two local calendar days ahead. After a success, use 7, 21 and then 60 days, staying at 60 for later successes. Finishing a failed review visit returns the interval to 2 days. The map offers its oldest due concept and chooses a different puzzle from its last one. The two-start daily allowance is shared across islands. A successful puzzle earns five credits once per puzzle and completion day. Ignoring the invitation leaves the schedule alone.

| ID               | Concept      | Region        | World | Reference blocks | Block limit |
| ---------------- | ------------ | ------------- | ----- | ---------------: | ----------: |
| review-seq-1     | seq          | Awakening Lab | 3 × 2 |                3 |           5 |
| review-seq-2     | seq          | Awakening Lab | 2 × 3 |                3 |           5 |
| review-turn-1    | turn         | Awakening Lab | 2 × 2 |                2 |           4 |
| review-turn-2    | turn         | Awakening Lab | 3 × 2 |                3 |           5 |
| review-collect-1 | collect      | Awakening Lab | 4 × 1 |                3 |           5 |
| review-collect-2 | collect      | Awakening Lab | 3 × 1 |                7 |           9 |
| review-carry-1   | carry        | Awakening Lab | 4 × 1 |                5 |           7 |
| review-carry-2   | carry        | Awakening Lab | 2 × 3 |                4 |           6 |
| review-avoid-1   | avoid        | Awakening Lab | 3 × 2 |                7 |           9 |
| review-avoid-2   | avoid        | Awakening Lab | 3 × 2 |                7 |           9 |
| review-find-1    | debug.find   | Awakening Lab | 2 × 2 |                3 |           5 |
| review-find-2    | debug.find   | Awakening Lab | 4 × 2 |                4 |           6 |
| review-fix-1     | debug.fix    | Awakening Lab | 2 × 2 |                2 |           4 |
| review-fix-2     | debug.fix    | Awakening Lab | 2 × 2 |                2 |           4 |
| review-repeat-1  | loop.repeat  | Loop Canyon   | 6 × 1 |                2 |           2 |
| review-repeat-2  | loop.repeat  | Loop Canyon   | 1 × 5 |                2 |           2 |
| review-pattern-1 | loop.pattern | Loop Canyon   | 5 × 1 |                3 |           3 |
| review-pattern-2 | loop.pattern | Loop Canyon   | 5 × 1 |                5 |           5 |
| review-nested-1  | loop.nested  | Loop Canyon   | 3 × 3 |                5 |           5 |
| review-nested-2  | loop.nested  | Loop Canyon   | 4 × 4 |                5 |           5 |

## 5. Easier versions

Two unsuccessful runs reveal the offer. The child may decline, leave the smaller version, or solve it and return. The original plan and undo history stay in memory. Smaller missions add evidence and can earn a first concept card. Campaign stars, unlocks and currency come only from campaign play and the separate maintenance credit award.

| Level    | Smaller world | Original world | Smaller blocks | Original blocks |
| -------- | ------------- | -------------- | -------------: | --------------: |
| lab-04   | 2 × 2         | 5 × 5          |              3 |               5 |
| lab-07   | 2 × 2         | 5 × 4          |              3 |               5 |
| lab-08   | 2 × 2         | 6 × 4          |              5 |               8 |
| lab-10   | 2 × 2         | 5 × 4          |              4 |               7 |
| lab-11   | 3 × 1         | 6 × 4          |              4 |               5 |
| lab-12   | 1 × 3         | 5 × 5          |              4 |               6 |
| lab-boss | 3 × 2         | 7 × 5          |              7 |              16 |
| can-04   | 3 × 1         | 5 × 6          |              3 |               5 |
| can-06   | 1 × 4         | 5 × 5          |              3 |               6 |
| can-09   | 3 × 3         | 6 × 4          |              5 |               7 |
| can-10   | 5 × 1         | 7 × 3          |              5 |               5 |
| can-12   | 1 × 7         | 6 × 6          |              4 |               6 |
| can-boss | 3 × 4         | 7 × 7          |              5 |              11 |

## 6. Learned cards and reflections

A profile sees the card on its first solve teaching that concept and can reopen it in **Things Bolt learned**. Indented actions in the examples sit inside the preceding repeat.

| Concept      | Title               | Card sentence                                                 | Block example              | Programmer’s word |
| ------------ | ------------------- | ------------------------------------------------------------- | -------------------------- | ----------------- |
| seq          | Program             | A list of instructions is called a program.                   | Move, Wave                 | program           |
| turn         | Turning             | A turn changes which way Bolt faces before the next move.     | Turn right, Move           | orientation       |
| collect      | Collecting          | Move onto a battery before picking it up.                     | Move, Pick up              | sequence          |
| carry        | Carrying            | Bolt can hold a crate while travelling to its delivery pad.   | Pick up, Move, Drop        | state             |
| avoid        | Avoiding holes      | Trace a safe path before sending Bolt across the room.        | Turn left, Move            | path planning     |
| debug.find   | Finding a bug       | Step through a plan to find where Bolt first goes off course. | Move, Turn left            | tracing           |
| debug.fix    | Fixing a bug        | Swap the wrong block and run the plan to check your fix.      | Turn right, Move           | debugging         |
| loop.repeat  | Loops               | Doing something again without writing it again.               | Repeat 3 [Move]            | loop              |
| loop.pattern | Repeating a pattern | Put the whole repeating group inside one loop.                | Repeat 3 [Move, Pick up]   | loop body         |
| loop.nested  | Loops inside loops  | The inner loop finishes each time the outer loop runs.        | Repeat 2 [Repeat 3 [Move]] | nested loop       |

Stops 4, 8, 12 and the boss in both regions offer **How did that feel?** on their first clear. The four drawn faces are great, good, okay and tricky. The first tap saves immediately. **What was tricky?** offers turning, counting steps, finding the bug, carrying crates or nothing in the lab. In the canyon it offers choosing the count, what goes inside the loop, loops inside loops, finding the bug or nothing. Either question can be skipped. Reflection answers are independent of mastery.

## 7. Grown-up area and export

**What they've learned** lists all ten concepts with a word, a bar and the observation count. With zero observations or a probability below 0.35 the word is “not yet.” Subsequent thresholds are 0.35 for “learning,” 0.65 for “nearly” and 0.85 for “mastered.” The section also lists reviews due, review history, smaller versions used and chapter answers.

IndexedDB v6 creates three per-profile stores. A v5 upgrade restores earned cards from successful campaign progress. Historical attempts do not contain reliable visit boundaries, so migrated mastery starts with zero observations. The downloads include all profiles, with one mastery CSV row per profile and concept. The following JSON excerpt illustrates the three fields, with one concept shown.

```json
{
  "mastery": [
    {
      "profileId": "example",
      "data": {
        "values": { "turn": { "probability": 0.6, "observations": 1 } },
        "learned": ["turn"],
        "easier": [{ "levelId": "lab-04-small", "at": 1796126400000 }],
        "pending": {}
      }
    }
  ],
  "reviews": [
    { "profileId": "example", "data": { "schedule": {}, "history": [] } }
  ],
  "reflections": [
    {
      "profileId": "example",
      "data": [
        {
          "levelId": "lab-04",
          "at": 1796126400000,
          "face": "good",
          "tricky": "turning"
        }
      ]
    }
  ]
}
```

## 8. Tests changed

| Existing expectation                                                                                                                          | Reason for the change                                                                                                                                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content skill values now equal the means of concept estimates.                                                                                | Bay skills previously divided earned stars by available stars. Sensing remains unavailable.                                                                                 |
| The current database version is 6, and the store list includes mastery, reviews and reflections. The version-change browser test opens v7.    | v6 is now the version in use by the game.                                                                                                                                   |
| The populated upgrade matrix now includes v5 and checks preserved sessions, historical learned cards and zero inferred observations.          | Protects real playtest data across the learning migration.                                                                                                                  |
| All six debugging starters must have the reference size and exactly one wrong token. Can-08 specifically requires the erroneous inner pickup. | The three revised starters teach an in-place correction. The original failure, limits, reference simulation and coverage of the other repeat-count mistakes remain checked. |

New tests cover exact posteriors, per-concept overrides, 10,001 priors, visit classification, local dates, rotation, intervals, daily limits, profile data and all 33 practice missions. Playwright exercises touch and keyboard repairs, both practice offers, earned-once cards, chapter responses and skips on both islands, the calendar and wallet flows, exports and accessibility.

## 9. Commands run and results

| Command                                                     | Final result                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                         | Passed.                                                                                                        |
| `pnpm lint`                                                 | All eight packages and repository tooling passed.                                                              |
| `pnpm typecheck`                                            | All eight packages and the tools project passed.                                                               |
| `pnpm test`                                                 | 406 tests passed. blocks 17, content 73, engine 53, game 73, lang 148, learning 15, runner 25, ui 2.           |
| `pnpm test:python`                                          | CPython parsed, compiled and matched all 47 traces. Both take-home boss programs and their error cases passed. |
| `pnpm build`                                                | All eight packages built successfully.                                                                         |
| `pnpm check`                                                | Lint, type checking, unit tests and build passed together.                                                     |
| `pnpm test:browser`                                         | 98 passed, zero failures or skips, in 4.3 minutes on four local workers. No CI shards were run.                |
| `pnpm screenshots:step11`                                   | 16 passed across the phone and desktop projects in 1.9 minutes.                                                |
| `pnpm install --offline --ignore-scripts --frozen-lockfile` | Verified the existing learning workspace link against the lockfile.                                            |

During verification the first full browser run found a missing heading while the bay waited for a lazy card. The card now has its own loading boundary and the bay remains on screen. The first evidence run found two block trees when opening a canyon variant. The suspended player now retains its editor state while its DOM is absent. The final runs above include both fixes.

| Browser spec              | Test                                                                                                 | Duration |
| ------------------------- | ---------------------------------------------------------------------------------------------------- | -------: |
| `action-errors.spec.ts`   | create failure is announced and logged                                                               |     1.2s |
| `action-errors.spec.ts`   | delete failure is announced and logged                                                               |     3.0s |
| `action-errors.spec.ts`   | save failure is announced and logged                                                                 |     8.1s |
| `action-errors.spec.ts`   | switch failure is announced and logged                                                               |     2.1s |
| `adventure.spec.ts`       | lab-03 unlocks its illustrated card once and keeps it in the bay                                     |    13.7s |
| `adventure.spec.ts`       | lab-04 unlocks its illustrated card once and keeps it in the bay                                     |     8.9s |
| `adventure.spec.ts`       | lab-06 unlocks its illustrated card once and keeps it in the bay                                     |    14.7s |
| `adventure.spec.ts`       | lab-07 unlocks its illustrated card once and keeps it in the bay                                     |     8.2s |
| `adventure.spec.ts`       | lab-11 unlocks its illustrated card once and keeps it in the bay                                     |     9.2s |
| `adventure.spec.ts`       | lab-boss unlocks its illustrated card once and keeps it in the bay                                   |    19.6s |
| `adventure.spec.ts`       | the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room  |     6.1s |
| `adventure.spec.ts`       | the soundtrack waits for a gesture, changes theme, ducks and remembers its volume                    |     4.3s |
| `audibility.spec.ts`      | every effect, machine and voice has audible phone-band output at default volume                      |    463ms |
| `audibility.spec.ts`      | the browser plays a queued gesture sound after resume and expires older sounds                       |    188ms |
| `blocks.spec.ts`          | Blocks solves a public mission offline after reload                                                  |     4.8s |
| `blocks.spec.ts`          | Python matches the built program and Text imports supported changes                                  |     4.0s |
| `blocks.spec.ts`          | axe finds no violations in Blocks idle or after failure                                              |     5.7s |
| `blocks.spec.ts`          | empty repeat gives a repair message and disables Run                                                 |     3.2s |
| `blocks.spec.ts`          | keyboard edits move, delete, undo, redo and run blocks                                               |     4.8s |
| `blocks.spec.ts`          | keyboard handle lifts, chooses a gap and drops a block                                               |     3.8s |
| `blocks.spec.ts`          | mouse handle moves a command into another repeat                                                     |     3.8s |
| `blocks.spec.ts`          | palette taps build a corridor solution                                                               |     4.2s |
| `blocks.spec.ts`          | repeat holds three moves and its count can change before running                                     |     3.8s |
| `blocks.spec.ts`          | running block has an execution marker and a failure keeps its bubble                                 |     4.7s |
| `blocks.spec.ts`          | touch handles › phone touch reorders a block and drags it to trash                                   |     4.2s |
| `browser-support.spec.ts` | denied offline and persistent storage APIs do not interrupt a successful save                        |     4.8s |
| `browser-support.spec.ts` | dev creates a player and saves lab-01 on plain HTTP without randomUUID                               |     6.0s |
| `browser-support.spec.ts` | memory saves, older media listeners and confirmation work without newer browser APIs                 |     5.3s |
| `browser-support.spec.ts` | production creates a player and saves lab-01 on plain HTTP without randomUUID                        |     5.7s |
| `canyon.spec.ts`          | build the first four canyon plans, watch the count and collect the loop lesson                       |    32.3s |
| `canyon.spec.ts`          | every canyon station has touch-sized tiles and each Glitch shows the actual starter blocks           |     6.3s |
| `canyon.spec.ts`          | nested counts, railway ending, earned saving and downloadable winning canyon Python                  |    25.4s |
| `canyon.spec.ts`          | the generator unlocks the sky route and the airship flies once                                       |    16.6s |
| `companion.spec.ts`       | a cold offline browser restart restores the profile and unlocks                                      |     6.7s |
| `companion.spec.ts`       | a database version change closes the connection and offers reload                                    |     2.3s |
| `companion.spec.ts`       | a reload keeps stars and a replay never pays twice                                                   |     8.6s |
| `companion.spec.ts`       | blocked IndexedDB offers a dismissible notice and a playable session                                 |     5.1s |
| `companion.spec.ts`       | boss installs the gyro ring and opens the Region 2 notice                                            |    11.2s |
| `companion.spec.ts`       | delete requires a full hold and separate confirmation; keyboard can cancel                           |     4.2s |
| `companion.spec.ts`       | profile picker, bay, shop and reward results pass axe                                                |     6.6s |
| `companion.spec.ts`       | shop previews, confirms a purchase, equips and removes the look                                      |     5.5s |
| `companion.spec.ts`       | two players keep separate wallets, stars and looks                                                   |     5.2s |
| `dev-worker.spec.ts`      | the Vite dev server never registers a worker                                                         |    192ms |
| `fix-it.spec.ts`          | swap a Fix it block and explain an extended plan in can-08                                           |     9.5s |
| `fix-it.spec.ts`          | swap a Fix it block and explain an extended plan in lab-06                                           |     8.0s |
| `foundation.spec.ts`      | Play and Back navigate between accessible screens                                                    |     2.9s |
| `foundation.spec.ts`      | the shell reloads and accepts keyboard input offline                                                 |     2.0s |
| `hook.spec.ts`            | Skip works in every scene and settings replay and volumes survive reload                             |     3.3s |
| `hook.spec.ts`            | an inventor wakes Bolt, counts steps, writes a plan and previews a turn                              |    12.3s |
| `hook.spec.ts`            | each mission exposes its authored controls and instant hints change stars                            |    26.8s |
| `learning.spec.ts`        | both islands show due work, and two visits use the shared daily allowance                            |     8.2s |
| `learning.spec.ts`        | chapter feelings, skip and first learned cards in Awakening Lab                                      |    16.3s |
| `learning.spec.ts`        | chapter feelings, skip and first learned cards in Loop Canyon                                        |    20.5s |
| `learning.spec.ts`        | smaller practice preserves the plan and pays no campaign reward in can-06                            |    11.0s |
| `learning.spec.ts`        | smaller practice preserves the plan and pays no campaign reward in lab-04                            |     6.9s |
| `learning.spec.ts`        | turn mastery schedules and rotates maintenance, pays once and resets after an unsuccessful visit     |    11.3s |
| `luminance.spec.ts`       | all thirteen real rooms visibly recover colour and luminance                                         |     1.1m |
| `mix.spec.ts`             | a busy four-second mix stays below the master ceiling                                                |    219ms |
| `payoff.spec.ts`          | Glitch edits lab-06 and goes into a jar                                                              |    10.5s |
| `payoff.spec.ts`          | Glitch edits lab-09 and goes into a jar                                                              |     9.1s |
| `payoff.spec.ts`          | Glitch edits lab-12 and goes into a jar                                                              |     9.2s |
| `payoff.spec.ts`          | Predict grades the final tile on incomplete plans and pays once across replays                       |     9.8s |
| `payoff.spec.ts`          | phone Continue and Menu lead to the next machine and earned-only field notes                         |     4.8s |
| `payoff.spec.ts`          | the boss teaches from actual labels and exports the child’s winning plan and certificate             |    22.7s |
| `phone-code.spec.ts`      | every editable reference shows unwrapped Python beneath each block and both bosses fit five rows     |    31.5s |
| `phone.spec.ts`           | edge drag scrolls a long program and reaches the pinned trash                                        |     3.1s |
| `phone.spec.ts`           | nested repeat buttons fit the phone and have spaced touch targets                                    |     3.7s |
| `phone.spec.ts`           | phone keeps the canvas and all twelve executing blocks in view                                       |     6.3s |
| `playtest.spec.ts`        | HTTPS local playtest, gate, sound, copy, feedback, exports and private static requests               |    14.3s |
| `playtest.spec.ts`        | opening skip and first lab boss offer form B and feedback                                            |    17.6s |
| `playtest.spec.ts`        | shared-device tables and exports keep each nickname’s measurements together                          |     2.7s |
| `region.spec.ts`          | extra blocks earn two stars and an efficient replay improves the best score                          |    19.9s |
| `region.spec.ts`          | hints highlight an incomplete run, copy ghost blocks and cost the independent star                   |    13.0s |
| `region.spec.ts`          | map, briefing, player, hints and results pass axe                                                    |     5.2s |
| `region.spec.ts`          | one corrected turn fixes the lab-06 starter                                                          |    30.6s |
| `region.spec.ts`          | the level palette and hard limit constrain every insertion                                           |     7.5s |
| `region.spec.ts`          | the second hint can show a stopping block before the first run                                       |     7.8s |
| `region.spec.ts`          | three missions earn stars and unlock the next tile; locked stops cannot open                         |    12.6s |
| `repairs.spec.ts`         | a blocked audio device shows a recovery chip after the first gesture                                 |     2.8s |
| `repairs.spec.ts`         | a populated version-two profile receives the new story once and keeps its progress and chosen volume |     2.3s |
| `repairs.spec.ts`         | lab-02 animates its repair, saves the lit room and supports replay                                   |    10.4s |
| `repairs.spec.ts`         | lab-07 animates its repair, saves the lit room and supports replay                                   |     7.9s |
| `repairs.spec.ts`         | lab-10 animates its repair, saves the lit room and supports replay                                   |     6.5s |
| `repairs.spec.ts`         | lab-boss animates its repair, saves the lit room and supports replay                                 |    16.3s |
| `session-update.spec.ts`  | HTTPS waiting worker prompts at the map then reloads with the saved player                           |     4.8s |
| `session-update.spec.ts`  | active sessions pause when hidden and after two idle minutes                                         |     2.4s |
| `touch-audio.spec.ts`     | a finger tap renders block audio with native strict autoplay                                         |     1.8s |
| `touch-audio.spec.ts`     | a finger tap renders block audio with pending pre-activation resume                                  |     2.1s |
| `workshop.spec.ts`        | axe finds no violations idle or after a failure                                                      |     5.6s |
| `workshop.spec.ts`        | corridor reaches success with feedback at the goal tile                                              |     5.0s |
| `workshop.spec.ts`        | falling into a hole marks the failing span                                                           |     4.6s |
| `workshop.spec.ts`        | keyboard alone opens the Workshop, runs, pauses, steps and resets                                    |     3.7s |
| `workshop.spec.ts`        | offline shell loads the player and advances to a second mission                                      |     8.3s |
| `workshop.spec.ts`        | reduced motion finishes and stops scheduling animation frames                                        |     5.1s |
| `workshop.spec.ts`        | seeking to zero restores the start pose                                                              |     5.1s |
| `workshop.spec.ts`        | syntax feedback appears under its line without starting playback                                     |     3.2s |
| `workshop.spec.ts`        | three line steps highlight the loop body, header and body again                                      |     3.9s |
| `world-size.spec.ts`      | all 13 lab worlds have touch-sized tiles at 390 by 844                                               |    53.8s |

## 10. Bundle

The entry script is **75.64 kB gzip** against the 85 kB budget. The full production directory is **256.45 kB gzip** against 460 kB. Each file was compressed independently at gzip level 6 using decimal kB. This includes lazy JavaScript, CSS, the service worker, icons, manifest, HTML and Pages headers. The practice catalogue and the learning, reflection and grown-up views load on demand.

| Production file                     | Gzip kB |
| ----------------------------------- | ------: |
| `_headers`                          |    0.32 |
| `app.webmanifest`                   |    0.20 |
| `assets/Brain-Bv9Wr11k.js`          |    1.18 |
| `assets/Building-DlZaMmZp.js`       |    3.21 |
| `assets/Cards-DGEhodxA.js`          |    0.38 |
| `assets/Certificate-USltnwNY.js`    |    1.18 |
| `assets/Cinema-CNLh_teJ.js`         |    2.34 |
| `assets/Device-DY3B_rsf.js`         |    1.71 |
| `assets/Discovery-kTyuI1wM.js`      |    1.90 |
| `assets/Ending-CCK96d8x.js`         |    1.20 |
| `assets/Feedback-CX0TEB0Z.js`       |    0.92 |
| `assets/Grown-D0l3-4iC.js`          |    2.89 |
| `assets/LocalGame-BjKcQ4lD.css`     |   11.46 |
| `assets/LocalGame-CKyJs1z9.js`      |   86.04 |
| `assets/Opening-BJk-hrdi.js`        |    1.17 |
| `assets/Practice-s6dzm4S9.js`       |    0.88 |
| `assets/PythonPlan-DdTeMjNP.js`     |    0.81 |
| `assets/Quiz-LQBPTddT.js`           |    2.08 |
| `assets/Railway-A6nu05LX.js`        |    1.59 |
| `assets/Reflection-Cpy0bOiJ.js`     |    0.73 |
| `assets/Scenery-B7CyQlxJ.js`        |    1.77 |
| `assets/Skills-DlkLsFwQ.js`         |    1.59 |
| `assets/Sky-Cq3OEb4B.js`            |    1.42 |
| `assets/SnackLesson-oLISt6NE.js`    |    2.86 |
| `assets/adventure-DJY42Y2N.js`      |    1.10 |
| `assets/canyon-Beh3D0gY.css`        |    1.68 |
| `assets/conceptCards-453EDwnb.js`   |    0.67 |
| `assets/discoveries.en-yJbIkOGz.js` |    0.54 |
| `assets/download-BS-GDMvw.js`       |    0.17 |
| `assets/game-BwGdCMoI.css`          |    1.17 |
| `assets/game-CBhurMqV.js`           |   75.64 |
| `assets/loop-canyon-BS9TQIyK.js`    |    3.19 |
| `assets/machines-DZ5pepqv.js`       |    0.91 |
| `assets/music-Dty9yymx.js`          |    0.78 |
| `assets/playtest-ZCyA1y1x.css`      |    0.86 |
| `assets/practice-CUiI9GN2.js`       |    2.13 |
| `assets/takeHome-D1puypT5.js`       |    2.10 |
| `bolt-192.png`                      |    8.47 |
| `bolt-512.png`                      |   25.87 |
| `index.html`                        |    0.32 |
| `sw.js`                             |    1.00 |

## 11. Screenshots and evidence

24 curated PNGs retain their exact viewport dimensions and use 864599 bytes altogether. The largest is 57483 bytes.

| Phone · 390 × 844                                                                   | Desktop · 1280 × 800                                                                    |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [phone-swap-lab.png](../screenshots/step-11/phone-swap-lab.png)                     | [desktop-swap-lab.png](../screenshots/step-11/desktop-swap-lab.png)                     |
| [phone-hint-lab.png](../screenshots/step-11/phone-hint-lab.png)                     | [desktop-hint-lab.png](../screenshots/step-11/desktop-hint-lab.png)                     |
| [phone-lab-maintenance.png](../screenshots/step-11/phone-lab-maintenance.png)       | [desktop-lab-maintenance.png](../screenshots/step-11/desktop-lab-maintenance.png)       |
| [phone-canyon-maintenance.png](../screenshots/step-11/phone-canyon-maintenance.png) | [desktop-canyon-maintenance.png](../screenshots/step-11/desktop-canyon-maintenance.png) |
| [phone-sky-wrench.png](../screenshots/step-11/phone-sky-wrench.png)                 | [desktop-sky-wrench.png](../screenshots/step-11/desktop-sky-wrench.png)                 |
| [phone-smaller-lab.png](../screenshots/step-11/phone-smaller-lab.png)               | [desktop-smaller-lab.png](../screenshots/step-11/desktop-smaller-lab.png)               |
| [phone-learned-canyon.png](../screenshots/step-11/phone-learned-canyon.png)         | [desktop-learned-canyon.png](../screenshots/step-11/desktop-learned-canyon.png)         |
| [phone-reflection-lab.png](../screenshots/step-11/phone-reflection-lab.png)         | [desktop-reflection-lab.png](../screenshots/step-11/desktop-reflection-lab.png)         |
| [phone-tricky-lab.png](../screenshots/step-11/phone-tricky-lab.png)                 | [desktop-tricky-lab.png](../screenshots/step-11/desktop-tricky-lab.png)                 |
| [phone-reflection-canyon.png](../screenshots/step-11/phone-reflection-canyon.png)   | [desktop-reflection-canyon.png](../screenshots/step-11/desktop-reflection-canyon.png)   |
| [phone-tricky-canyon.png](../screenshots/step-11/phone-tricky-canyon.png)           | [desktop-tricky-canyon.png](../screenshots/step-11/desktop-tricky-canyon.png)           |
| [phone-grown-learning.png](../screenshots/step-11/phone-grown-learning.png)         | [desktop-grown-learning.png](../screenshots/step-11/desktop-grown-learning.png)         |

The **learning-evidence** workflow artifact contains 32 original screenshots plus `fix-it-lab-06.webm` and `lab-maintenance.webm`. Local capture and codec inspection verified both VP9 recordings. Find them under `evidence/step-11/` locally or under **Actions → Evidence → Artifacts** after the branch runs on GitHub.

## 12. Deviations from this prompt, and why

The two full crate deliveries use the approved block-budget exceptions. Lab-11 uses four blocks and can-10 uses five. Both use smaller worlds. The incorrect-observation cap and the one-unsuccessful-run departure rule follow the two requested clarifications. Lab-09, lab-12 and can-08 use the revised starters you approved.

The content package references the existing learning workspace package for the shared skill function. No third-party package or asset was added. The evidence workflow is configured locally. A hosted artifact run requires the branch to reach GitHub.

## 13. Open questions

None.

# Step 12.2 · First child playtest

## 1. Summary

A ten-year-old enjoyed the game and reported that the last mission did not tell her she had finished. Her attempt history is unavailable. We found several ways a completed run could appear unfinished. Step could reach the end without a saved result. Discovery cards and boss endings could open before the child saw a win. On short screens the reward's main action could sit below optional content. The changes address each path and explain unfinished runs immediately. The two regions still have 13 missions each.

## 2. Goal checklist

Both the tap player and the program editor use the engine’s `checkGoals` results for the current frame. Every goal has a label and an icon. A checked goal plays a short sound through the existing audio controls. A failed run outlines pending goals and places a plain status sentence beside Bolt’s reaction. The first missing goal supplies the sentence. The list highlights all remaining goals. Stepping, replaying and editing recalculate the checks from the displayed world.

| One goal ticked during a stepped run                                                      | Reward at Extra large                                                           | Wave in the wrong place                                                                    |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![Generator checklist with the battery goal ticked](../screenshots/step-12-2/mid-run.png) | ![Generator completion with Next in view](../screenshots/step-12-2/success.png) | ![Bolt’s joke and the missing wave instruction](../screenshots/step-12-2/not-finished.png) |

All three captures use a 390 × 844 viewport.

## 3. Finished-but-not-counted audit

| Mission  | What can look finished                                                                                            | Checklist that explains the result                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| lab-01   | Tap on the robot or the floor without giving the wave command. A wave anywhere in the charging bay wins.          | Wave hello                                                                 |
| lab-02   | One tap moves one tile. The lightning pad is two tiles away.                                                      | Reach the glow                                                             |
| lab-03   | Wave before moving, or reach the camera and stop without waving.                                                  | Wave on the sign                                                           |
| lab-04   | Face the right way at the bend but stop before the hallway switch.                                                | Reach the glow                                                             |
| lab-05   | Turn toward the lift without taking the final step.                                                               | Reach the glow                                                             |
| lab-06   | Watch the unchanged wrong turn, or change the turn but finish short of the fan.                                   | Reach the glow                                                             |
| lab-07   | Arrive on the battery or reach for it one tile too early.                                                         | Get every battery                                                          |
| lab-08   | Pick up the first battery and step onto the second without picking it up.                                         | Get every battery                                                          |
| lab-09   | Run the starter and reach down before standing on the battery.                                                    | Get every battery                                                          |
| lab-10   | Walk straight into the hole, or get around the hole and stop before the switch.                                   | Reach the glow                                                             |
| lab-11   | Reach the crate, carry it onto the pad, or drop it back on ordinary floor.                                        | Deliver each crate                                                         |
| lab-12   | Remove a move without completing delivery, or leave the crate in hand on the pad.                                 | Deliver each crate                                                         |
| lab-boss | Reach the ring and wave while a battery or crate is outstanding. Reach the ring after delivery but omit the wave. | Get every battery · Deliver each crate · Reach the glow · Wave on the sign |
| can-01   | Stop one tile short after counting the starting tile as a move.                                                   | Reach the glow                                                             |
| can-02   | Finish the repeat on the signal tile without the final wave.                                                      | Wave on the sign                                                           |
| can-03   | Move over the whole row while leaving one or more batteries on the floor.                                         | Get every battery                                                          |
| can-04   | Finish one stair or turn on the last landing without reaching the marked tile.                                    | Reach the glow                                                             |
| can-05   | Repeat once too often and fall in the gap, or wave away from the crossing.                                        | Wave on the sign                                                           |
| can-06   | Visit all four corners but miss a pickup, or start repeating before the initial approach.                         | Get every battery                                                          |
| can-07   | Complete the straight repeat but leave out the turn or the final step.                                            | Reach the glow                                                             |
| can-08   | Reach for the battery inside the repeat before arriving at the end of the tunnel.                                 | Get every battery                                                          |
| can-09   | Finish the first row and leave batteries in the second.                                                           | Get every battery                                                          |
| can-10   | Deliver one crate, carry the last crate onto its pad, or leave a crate off its pad.                               | Deliver each crate                                                         |
| can-11   | Turn after the wrong inner count and wave away from the lookout.                                                  | Wave on the sign                                                           |
| can-12   | Complete a side of the canyon while batteries remain around the edge.                                             | Get every battery                                                          |
| can-boss | Circle the track but miss a corner pickup, skip the crate drop, or wave away from the clock.                      | Get every battery · Deliver each crate · Reach the glow · Wave on the sign |

The per-level tests execute the reference plan and every nonempty shorter prefix of its action trace. Tests also run premature waves, unchanged bug starters, empty pickups, holding crates on pads and dropping them on ordinary floor wherever applicable. Both bosses are tested with a route that reaches the finish and waves while leaving the items behind.

- **Commands after the win.** The engine stops at the first action that meets all goals. For every mission, a working plan followed by more than the original block limit still wins on the original action. The complete submitted program determines its size score. The engine also has a separate action budget for a running program. If it runs out before completing the goals, the runner stops and the checklist still shows the missing job. In the two instant levels, the game accepts taps and stops once the goal is met.
- **Long plans.** At the original editor limit, **Keep building a longer plan** opens more space. The allowed command set and repeat validation remain active. A working long plan earns its completion star. The reward shows the block target for earning the efficiency star. The browser test builds a 12-block solution in lab-03, wins and sees the four-block target.
- **Step, GO and hints.** Step now creates a real submission when the child executes a plan. A successful submission is claimed when playback finishes. A hint that previews a stopping position does not submit a plan. A stepped generator victory is checked end to end.
- **First clears, discoveries and replays.** The completion message and focused Next button survive the transition into a discovery or ending. Children can watch or continue. Practice and maintenance rewards also focus Next above their optional details. The reward keeps the title and Next outside the scrolling detail section.
- **Interrupted saving.** A successful run with a failed storage write keeps an explicit completion message and offers Next to retry. It only grants the saved reward after the write succeeds.

## 4. Viewport verification

Each walkthrough creates a player, enters a region, builds and executes the 13 reference solutions and checks the real completion UI. The canyon walkthrough seeds the prior region unlock. Both regions also run a deliberately misplaced wave at each size and check that the missing-goal sentence is fully in view. The test checks the first celebration, the reward dialog, the reward heading and the focused Next button at full viewport intersection, before clicking Next. It uses the Playwright clock to advance playback and reduced motion for reproducibility.

| Viewport   | Normal | Extra large |
| ---------- | -----: | ----------: |
| 360 × 640  |     26 |          26 |
| 640 × 360  |     26 |          26 |
| 390 × 844  |     26 |          26 |
| 844 × 390  |     26 |          26 |
| 1280 × 800 |     26 |          26 |
| 800 × 1280 |     26 |          26 |

The matrix contains **312 level solves** and 24 deliberately misplaced waves. The short landscape checks exposed a collapsed editor and a missing-goal sentence at the viewport edge. At 390 × 844, the checklist could crowd the fifth row of a boss program. The fixes give the editor room, place the read-aloud button beside the checklist and scroll the failure sentence into view when needed. Desktop uses 1280 × 800 and its transpose. The original wide-font tests independently cover Easy-read with Extra large and the full program controls on both bosses.

## 5. Help thresholds

| Action                       | Before                                                             | After                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Hint                         | Glow on the second unsuccessful run when hints had not been opened | Glow on the second unsuccessful run when another hint is available, and Bolt says “Want a clue? Tap the hint button.” |
| Easier version               | Offered after two unsuccessful runs                                | Offered after three when the mission has a smaller version                                                            |
| Watch Glitch’s original plan | Excluded                                                           | Excluded, including after restoring the starter                                                                       |

These counts apply to unsuccessful program runs. The first two tap missions have direct hints and no smaller variant. The hint uses a box shadow. Reduced-motion users receive the written suggestion. Opening a hint still counts for scoring.

## 6. Difficulty before and after

A block is one command or repeat header. Instant levels count taps. The block comparison starts afresh in each region. The median column is empty because the repository has no per-child, per-level series of failed runs. Its engine fixtures and scripted regression scenarios test specific paths and do not measure learner difficulty.

| Mission  | Reference blocks, before → after | New idea or use of an earlier idea                        | Median failed runs | Spike                       |
| -------- | -------------------------------: | --------------------------------------------------------- | -----------------: | --------------------------- |
| lab-01   |                            1 → 1 | One tap gives one instruction                             |                  — | —                           |
| lab-02   |                            2 → 2 | Count moves to a destination                              |                  — | +100% blocks                |
| lab-03   |                            4 → 4 | Build a plan, then run it. Wave at a marked position      |                  — | +100% blocks, two new ideas |
| lab-04   |                            5 → 5 | Turn right from the robot’s point of view                 |                  — | —                           |
| lab-05   |                            4 → 4 | Turn left                                                 |                  — | —                           |
| lab-06   |                            4 → 4 | Find a bug and replace the wrong turn                     |                  — | two new ideas               |
| lab-07   |                            5 → 5 | Pick up a battery underfoot                               |                  — | —                           |
| lab-08   |                            8 → 8 | Plan two pickup stops                                     |                  — | +60% blocks                 |
| lab-09   |                            4 → 4 | Insert a missing move                                     |                  — | —                           |
| lab-10   |                            7 → 7 | Avoid a hole                                              |                  — | +75% blocks                 |
| lab-11   |                            5 → 5 | Carry a crate and drop it on a pad                        |                  — | two new ideas               |
| lab-12   |                            6 → 6 | Remove an extra move                                      |                  — | —                           |
| lab-boss |                          16 → 16 | Combine four goals at the generator                       |                  — | +167% blocks                |
| can-01   |                            2 → 2 | Repeat a command a counted number of times                |                  — | —                           |
| can-02   |                            3 → 3 | Place a wave after a repeat                               |                  — | —                           |
| can-03   |                            3 → 3 | Repeat a group of actions                                 |                  — | —                           |
| can-04   |                            5 → 5 | Repeat a sequence of turns and moves                      |                  — | +67% blocks                 |
| can-05   |                            3 → 3 | Repair a repeat count                                     |                  — | —                           |
| can-06   |                            6 → 6 | Start outside the repeat, then repeat four sides          |                  — | +100% blocks                |
| can-07   |                            4 → 4 | Separate a repeated section from its ending               |                  — | —                           |
| can-08   |                            3 → 3 | Move a pickup outside a repeat                            |                  — | —                           |
| can-09   |                            7 → 7 | Put a repeat inside a repeat                              |                  — | +133% blocks                |
| can-10   |                            5 → 5 | Repeat a crate delivery                                   |                  — | —                           |
| can-11   |                            5 → 5 | Repair the inner count                                    |                  — | —                           |
| can-12   |                            6 → 6 | Use nested repeats around a perimeter                     |                  — | —                           |
| can-boss |                          11 → 11 | Combine nested travel, pickups, delivery and a final wave |                  — | +83% blocks                 |

Four missions received help before the child makes an attempt. Reference counts and lesson order are preserved.

| Mission  | Before                                                                                       | After                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| lab-03   | The first multi-block program doubled the previous count. The introduction asked for a list. | The opening now suggests building the moves first and adding the wave last. We chose this over lab-02’s equal percentage increase because lab-02 repeats one familiar tap. |
| lab-boss | Six blocks rose to sixteen. A single sentence combined the jobs.                             | Three short instructions split the battery, crate and wave jobs. Bolt points to the nearest battery first.                                                                 |
| can-06   | Three blocks rose to six. The introduction described the snacks.                             | Bolt points out the one approach move before the four-sided repeat.                                                                                                        |
| can-09   | Three blocks rose to seven on the first nested-repeat mission.                               | Bolt starts with one row and explains where to put its repeat for both rows.                                                                                               |

## 7. Changed wording

The review covered mission objectives, authored nudges, examples, opening instructions and the checklist in both regions. The repeat example appears in 13 canyon missions. The table lists its shared wording once.

| Before                                                                      | After                                                                       |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Wave hello from the charging bay.                                           | Tap wave to say hello.                                                      |
| Look for a block that {robot} can do while standing still.                  | Which block lets {robot} say hello?                                         |
| Stand on the hand sign and wave to the camera.                              | Walk to the hand sign. Wave there.                                          |
| Where are {robot}’s feet when the hand goes up?                             | Is {robot} standing on the hand sign?                                       |
| Take the left passage to the lift platform.                                 | Turn left at the corner. Walk to the lift.                                  |
| Find the battery in the side passage and collect it.                        | Walk to the battery. Pick it up.                                            |
| Visit both battery tiles and pick up both batteries.                        | Pick up both batteries.                                                     |
| Plan a stop at each battery before choosing your turns.                     | Point to both batteries before you choose your turns.                       |
| Lift the crate and set it down on the striped pad.                          | Pick up the crate. Drop it on the striped pad.                              |
| Remove the extra block and carry the crate to its pad.                      | Find the extra move. Take it out. Deliver the crate.                        |
| Collect both batteries, deliver the crate, then wave at the generator ring. | Get both batteries. Drop the crate on the striped pad. Wave on the ring.    |
| Follow the power line from the batteries to the striped pad.                | Start with the nearest battery. Follow the line to the next one.            |
| Check the tile before lifting or dropping cargo.                            | Stand on the crate to pick it up. Stand on the pad to drop it.              |
| Ride six sleepers to the track switch.                                      | Move six tiles to the switch.                                               |
| How far is the last sleeper?                                                | Count the tiles to the switch.                                              |
| Two waves can share a repeat.                                               | Put a wave inside a repeat to wave more than once.                          |
| Cross the track and wave at the signal.                                     | Cross the track. Wave on the sign.                                          |
| Gather every battery along the ridge.                                       | Pick up every battery in the row.                                           |
| Climb the rock steps to the upper landing.                                  | Follow the steps to the glowing tile.                                       |
| Reach the crossing and wave before the gap.                                 | Stop on the hand sign. Wave before the gap.                                 |
| What stays the same at each corner?                                         | Move once to reach the start. Which steps repeat around the rock?           |
| Pass the sleepers then turn toward the switch.                              | Follow the track. Turn toward the switch.                                   |
| Collect the crystal battery at the end of the tunnel.                       | Pick up the battery at the end of the tunnel.                               |
| Collect the two rows of battery lights.                                     | Pick up every battery in both rows.                                         |
| One repeat follows a row. What follows each row?                            | Use the small repeat for one row. Put it inside the repeat for both rows.   |
| Fix the patrol and wave at the lookout.                                     | Fix the number of moves. Wave on the hand sign.                             |
| Light every battery around the canyon rim.                                  | Pick up all the batteries around the edge.                                  |
| Which pattern fits inside one side?                                         | Which steps repeat along one side?                                          |
| Collect the corner batteries, deliver the crate and wave at the clock.      | Get the batteries at the corners. Deliver the crate. Wave at the clock.     |
| I smell snacks around that rock.                                            | Move once before the repeat. Then go around the rock.                       |
| One row there and one row back!                                             | Make one repeat for a row. Put it inside a repeat for both rows.            |
| Glitch counted the gap as a sleeper!                                        | Glitch counted the hole as a tile!                                          |
| One last bend after the sleepers!                                           | One last bend after the straight track!                                     |
| New trick! Build me a list of blocks.                                       | New trick! Build me a list of blocks. Try the moves first. Add a wave last. |
| Ready to wake the Great Core?                                               | First, get the nearest battery.                                             |
| Power up the lab / Ride the Loop Line (reward buttons)                      | Next                                                                        |

The five checklist labels and their complete missing-goal sentences are in [Goals.json](../../apps/game/src/i18n/english/Goals.json). Each is P1 in all three translator kits. New summary-specific messages are P3.

## 8. WhatsApp summary

The grown-up selects one nickname and taps **Copy summary for WhatsApp**. The action uses the system clipboard and opens the native share sheet when available. If neither succeeds, a selectable text box contains the same summary. The game makes no network request. The summary excludes profile IDs, source code, device and build identifiers, and other players’ results. Older records without a recorded reason say “Not recorded”.

Practice and maintenance runs enter the same per-player attempt history. Only campaign clears contribute to the solved-level and star totals. The feedback section includes optional chapter reflections as well as the feedback form.

The summary uses at most 15 attempts, newest first, and fits 2,000 characters. It removes older attempts first. When feedback alone would exceed the limit, it keeps the latest feedback and the latest attempt.

Example using illustrative game data:

```text
CodeForge playtest · Bright Fox
3 levels solved · 8 stars · 22 min 14 sec active
Feedback
lab-03 · 4/5 · I liked making Bolt wave.
Recent attempts (newest first)
lab-03 · Finished · hints: 1
lab-03 · Not finished · hints: 0 · Not finished yet: Bolt still needs to wave on the hand sign.
lab-02 · Finished · hints: 0
```

The [parent guide](../playtest/guide.md) covers a 20–30 minute session, two minutes before helping, the four interview questions, and how to send the voice note and summary.

## 9. Commands and results

| Command                                                                                                                    | Result                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `git fetch origin main` and `git merge --ff-only origin/main`                                                              | Started the new branch from main at `6b20cda`.                                                       |
| `python3 tooling/translations.py export`                                                                                   | Refreshed the English, Afrikaans and isiXhosa translator kits.                                       |
| `pnpm check`                                                                                                               | Lint, type checking, all 437 unit tests and the production build passed.                             |
| `pnpm test:python`                                                                                                         | CPython matched all 47 traces. The standalone programs reproduced a win and a failure for each boss. |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test reach.spec.ts region.spec.ts --project=isolated` | All 23 passed in 58.8 seconds.                                                                       |
| `CODEFORGE_PLAYTEST_EVIDENCE=1 pnpm test:browser`                                                                          | All 152 Playwright tests passed in 7.2 minutes. The run captured the three 390 × 844 screenshots.    |
| `pnpm format:check` and `git diff main --check`                                                                            | Passed.                                                                                              |

## 10. Deviations

Local verification used Chromium and simulated phone viewports. No physical phone or parent’s WhatsApp account was used. The device-sharing test uses clipboard and share-sheet fixtures. The report uses illustrative data for its example.

## 11. Open questions

Which level and action led to the original report? The interview does not identify them. A future parent summary can show the last recorded attempts and missing goal.

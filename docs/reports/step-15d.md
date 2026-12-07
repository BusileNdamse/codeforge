# Step 15C.1 and 15D · Planning on small phones

## CI failures

**First tray hand.** Ubuntu failed at line 320, after the reload. The assertion immediately after Add move had passed. The editor hid the hand in React state while IndexedDB was still committing the profile setting. A reload could discard that transaction. A tap now records the pending tip synchronously for that profile, queues the IndexedDB write and removes the pending value on commit. Selecting the profile recovers a write interrupted by reload. When local storage is disabled the ordinary IndexedDB write still runs. A regression test recreates an interrupted transaction and checks recovery and profile isolation. The browser test checks the committed value before reloading and retains both zero-hand assertions.

**Evidence journeys.** The phone and desktop Step 10 captures both timed out looking for Quiz for Bolt immediately after the opening. The offer appears after Forge Lab → Play 1. The changes by script are listed below.

| Script                              | Journey                                                                                                                                         |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 10 playtest review             | Enter the Lab and open mission 1 before taking the quiz.                                                                                        |
| Step 10 Canyon review               | Capture the counter, discovery and train at their actual clock phases. Use a deterministic local speech voice in the clock-controlled journeys. |
| Steps 15A and 15B menu inventory    | Enter the Lab from the sky for the quiz. After reloading, select the Lab before photographing the region map.                                   |
| Steps 11, 12, 14A, 14B, 14C and 14D | Reviewed the capture paths and shared mission helpers. These paths already use destination labels, direct fixtures or the updated helpers.      |

## 360 × 640 · Extra-large

| Screen                         | Before                                                                        | After                                                           |
| ------------------------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Generator reference, 16 blocks | [Before](../screenshots/step-15d/before-360-generator.png)                    | [After](../screenshots/step-15d/after-360-generator.png)        |
| Generator, 24 blocks           | [Before](../screenshots/step-15d/before-360-24.png)                           | [After](../screenshots/step-15d/after-360-24.png)               |
| See whole plan                 | [Previously available inline view](../screenshots/step-15d/before-360-24.png) | [Full-screen plan](../screenshots/step-15d/after-360-whole.png) |
| First mission header           | [Before](../screenshots/step-15d/before-360-first.png)                        | [After](../screenshots/step-15d/after-360-first.png)            |

The original generator plan lane was 48 px tall. At 24 blocks the plan lane measures 124 px. All 24 tiles are visible in three rows at 32 px each, alongside the insertion slot and count. The board grows from 140 px to 211 px while planning and gets more space during playback. The first mission’s header goes from 140 px to 52 px. Goal chips show counts, announce the full goal and reveal it on tap. Bolt's introduction can finish reading while the child starts planning. Tapping Bolt replays it. Zoom opens the board, and See whole plan preserves nested branches and returns focus to its opener.

## 390 × 844 · Normal

| Screen                         | Before                                                                        | After                                                           |
| ------------------------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Generator reference, 16 blocks | [Before](../screenshots/step-15d/before-390-generator.png)                    | [After](../screenshots/step-15d/after-390-generator.png)        |
| Generator, 24 blocks           | [Before](../screenshots/step-15d/before-390-24.png)                           | [After](../screenshots/step-15d/after-390-24.png)               |
| See whole plan                 | [Previously available inline view](../screenshots/step-15d/before-390-24.png) | [Full-screen plan](../screenshots/step-15d/after-390-whole.png) |
| First mission header           | [Before](../screenshots/step-15d/before-390-first.png)                        | [After](../screenshots/step-15d/after-390-first.png)            |

At 390 px the 24-block plan stays entirely visible while the board grows from 260 px to 415 px. The first mission’s header goes from 130 px to 52 px.

## Footer controls

Lab 1 and 2 use immediate action buttons. All plan missions offer Undo and GO. Clear all stays beside the plan. The following inventory covers the additional planning controls for all 39 missions.

| Region | Guess only | Step only      | Guess and Step | Undo and GO only            |
| ------ | ---------- | -------------- | -------------- | --------------------------- |
| Lab    | 4, 5, 10   | 6, 9, 12       | —              | 3, 7, 8, 11, boss           |
| Canyon | 2, 7       | 1, 5, 8, 9, 11 | —              | 3, 4, 6, 10, 12, boss       |
| Grove  | —          | 4, 7, 8, 10    | 3              | 1, 2, 5, 6, 9, 11, 12, boss |

Lab 10 keeps the stopping-tile prediction. Canyon 4 focuses on the staircase pattern. Both lose Step. All three bosses lose Step and Guess. Step remains on debugging and tracing lessons, including tracing the first Canyon loop and the Grove while condition. Speed appears only during playback where it was authored: Lab 8, 10, 12 and boss, all Canyon missions, and Grove 1, 3, 12 and boss.

Automatic hyphenation is off for English. The Settings dock button and win-screen star captions also keep whole words at Extra-large text in the wide test font. The browser checks use DOM ranges to detect individual words painted on multiple lines. They also check chip, tray and plan bounds against every clipping ancestor, and verify that the Zoom and Bolt buttons cannot cover a goal chip. The test opens and closes the whole-plan sheet, checks branch structure by block count, replays Bolt and compares the board before and during playback.

Growing the canvas at GO originally rasterized the same nine machine frames again. One Lab boss frame took 50.1 ms at 4× CPU throttling. The renderer now keeps the machine and Bolt artwork when the board changes size. The running layout also sets the plan height in CSS.

## Commands and results

| Check                                                                                                      | Result                                                                                                            |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                               | Passed lint, types, 499 unit tests and the production builds.                                                     |
| `pnpm test:python`                                                                                         | Passed 47 compatibility traces, 99 Grove world traces and the take-home program check.                            |
| `polish.spec.ts --project=isolated --repeat-each=5 --workers=1`                                            | 55 passed across five consecutive runs, with zero retries.                                                        |
| `pnpm screenshots:step10`, `step11`, `step12`                                                              | 5, 16 and 32 capture checks passed.                                                                               |
| `pnpm screenshots:step14a`, `step14b`, `step14c`, `step14d`                                                | 1, 8, 6 and 4 passed.                                                                                             |
| `pnpm screenshots:step15a`, `step15b`                                                                      | 3 and 3 passed.                                                                                                   |
| `CI=1 pnpm test:browser --workers=3`                                                                       | 269 passed in 14.8 minutes, with zero retries.                                                                    |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2` | 42 passed, including the campaign phone matrix.                                                                   |
| Playwright `menu-performance.spec.ts`, `shine-performance.spec.ts` and `toy-performance.spec.ts` at 4× CPU | 14 passed. Campaign playback averaged 59.85–59.96 fps across the three benchmarks. The longest frame was 33.4 ms. |

Ran `pnpm format` before committing this report. All 14 screenshot links, dimensions and file sizes were verified.

The nine screenshot scripts cover 78 capture checks. Steps 12.2, 13A, 13B, 13.1 and 15C use evidence switches on ordinary browser specs. An additional browser run enabled all five switches and regenerated their pictures. That run exposed clipped long pseudo-locale labels on the Grove dock at 360 px. Both the default- and wide-font regression cases passed after limiting the English dock layout to English. Regenerated historical screenshots are kept in the ignored evidence folder. The 14 pictures linked above are the new report evidence.

## Deviations

The full-screen plan is new. Its before links show the inline plan that was available in 15C. A long mission title changes to its mission number when it cannot fit beside the labelled controls. Its accessible heading and the mission card retain the full title.

## Open questions

None.

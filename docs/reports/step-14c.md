# Step 14C · Watch Bolt show me

## 1. Summary

Bolt demonstrates eight coding ideas on small practice boards. During a mission, children can ask for a safe route, watch a ghost take the first steps, or place starter blocks. The toy camera follows a run and pulls back when the room lights up. The reward shows the player's equipped Bolt dancing on the board they actually solved.

## 2. Refinements at 390 × 844

| Feature              | Before 14C                                                                    | After 14C                                                                             |
| -------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Generator at rest    | ![Generator before fitting](../screenshots/step-14b/lab-toy.png)              | ![Fitted generator board](../screenshots/step-14c/generator-board.png)                |
| Camera during a move | ![Generator hop with fixed camera](../screenshots/step-14b/generator-hop.png) | ![Camera following a generator run](../screenshots/step-14c/follow.png)               |
| Canyon staircase     | ![Flat path through the canyon](../screenshots/step-14b/canyon-toy.png)       | ![Successive raised landings](../screenshots/step-14c/stairs-board.png)               |
| Mission heading      | ![Earlier generator briefing](../screenshots/step-14b/generator-card.png)     | ![Programmatically focused mission title](../screenshots/step-14c/generator-card.png) |

The projection fits the occupied cells, including sprite headroom. Running zooms up to 1.48× and eases toward the midpoint between Bolt and the next target. Reduced motion keeps the entire board visible. At 360 px the camera test measures tile size before, during and after a generator run in both motion settings.

The optional height grid raises the Canyon staircase (`can-04`) and the stair-climbing review (`review-repeat-2`). The simple view draws tread marks. The engine validates the height grid and continues to simulate movement in two dimensions. Mission headings receive focus on arrival and use the keyboard focus style when revisited.

## 3. Demonstrations

Each demonstration runs for 7.2 seconds and can be skipped with one tap. The first introduction starts automatically after the mission card. Viewing or skipping records that introduction for the selected player. The card and hint menu offer it again. Demos run outside the mission attempt and reward pipeline. A regression check compares each assigned demo against the campaign, practice and review solutions.

| Practice board | Automatic introduction                   | What Bolt shows                                                                  |
| -------------- | ---------------------------------------- | -------------------------------------------------------------------------------- |
| Wave           | lab-01 (wave), lab-03 (wave on the ring) | Move onto a ring and wave.                                                       |
| Move and turn  | lab-02 (move), lab-04 (turn)             | Turn, walk, turn again and reach a light.                                        |
| Battery        | lab-07                                   | Turn a corner and grab a battery.                                                |
| Hole           | lab-10                                   | Walk around a hole to the light.                                                 |
| Box            | lab-11                                   | Pick up a box, turn and drop it on stripes.                                      |
| Repeat         | can-01                                   | Repeat a move and a turn three times. A number lights for each chunk.            |
| If/else        | grove-02 (if), grove-03 (else)           | Check the tile in two worlds. Grab a battery in one, turn and move in the other. |
| While          | grove-08                                 | Keep walking until the light and wave there.                                     |

| Repeat                                                          | If/else                                                                  | While                                                                  |
| --------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| ![Second repeat chunk](../screenshots/step-14c/demo-repeat.png) | ![Bolt checks the second world](../screenshots/step-14c/demo-branch.png) | ![Bolt walks toward the light](../screenshots/step-14c/demo-until.png) |

## 4. Hints

Both board views use the same hint route. The dotted arrows follow a shortest walkable path to the next unmet target. Walls and holes are excluded. Loop hints also mark the tiles and number of one authored iteration. The ghost replays up to three actions from the reference run, then disappears. The child's plan and world stay available when the preview ends. Both previews use the existing hint counter and star rules.

| Generator                                                                | Holes                                                                    | Loop                                                                          | Ghost                                                                           |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Path to the first battery](../screenshots/step-14c/generator-hint.png) | ![Arrows detour around the hole](../screenshots/step-14c/holes-hint.png) | ![First staircase chunk highlighted](../screenshots/step-14c/stairs-hint.png) | ![Ghost reaches the first battery](../screenshots/step-14c/generator-ghost.png) |

## 5. Goals, reactions and the win screen

A completed goal plays a sound, pops its chip and leaves a light on the tile. Success sends a wave of light across the board. Glitch waits at the edge of boss and Fix-it boards and grumbles on success. The win screen lands stars in sequence, counts earned rewards and keeps Next and Play again within reach above the scrollable details. The win screen renders just the lit machine and keeps the underlying mission board hidden, avoiding a second board layout when the reward opens. Effects use the existing sound settings. Reduced motion shows stable poses and the lit result.

| Goal burst                                                                        | Battery wiggle                                                   | Carrying a box                                                  |
| --------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Light and sparks on the second battery](../screenshots/step-14c/goal-burst.png) | ![Happy Bolt takes a battery](../screenshots/step-14c/happy.png) | ![Bolt leans under the box](../screenshots/step-14c/strain.png) |

| Worried near a hole                                                | Wall bump                                                        | Glitch grumbles                                                                        | Lab boss win                                                              |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Worried Bolt beside a hole](../screenshots/step-14c/worried.png) | ![Dizzy stars on a wall bump](../screenshots/step-14c/dizzy.png) | ![Glitch reacts to the restored generator](../screenshots/step-14c/glitch-grumble.png) | ![Lab boss reward and lit room](../screenshots/step-14c/lab-boss-win.png) |

## 6. Phone film

The 15.64-second, 390 × 844 recording follows Walk and wave from the card through its full practice demo, plan, run and win. It includes the game's audio. The Evidence workflow packages it under **show-and-shine**. [Local WebM](../../evidence/step-14c/watch-build-win.webm) · [Artifact instructions](../deploy.md)

## 7. Performance

Chromium ran the production review build at 390 × 844, with 4× CPU throttling and one worker. Frame gaps include opening the demos and mounting the boss reward. The benchmark enforces a 33.33 ms frame budget with 0.2 ms allowance for timestamp precision.

| Animation                                       | Average fps | Slowest frame |
| ----------------------------------------------- | ----------: | ------------: |
| All eight practice demos, measured individually |   60.0 each |       16.8 ms |
| Generator boss, Canyon boss and Grove 11 runs   |   60.0 each |       16.8 ms |
| Hint 2 ghost                                    |        60.0 |       16.8 ms |
| Lab boss win, including its first frame         |        59.6 |       33.4 ms |

The slowest one-second window in each demo and each mission run contained 60 frames. All three additional isolated runs of the ghost and boss win also passed. The original boss win had a 50.1 ms frame when it opened.

## 8. Device check

The five-second test in Settings and the grown-up area draws the generator run with the toy renderer. The display and copyable grown-up report give average fps, average frame interval, slowest frame and average drawing time. The captured run averaged 60.0 fps (16.67 ms per frame). Its slowest frame took 16.80 ms and drawing averaged 0.23 ms per frame.

![Device smoothness result and copyable report](../screenshots/step-14c/device-check.png)

## 9. Commands and results

| Command                                                                                        | Result                                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                   | Lint, TypeScript, 498 unit tests and the production build passed.                                                                                                                   |
| `pnpm test:python`                                                                             | CPython matched 47 core traces and 99 Grove-world traces. The take-home program checks passed.                                                                                      |
| `CI=1 pnpm test:browser`                                                                       | All 195 browser tests passed in 13.4 minutes with the repository’s two-worker CI configuration, including the viewport matrix, reading budgets, axe, persistence and offline play.  |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font` | 9 wide-font tests passed in 22.9 seconds.                                                                                                                                           |
| `pnpm perf:step14c`                                                                            | 12 passed in 2.1 minutes under 4× CPU throttling.                                                                                                                                   |
| `pnpm screenshots:step14c`                                                                     | 6 evidence journeys passed in 46.6 seconds. All 20 PNGs measure 390 × 844 and range from 89,309 to 164,729 bytes. FFprobe confirmed a 390 × 844 VP9 picture and an Opus soundtrack. |

A four-worker run before the last repair fix finished with 191 passes and four failures. Three payoff tests reached their 30-second timeout under local load. The fourth exposed the stale lighting marker after skipping a repair. The final two-worker run passed all four with their original assertions and timeouts.

Verification also caught a race between saving the introduction and starting a mission, and a layout that temporarily gave the canvas less height than its margin. The corrected production build passed both landscape regressions and the interrupted-save check. Skipping a repair also updates the saved lighting marker while the canvas is hidden. The viewport test holds the Playwright clock while checking a timed Glitch introduction. The demo tests cover both sensor outcomes, all three repeat iterations, and the distinctness of every assigned example.

## 10. Deviations

Measurements and captures used Chromium on a Mac with a phone viewport. A physical Android measurement is outstanding. The film is available locally. Publishing the hosted artifact requires running the Evidence workflow on GitHub.

## 11. Open questions

What average fps and slowest frame does the founder's low-cost Android phone report?

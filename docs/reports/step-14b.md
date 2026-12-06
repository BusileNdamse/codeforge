# Step 14B · The toy board

## 1. Summary

Campaign missions open on a raised, isometric Canvas 2D board. In Auto, the first tray tap or edit moves the same tiles into a top-down plan. GO gives the camera 600 ms to return before Bolt takes the first action. An incomplete run holds its final position. Try again keeps the footprints and brings back the planning view. Players can pin either view in Settings. Reduced motion switches immediately.

The simulation, scoring and Python use the same grid coordinates as before. Both cameras use one projection for Bolt, items, footprints, predictions, chunk numbers and goal highlights. The renderer draws the existing companion's equipped look and uses original procedural artwork for the three regions. A hidden tab holds playback and resumes from the same move.

## 2. Phone screenshots

Each PNG is 390 × 844. The 15 files range from 63,442 to 118,553 bytes.

| Mission                        | Toy view                                                                             | Simple view                                                                               |
| ------------------------------ | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Lab · Generator                | ![Raised generator board](../screenshots/step-14b/lab-toy.png)                       | ![Top-down generator plan](../screenshots/step-14b/lab-simple.png)                        |
| Canyon · Staircase             | ![Raised canyon stairs with numbered chunks](../screenshots/step-14b/canyon-toy.png) | ![Top-down canyon stairs with the same chunks](../screenshots/step-14b/canyon-simple.png) |
| Grove · Decide again and again | ![Raised Grove bed](../screenshots/step-14b/grove-toy.png)                           | ![Top-down Grove bed](../screenshots/step-14b/grove-simple.png)                           |

The generator frames come from the running reference plan. The evidence check advances the browser clock to the action before taking each picture.

| Hop                                                                         | Battery pickup                                                               | Carried box                                                                        |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| ![Bolt hopping to the next tile](../screenshots/step-14b/generator-hop.png) | ![Battery flying toward Bolt](../screenshots/step-14b/generator-battery.png) | ![Box above Bolt and two filled pips](../screenshots/step-14b/generator-cargo.png) |

| Wave                                                                   | Win                                                                           | Fall                                                                              |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Bolt waving at the ring](../screenshots/step-14b/generator-wave.png) | ![The generator lit after the win](../screenshots/step-14b/generator-win.png) | ![Bolt sinking into the warning-edged pit](../screenshots/step-14b/hole-fall.png) |

The lamp stands upright and casts a beam. The wave ring lies on the floor and carries a hand symbol. The comparison uses crops from the two real boards. [Lamp and ring side by side](../screenshots/step-14b/lamp-and-ring.png)

## 3. Phone video

The 10-second film follows Walk and wave from the mission card through the establishing move, four block edits, the return to the toy board, the run and the reward. It is a 390 × 844 WebM with game audio. The local file is git-ignored. The Evidence workflow packages it with the PNGs as **toy-board-evidence** when triggered. [Local recording](../../evidence/step-14b/build-and-run.webm) · [Artifact instructions](../deploy.md)

## 4. Performance

Playwright ran the production player at 390 × 844, device pixel ratio 2, in Chromium with 4× CPU throttling. Each run started with a real edit and undo, then sampled animation frames from GO through success, including the camera move. The test selects the largest authored Canyon and Grove map areas and runs every variant of the selected mission.

| Mission                            | Frame intervals | Mean fps | Lowest count in a rolling second | 95th percentile gap | Longest gap |
| ---------------------------------- | --------------: | -------: | -------------------------------: | ------------------: | ----------: |
| Generator · lab-boss               |             383 |     60.0 |                               60 |             16.7 ms |     16.8 ms |
| Canyon · can-boss                  |             698 |     60.0 |                               60 |             16.8 ms |     16.8 ms |
| Grove · grove-11, all three worlds |           1,346 |     60.0 |                               60 |             16.7 ms |     16.8 ms |

An earlier high-density run recorded 50 ms frames during the morph. The final renderer projects cached floor layers, draws upright dressing from cached sprites, and uses one playback clock. Fractional hops draw directly to Canvas without rendering the block editor again. The canvas limits extra raster density on larger surfaces. Controls and text retain native resolution.

## 5. Changes from the 14A review

| Area                   | Before                                                                                                                                         | After                                                                                                                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Board height           | A fixed-height board left a band below short plans. [Staircase](../screenshots/step-14a/loop.png) · [Holes](../screenshots/step-14a/holes.png) | At 390 × 844 the board section takes 502 px on Staircase and 515 px on Holes. Both leave 4 px below the editor. [Staircase](../screenshots/step-14b/canyon-toy.png) · [Holes](../screenshots/step-14b/holes-plan.png)                                                                    |
| Shared goals           | The generator's arrival and wave occupied separate checklist chips.                                                                            | Both conditions share the ring chip. The generator shows batteries, box to stripes, and wave. The engine still checks every condition. [Generator plan](../screenshots/step-14b/lab-simple.png)                                                                                          |
| Footer                 | The prediction and step symbols lacked a visible word. Speed could appear while running a mission without a speed control.                     | Eligible controls show Guess, Step and the current speed beneath their icons. Guess uses the same name for speech and sight. [Generator footer](../screenshots/step-14b/lab-toy.png)                                                                                                     |
| Current and last block | A play triangle replaced the block's own icon.                                                                                                 | The action icon stays visible inside an outline. Completed blocks retain their completion colour. [Running plan](../screenshots/step-14b/generator-cargo.png)                                                                                                                            |
| Repeated chunks        | The pattern appeared on the briefing card. Children had to remember it on the board.                                                           | The strip remains below the board and the route is numbered from the authored repetition count and reference trace in either view. [Staircase in simple view](../screenshots/step-14b/canyon-simple.png)                                                                                 |
| Mission card           | The card used separate item illustrations, a small Glitch and a prominent heading outline.                                                     | The card shares its vector paths with the board, shows an animated 80 px purple Glitch on boss and Fix-it missions, and keeps a visible heading focus ring. [Earlier generator card](../screenshots/step-14a/boss-card.png) · [Updated card](../screenshots/step-14b/generator-card.png) |

## 6. Commands and results

| Command or check                                                                               | Result                                                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                   | Lint, TypeScript, all 485 unit tests and the production build passed. The three new projection tests exercise crop bounds, depth order and interpolation.                                                 |
| `pnpm test:python`                                                                             | CPython matched 47 reference traces and 99 Grove world traces. Both take-home scripts ran.                                                                                                                |
| `pnpm test:browser`                                                                            | All 192 tests passed in 7.1 minutes, with zero failures or skips. Coverage includes the campaign viewport matrix, reading budget, axe, offline play and saves.                                            |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font` | All nine tests passed in the separate run in 21.9 seconds.                                                                                                                                                |
| `pnpm perf:step14b`                                                                            | All three 4× Chromium checks passed. Each run finished successfully within the 33.5 ms maximum frame-interval budget, including timestamp rounding.                                                       |
| Existing 6× performance specs                                                                  | Both passed. The generator draw and repair took 1.9 ms and 1.3 ms respectively at p95. Canyon boss drawing took 1.6 ms. Railway compositor drawing took 0.65 ms and railway painting took 3.76 ms at p95. |
| `pnpm screenshots:step14b`                                                                     | All eight capture checks passed. The 15 PNGs total 1,504,597 bytes. The WebM contains a VP9 video track and an Opus audio track.                                                                          |
| `git diff --check`                                                                             | Passed. The video path is ignored by Git.                                                                                                                                                                 |

Browser coverage includes immediate switching with reduced motion, both pinned preferences, profile persistence after a reload, intermediate camera positions, retained footprints, and holding and resuming a hidden tab. The dim-room pixel check uses the current projection to locate the floor, wall, lamp and robot. The measured contrast ratios on lab-02 were 5.44:1 for floor against wall, 6.27:1 for Bolt and 7.84:1 for the goal.

## 7. Deviations

The frame measurements use desktop Chromium emulating a high-density phone viewport. A physical mid-range Android phone was unavailable. The local video is ready to review. A hosted artifact will exist after the branch is run through the Evidence workflow.

## 8. Open questions

None for implementation. Physical-device frame pacing remains to be measured.

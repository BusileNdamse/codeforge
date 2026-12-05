# Step 14A · Mission cards and play screen

## 1. Summary

The 39 campaign missions now open with a picture card. During play, the board shows what to collect, where to finish and which goals Bolt has met. A failed plan stays editable. The player can locate the missing target, try again, or open a smaller practice board after three unsuccessful edited plans.

## 2. Screenshots

The phone captures use Chromium at 390 × 844 CSS pixels. All sixteen generator blocks, the add slot and every footer control fit in the phone viewport together. The running capture holds a real playback frame after Bolt has collected both batteries and lifted the box.

| Generator plan                                                                   | Box carried and chest meter                                                                  | Missing goal                                                                     |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| ![Generator with all sixteen blocks](../screenshots/step-14a/generator-plan.png) | ![Bolt carrying the box with both battery pips filled](../screenshots/step-14a/carrying.png) | ![The missing-goal message and its buttons](../screenshots/step-14a/not-yet.png) |

| Practice board                                                      | Repeat bracket                                                          | Hole marking                                                             |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Smaller generator practice](../screenshots/step-14a/practice.png) | ![Staircase plan in a repeat bracket](../screenshots/step-14a/loop.png) | ![Route around the warning-edged pit](../screenshots/step-14a/holes.png) |

| Generator card                                                                  | Stair pattern card                                                           | Hole card                                                                 |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Glitch delivers the generator mission](../screenshots/step-14a/boss-card.png) | ![The stair pattern and repeat count](../screenshots/step-14a/loop-card.png) | ![The mission card shows the pit](../screenshots/step-14a/holes-card.png) |

![Desktop generator planning at 1280 × 800](../screenshots/step-14a/desktop.png)

## 3. Where the buttons went

| Former control or prompt              | Current action                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Map                                   | The back arrow returns to the map. Smaller exercises have a Mission button.                                                          |
| Mute and reading preferences          | Settings opens Sound, Read aloud, Text size and Easy-read. Read aloud shows one speaker per message when a local voice is available. |
| Code                                  | Settings → Show Python. A phone sheet or desktop panel shows numbered, indented Python.                                              |
| Need a hint?                          | The lightbulb shows the number of hints used. Hints name the target, give the first moves, then place a starter in the block plan.   |
| Goal sentence and separate Bolt row   | Tap a board chip to locate its target. Bolt speaks in one board bubble.                                                              |
| Undo, playback and extra controls     | Undo sits beside GO. During playback, Stop and a speed switch are available.                                                         |
| Predict invitation and practice panel | Eligible missions have a Predict button. The missing-goal message offers an easier mission after three unsuccessful edited plans.    |
| Plan editing tools                    | Tap a tile for edit actions, or use the plus slot to append. Fix-it tiles open the swap picker.                                      |
| First Canyon loop demonstration       | The card shows the move pattern and repeat count before the player builds it.                                                        |

## 4. Controls per level

The [control inventory](step-14a-controls.csv) lists the old and new authored controls for each of the 39 missions. The first two missions use immediate action buttons. Every editable mission has Undo and GO. Predict appears on the authored planning challenges, Step on debugging and tracing missions, and planning-time Speed on selected longer routes. Every running plan offers Stop and a 1×/2× switch.

## 5. Wording and glossary

The [wording comparison](step-14a-wording.csv) lists all 454 changed source-message keys across the English inventories. It includes 401 edits, 47 additions and six retirements. Each row shows the old and new English and priority. A word-boundary scan of the final English catalogue found no uses of “crate”, “pad” or their plurals in prose. A phrase used in several missions appears once per source key here. The translator kit combines identical English phrases at their earliest priority. Child-facing instructions use “box” and “stripes”. Generated Python retains its original identifiers. See the [mission glossary](../design/mission-glossary.md).

## 6. Reading budget

Playwright opens each campaign card and its real player at 390 × 844. It checks for one to three illustrated rows with at most five words per row, one visible Bolt line and at most 15 visible words outside the block labels and goal chips. The sweep passed on all 39 campaign missions, with 13 each in the Lab, Canyon and Grove. The same checks passed on 26 smaller missions and 24 review exercises. Both the default font and a forced monospace font were checked at 390 × 844, for 178 card-and-player visits.

## 7. Verification

| Command                   | Result                                                                                                                                                                                                                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`              | Lint, TypeScript, 482 unit tests and the production build passed.                                                                                                                                                                                                                                          |
| `pnpm test:python`        | CPython matched all 47 reference traces and 99 Grove world traces. Both take-home scripts ran.                                                                                                                                                                                                             |
| `pnpm test:browser`       | 188 passed, zero failures in 7.3 minutes. Includes campaign completion, Fix-it, mastery, saves, exports, offline play, axe and animation-phase contrast.                                                                                                                                                   |
| Wide-font project         | All nine project tests passed in a separate run against the final servers. Reproduce with `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font` after building. A further nine checks covered pseudo-English wrapping, extra-large text and axe under wide fonts. |
| `pnpm screenshots:step10` | All five existing evidence journeys passed, including the phone film and the complete Canyon on phone and desktop.                                                                                                                                                                                         |
| Screenshot capture        | Set `CODEFORGE_14A_EVIDENCE=1` on the browser run to capture all ten PNGs. The capture test also passed independently after selecting the first frame with the box fully raised. Each file is below 183 kB. To reproduce just the pictures, run `pnpm screenshots:step14a`.                                |

## 8. Deviations and design decisions

A destination shared by two engine goals gets one picture row. For example, waving in the ring also satisfies the generator’s arrival goal. The in-play checklist still evaluates both goals separately. The first two Lab missions retain immediate actions. Their hints direct the child to the action tile. Editable missions place starter blocks at the third hint. The ten screenshots use the production card, player, board and block editor with seeded mission data in a browser fixture. The checks use Chromium at phone and desktop viewport sizes. Physical-device and child playtesting remain separate from this verification.

## 9. Open questions

None.

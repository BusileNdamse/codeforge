# Step 15C · Navigation, mission cards and planning

## Summary

Play returns to the current player's sky map. The opening leaves a new player beside the Lab island. The plan editor gives the board and blocks separate space, explains its controls in place and waits for confirmation before clearing a plan.

## Navigation at 390 × 844

| Home                                       | First visit to the sky map                                   | Region map                                                | Mission                                                                   |
| ------------------------------------------ | ------------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| [Title](../screenshots/step-15c/title.png) | [Airship and pointing hand](../screenshots/step-15c/sky.png) | [Awakening Lab trail](../screenshots/step-15c/region.png) | [Mission bar and return destination](../screenshots/step-15c/mission.png) |

The top-left button names its destination. Trail links return to the parent or focus the current place. The garage, brain, notes and settings remember where they were opened. A shared device resumes the most recently played profile and keeps Switch player available. Reload tests follow the airship back to Canyon and Grove and launch the Grove mission from the sky.

## Mission cards

| Viewport               | Before                                                        | After                                                                  |
| ---------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| 360 × 640, Extra-large | [Generator card](../screenshots/step-15c/card-before-360.png) | [Stacked picture and text](../screenshots/step-15c/card-after-360.png) |
| 390 × 844, Normal      | [Generator card](../screenshots/step-15c/card-before-390.png) | [Picture beside text](../screenshots/step-15c/card-after-390.png)      |

The card gives each picture 48 px and the instruction the remaining width. At 360 px with Extra-large text, each instruction gets its own full-width row below the picture. The browser check measures the position of every rendered word on campaign, practice and review cards. It checks a minimum of 18 px, the line limit and single-word lines at 360 × 640, 390 × 844 and 1280 × 800.

## Plan visibility

| 360 × 640, Extra-large              | Evidence                                                        |
| ----------------------------------- | --------------------------------------------------------------- |
| Generator reference plan, 16 blocks | [Generator plan](../screenshots/step-15c/generator-plan.png)    |
| Extended plan, 24 blocks            | [Newest block and count](../screenshots/step-15c/long-plan.png) |

The phone matrix checks the Lab generator (16 blocks), the longest Canyon reference (11, can-boss), the longest Grove reference (9, grove-boss) and a 24-block plan. It checks the last tile before any test-initiated scrolling.

Tiles wrap and step down from 50 through 42 and 36 to 32 px. The simple board reserves 28 px per visible tile row. When the remaining height cannot fit the plan, the block count shows a scroll cue and the editor brings the added tile into view. A running plan uses a smaller share of the screen.

## Editing

| Interaction                 | Evidence                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------- |
| First-use hand and tray tap | [Pointing hand](../screenshots/step-15c/first-hand.png) · [Added block](../screenshots/step-15c/tray.png) |
| Repeat count                | [Fewer, 3 times, more](../screenshots/step-15c/repeat.png)                                                |
| Edit a tile                 | [Fix-it popup](../screenshots/step-15c/popup.png)                                                         |
| Clear all                   | [Confirmation](../screenshots/step-15c/clear.png)                                                         |

The plus slot has the accessible name “Add a block here”. Repeat steppers announce “One time fewer” and “One time more”. Tray taps append to the plan or the active branch while building a loop or condition. Tapping a tile offers Move left, Move right and Delete. Fix-it adds Swap. In Sensor Grove, Eye check opens the sensor choices. Long-press drag and keyboard editing remain available. First-use guidance is stored per profile and stays still with reduced motion.

## Why intros were cut off

The renderer treated 7.2 seconds as the end of the demo. It called the next-screen callback without waiting for speech, and local narration had no way to signal completion to the screen. Story timers had the same problem. Updating profile presentation settings could also cancel an unrelated utterance.

The demo waits for both the animation and the local speech engine. If the voice finishes first, the animation keeps playing. If the animation finishes first, Bolt holds the last pose until the utterance ends or the engine reports an error. Skip cancels narration, releases the renderer and advances once. Story timers and manual advancement share the same speech-completion check. Commands in the instant missions register immediately, including two quick Move taps while Bolt is speaking. The transition after the last command waits for speech. When speech is unavailable or disabled, the animation determines the duration.

## Verification

| Check                                                                                                                      | Result                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                                               | Lint, type-check, 498 unit tests and production build passed.                                                                                                                                |
| `pnpm test:python`                                                                                                         | CPython matched 47 campaign traces and 99 Grove world traces. The take-home programs ran successfully.                                                                                       |
| `pnpm test:browser --workers=3 --retries=1 --reporter=list`                                                                | 238 passed in 15.6 minutes on the first attempt.                                                                                                                                             |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2 --reporter=list` | 27 passed in 1.6 minutes.                                                                                                                                                                    |
| Playwright performance checks under `evidence/toy.config.ts` (`menu-performance`, `toy-performance`, `shine-performance`)  | 14 passed under 4× CPU throttling. Four maps and four menu portraits averaged 60 fps. All eight demos averaged 60 fps. The slowest one-second interval in the three mission runs was 58 fps. |

Formatting was checked with `pnpm format` and `pnpm format:check`. Narration tests used a simulated local voice to control exactly when a long utterance ended.

The campaign helper handles demos that finish naturally before Skip is activated. The pseudo-locale quiz scan checks each active question and waits for the saved finisher screen before checking its button labels.

## Deviations

The first Play on a device with no profiles still opens player creation. The sky map follows the opening story.

## Open questions

None.

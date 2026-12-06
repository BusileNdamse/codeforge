# Step 14D · Bolt’s win screen

## 1. Summary

Each of the 39 campaign missions has a short victory title. Three tappable stars, Bolt’s dance and two reward chips fill the screen. Next receives focus as soon as the reward opens. Play again returns to the mission card. See details opens the star reasons, reward breakdown, learned cards when earned, and the Python the player actually ran. Closing the sheet with Done or Escape returns focus to See details.

Stars represent the three actual criteria. For example, a child who solved a mission independently with extra blocks sees a gold first star, an outlined middle star and a gold third star. The shape and accessible label both identify each result. Reduced motion shows the final pose, stars and totals immediately. Bosses get a larger title, stars and Bolt. During a boss run the final board lights up before Glitch leaves the edge. The existing first-clear stories still play.

## 2. Win screens at 390 × 844

| Ordinary mission                                                                                     | Generator boss                                                                             |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ![First wave with three gold stars, Bolt and the earned rewards](../screenshots/step-14d/normal.png) | ![Power On with the lit generator and equipped Bolt](../screenshots/step-14d/lab-boss.png) |

| Extra-large text                                                                   | Reduced motion                                                                        |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| ![Generator replay with Extra-large text](../screenshots/step-14d/extra-large.png) | ![Still boss pose with the stars already landed](../screenshots/step-14d/reduced.png) |

| Details sheet                                                                           | Python in the same sheet                                                                                  |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| ![The generator reward breakdown and learned card](../screenshots/step-14d/details.png) | ![The player's generator plan, with its original indentation](../screenshots/step-14d/details-python.png) |

At 390 × 844 the visible Bolt sprite measured 212 px tall on the first mission and 247 px on the generator boss. The boss measured 233 px with Extra-large text, including the reduced-motion capture. Measurements exclude transparent padding.

## 3. Hint panel at 360 and 390 px

| Viewport  | Merged 14C                                                                           | Step 14D                                                                                        |
| --------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| 360 × 640 | ![Generator hint before, at 360 pixels](../screenshots/step-14d/hint-360-before.png) | ![Evenly sized hint controls above the speech line](../screenshots/step-14d/hint-360-after.png) |
| 390 × 844 | ![Generator hint before, at 390 pixels](../screenshots/step-14d/hint-390-before.png) | ![Fitted board remains visible behind the hint](../screenshots/step-14d/hint-390-after.png)     |

At 360 px the original hint reduced the canvas height from 189 to 77 px. The updated layout measures 189 px before opening and 194 px after. At 390 px the original lost 65 px, going from 291 to 226 px. The final capture measured 293 px before opening and 298 px after. Browser tests check the rendered tile size in both toy and simple views, equal button heights, 48 px minimum targets, label centring and horizontal fit.

## 4. Phone video

The 13.88-second recording is 390 × 844 with VP9 video and an Opus game-audio track. It follows the generator run through the light-up and Glitch’s exit, then cuts from the first-clear story to the celebration. The Evidence workflow uploads the film and screenshots as **win-celebration**. [Local film](../../evidence/step-14d/generator-win.webm) · [Artifact instructions](../deploy.md)

## 5. Commands and results

| Command                                                                                        | Result                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                   | Lint, TypeScript, all 498 unit tests and the production build passed.                                                                                                                                   |
| `pnpm test:python`                                                                             | CPython matched 47 core traces and 99 Grove world traces. The take-home scripts passed.                                                                                                                 |
| `CI=1 pnpm test:browser --reporter=list`                                                       | 200 passed in 15.6 minutes, including viewport, reading-budget, axe and animation-phase contrast checks.                                                                                                |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font` | 10 passed in 43.6 seconds with the forced wide font.                                                                                                                                                    |
| `pnpm perf:step14c`                                                                            | 12 passed under 4× CPU throttling in 2.1 minutes. The boss celebration averaged 59.6 fps, with a 33.3 ms slowest frame including entry. The hint ghost averaged 60.0 fps, with a 16.8 ms slowest frame. |
| `pnpm screenshots:step14d`                                                                     | Four capture journeys passed in 1.0 minute. The evidence set contains ten screenshots including the two baseline images, plus the phone video.                                                          |
| `pnpm format`                                                                                  | Applied before committing this report. The format check and Git whitespace check passed.                                                                                                                |

An earlier full run had eight failures. Five caught overflow at Extra-large text sizes, one Canyon journey still looked for the quiz on the main celebration, and two region journeys timed out while a second Chromium run was active. The compact grid now fits its viewport, the Canyon journey opens See details, and the final suites ran sequentially.

The viewport matrix covers 39 campaign missions at six viewport sizes with Normal and Extra-large text (468 wins). Each win must fit without scrolling, keep all three actions fully visible, focus Next, and stay within 12 words outside buttons and chips. The tests measure the visible pixels of Bolt’s drawn pose and require at least 140 px of height. A compact two-column layout gives Bolt more space on landscape phones. Separate checks tap each star, read the matching reason, open the sheet, inspect the actual Python, run axe, and test text contrast at four animation phases.

## 6. Deviations

Easier practice and maintenance missions use the celebration layout with their existing scoring rules. Easier practice returns to the original mission without awarding stars or currency. Maintenance shows its actual credit payout. Measurements used Chromium on a Mac with phone viewport sizes. All captures and commits are local.

## 7. Open questions

No implementation decisions remain open. A physical Android playtest would establish how the celebration feels on the target hardware.

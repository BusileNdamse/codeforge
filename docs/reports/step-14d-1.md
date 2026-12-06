# Step 14D.1 · Boss wins on short phones

At 360 × 640 with Extra-large text, wrapping the boss title and controls left Bolt only the height remaining after five other rows. Ubuntu CI measured 113 px of visible character. On macOS, the generic monospace font alone could still hide the failure. The wide-font check now also sets a consistent character advance on celebration text. It exercises all three compact boss wins in CI.

Short portrait screens now reserve 202 CSS px for the toy scene, including the transparent space around Bolt. Boss and ordinary titles and stars use the same height-based sizing. The cheer and chips wrap with tighter spacing, and the secondary buttons split the available width. Next keeps its focus and all three actions remain visible.

## Visible Bolt height at 360 × 640, Extra-large

| Boss   | Wide font before | Default font after | Wide font after |
| ------ | ---------------: | -----------------: | --------------: |
| Lab    |           116 px |             228 px |          226 px |
| Canyon |           116 px |             194 px |          192 px |
| Grove  |           116 px |             194 px |          192 px |

Measurements are opaque sprite pixels in Chromium on macOS. The 140 px assertion is unchanged.

| Lab boss before · wide font                                                           | Lab boss after · wide font                                                                       |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| ![Small Bolt under the two-line title](../screenshots/step-14d-1/lab-boss-before.png) | ![Bolt fills the reserved scene above the actions](../screenshots/step-14d-1/lab-boss-after.png) |

## Evidence and verification

The Evidence job stopped in `screenshots:step10`. The Canyon screenshot journeys waited for **Quiz for Bolt** on the win screen after the quiz moved into **See details**. The phone film followed the same outdated path. Both journeys now open the sheet before selecting the quiz. [Failed Evidence run](https://github.com/BusileNdamse/codeforge/actions/runs/47637105597)

| Command                                                                                                                                 | Result                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=isolated completion-viewport.spec.ts grove.spec.ts` | Three failed and 40 passed before the fix. All 43 passed afterward in 4.2 minutes across six viewports and both text sizes. |
| `pnpm check`                                                                                                                            | Lint, types, 498 unit tests and the build passed.                                                                           |
| `pnpm test:browser`                                                                                                                     | 203 passed in 15.1 minutes, including focus, all three actions in view, and the 12-word budget.                             |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font`                                          | 13 passed in 1.1 minutes, including all three compact boss journeys.                                                        |
| `pnpm screenshots:step10` and `pnpm screenshots:step14d`                                                                                | All 5 Canyon/playtest captures passed in 3.1 minutes. All 4 Step 14D captures passed in 1.0 minute.                         |
| `pnpm screenshots:step11`, `step12`, `step14b` and `step14c`                                                                            | The other Evidence scripts passed all 62 capture tests.                                                                     |
| `pnpm format` and `pnpm format:check`                                                                                                   | Passed before the report commit.                                                                                            |

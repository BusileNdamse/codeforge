# Step 16.1 — Help on Bolt’s board

The explanation now occupies a 56 px strip below the board in all 22 phone captures. **Try again** returns to the existing plan. **Next hint** uses the usual hint rules. The simple board shows the failed world, Bolt and the recorded marks together. On short phones the block tray returns when the child retries. The plan and GO stay visible throughout.

At 360×640 with Extra-large text, the uncovered board was 286 px tall for the turn, 217 px for the repeat count and 224 px for the sensor. The turn replays from Bolt’s perspective. Reduced motion keeps the pose still.

### Before and after

Each image shows the previous build on the left and the updated build on the right. Both use the bundled Linux fonts.

| Screen                    | 390×844 Normal                                                         | 360×640 Extra-large                                                   |
| ------------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Wrong turn                | [Compare turn](../screenshots/step-16-1/390-normal-turn.png)           | [Compare turn](../screenshots/step-16-1/360-extra-turn.png)           |
| Repeat count              | [Compare repeat](../screenshots/step-16-1/390-normal-repeatCount.png)  | [Compare repeat](../screenshots/step-16-1/360-extra-repeatCount.png)  |
| Sensor                    | [Compare sensor](../screenshots/step-16-1/390-normal-sensor.png)       | [Compare sensor](../screenshots/step-16-1/360-extra-sensor.png)       |
| If tile in the plan       | [Compare plan](../screenshots/step-16-1/390-normal-if-plan.png)        | [Compare plan](../screenshots/step-16-1/360-extra-if-plan.png)        |
| If tile in See whole plan | [Compare whole plan](../screenshots/step-16-1/390-normal-if-whole.png) | [Compare whole plan](../screenshots/step-16-1/360-extra-if-whole.png) |

The editor queues its first-use hands across the tray, block selection, repeat count, GO and Step. Condition headers show the eye, the sensor picture and any negation in both plans. A goal already satisfied at the start of the world shows a tick with an accessible name. This status does not add a keyboard stop.

### Commands and results

| Command                                                                                                    | Result                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                               | Lint, type checks, all 519 unit tests and the production build passed.                                                                       |
| `pnpm test:browser --workers=3 --timeout=90000 --retries=1`                                                | All 327 passed in 26.3 minutes. No retries used. The local whole-scenario limit was 90 seconds.                                              |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2` | All 69 passed in 7.1 minutes with the regular scenario limit.                                                                                |
| `pnpm screenshots:step16.1 --workers=2`                                                                    | All 23 passed with `CODEFORGE_LINUX_FONTS=1`. Captured and checked eleven explanations at each size, plus conditional headers in both plans. |
| `pnpm format` and `pnpm format:check`                                                                      | Passed.                                                                                                                                      |

An earlier run with `CODEFORGE_LINUX_FONTS=1` passed 326 of 327. The offline-save test reached the completed goal and waited for device narration. Its helper now taps the visible Skip button. The journey then passed on its own and in the full suite.

The capture command writes the phone images to [the local evidence folder](../../evidence/step-16-1/after/). The Evidence workflow uploads them as `coaching-phone-layouts` when it runs.

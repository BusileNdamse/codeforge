# Step 17A.1 · Bolt’s notebook

Made blocks now carry a spiral notebook with a star on the cover. The same name gets the same cover colour on the mission card, in the tray and plan, in Python’s legend and in coaching. The pencil on a My blocks chip opens its definition. Tapping its tray tile adds a call.

Bolt holds the book while the child chooses from three names. Each tile pictures the mission’s moves. The sheet uses 11 visible words besides the names, including all button labels. Choosing **Type my own name** focuses the text field. The first mission accepts any valid name for the three-move dance, so all three choices and a child’s own name can win.

Inside a definition, **Adding to dance** identifies the tray destination. The main plan folds into a bar showing its own tile count. The lined page has a matching spine and a Done button. A hand points to Done after the first addition and retires when the child taps it. Step opens the notebook and highlights the instruction Bolt is performing.

## Before and after at 390 × 844

| View                     | Before                                                        | After                                                                                        |
| ------------------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Choose a name            | [Name form](../screenshots/step-17a/390-normal/name.png)      | [Bolt’s naming sheet](../screenshots/step-17a-1/390-normal/name.png)                         |
| Edit the body            | [Workbench](../screenshots/step-17a/390-normal/workbench.png) | [Inside dance with the main plan folded](../screenshots/step-17a-1/390-normal/workbench.png) |
| Use or edit a made block | [Plan](../screenshots/step-17a/390-normal/plan.png)           | [Call tile and pencil chip](../screenshots/step-17a-1/390-normal/plan.png)                   |
| Watch a call             | [Playback](../screenshots/step-17a/390-normal/playback.png)   | [Open notebook during Step](../screenshots/step-17a-1/390-normal/playback.png)               |

The [360 × 640 Extra-large captures](../screenshots/step-17a-1/360-extra/) and [1280 × 800 desktop captures](../screenshots/step-17a-1/1280-normal/) show the same four states and the Python legend.

## Controls

| Mission              | Planning controls     | What Step shows                                          |
| -------------------- | --------------------- | -------------------------------------------------------- |
| 01 · Name the move   | Undo, GO, Step        | Enter the notebook and watch each of the three moves.    |
| 02 · Again!          | Undo, Guess, GO, Step | Watch the same block open at two switches.               |
| 03 · Block in a loop | Undo, Guess, GO, Step | Follow a call inside each pass of the repeat.            |
| 04 · Fix the feeder  | Undo, Guess, GO, Step | Inspect the repaired instruction in each of three calls. |

Each smaller practice mission uses its parent’s controls. During playback GO becomes Stop and Speed appears. All four missions support reset.

The Linux-font matrix also caught a horizontally scrolling tray label on desktop and a split Done label at 640 × 360 Extra-large. Both layouts now keep the labels together and visible.

The focused Factory run passed all 16 browser tests, including keyboard focus for a typed name, axe scans of the sheet, editor and playback, and the two-mission save and prediction journey.

## Verification

Two existing suite cases reached the 30-second scenario limit while scanning full regions with Linux fonts. The reading-budget suite now runs up to four missions per case, keeping all 12 layouts and word limits. Local contention also timed out several four-mission cases with three workers. The final full run uses one worker and a 120-second scenario allowance. The assertion deadlines remain in force. The dedicated wide-font run used the standard scenario timeout.

| Command                                                                                                    | Result                                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                               | Passed lint, type checking, all 538 unit tests and the production build.                                                                      |
| `pnpm test:python`                                                                                         | Passed. CPython matched all 48 language traces and all four Factory take-home programs.                                                       |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser --workers=1 --timeout=120000`                                   | All 407 passed in 1.1 hours, including the Linux-font viewport matrix, reading budgets, split-word checks, axe and reduced motion.            |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2` | All 107 passed in 8.2 minutes.                                                                                                                |
| `pnpm screenshots:step17a`                                                                                 | All five journeys passed. The capture run covered portrait phones with Normal and Extra-large text and a 1280 × 800 desktop with Linux fonts. |
| `pnpm format` and `pnpm format:check`                                                                      | Both passed before the report commit.                                                                                                         |

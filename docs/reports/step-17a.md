# Step 17A · Automation Factory

## 1. Summary

Children can give a sequence of moves a name, try it in their plan and reopen it to make a change. Each call uses the same definition. In GO, Step and Guess, Bolt opens his notebook on entry, lights the call and its current instruction, and closes the notebook on return. The map, four missions and four smaller practice jobs are available in development and Factory preview builds.

## 2. Phone screenshots

These are Chromium captures using the bundled Linux fonts. In the workbench picture the child has added two moves. They then return to the plan, reopen the definition and add the wave. The playback picture shows the call and the instruction it is performing.

| Stage                      | 390 × 844 Normal                                              | 360 × 640 Extra-large                                        | 390 × 844 Extra-large                                        |
| -------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Choose a name              | [Name](../screenshots/step-17a/390-normal/name.png)           | [Name](../screenshots/step-17a/360-extra/name.png)           | [Name](../screenshots/step-17a/390-extra/name.png)           |
| Build the body             | [Workbench](../screenshots/step-17a/390-normal/workbench.png) | [Workbench](../screenshots/step-17a/360-extra/workbench.png) | [Workbench](../screenshots/step-17a/390-extra/workbench.png) |
| My blocks and the plan     | [Plan](../screenshots/step-17a/390-normal/plan.png)           | [Plan](../screenshots/step-17a/360-extra/plan.png)           | [Plan](../screenshots/step-17a/390-extra/plan.png)           |
| Step inside a call         | [Playback](../screenshots/step-17a/390-normal/playback.png)   | [Playback](../screenshots/step-17a/360-extra/playback.png)   | [Playback](../screenshots/step-17a/390-extra/playback.png)   |
| Python definition and call | [Python](../screenshots/step-17a/390-normal/python.png)       | [Python](../screenshots/step-17a/360-extra/python.png)       | [Python](../screenshots/step-17a/390-extra/python.png)       |

## 3. Missions and reference solutions

In the table, actions separated by a comma run from left to right. The ramp's three passes use a single call tile inside a repeat.

| Mission              | What the child learns                             | Definition body                             | Main plan                                                    | Three-star size target | Smaller job                          |
| -------------------- | ------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------ | ---------------------: | ------------------------------------ |
| 01 · Name the move   | Name a chunk and start the conveyor               | `dance` = `move()`, `turn_left()`, `wave()` | `dance()`                                                    |                      4 | Turn and wave once, 3 blocks         |
| 02 · Again!          | Reuse a block on both sides of a corner           | `hop` = `move()`, `move()`, `pick_up()`     | `hop()`, `turn_right()`, `hop()`                             |                      6 | Collect one switch battery, 3 blocks |
| 03 · Block in a loop | Put a call inside a repeat to climb the ramp      | `step_up` = `move()`, `pick_up()`           | `for i in range(3):` with `step_up()` inside                 |                      4 | Two ramp lamps, 4 blocks             |
| 04 · Fix the feeder  | Change one definition to repair all three feeders | `feed` = `move()`, `pick_up()`              | `feed()`, `turn_right()`, `feed()`, `turn_right()`, `feed()` |                      7 | Two feeder uses, 5 blocks            |

The fourth starter has a wave in the grab slot. Each mission checks its board goal and its reuse lesson. For example, collecting all three ramp batteries by hand still leaves the notebook task to do. The first mission’s three raw moves would be shorter than its four-block solution. The ramp could also fit its target with an ordinary repeat. Requiring the named-block lesson for a clear makes those two star targets meaningful. The practice jobs use the existing easier-mission flow.

## 4. How stars count blocks

Count the blocks inside each definition once, then count each call tile wherever it appears. Naming the definition costs zero blocks. A repeat costs one block and its written body is counted once. In mission 03 the two actions, repeat tile and call tile total **four**, however many times the repeat runs. Solving, the size target and hint use retain their separate star rules.

## 5. Coaching

After two unsuccessful edited runs with the same kind of mistake, the child sees one explanation. It can be reopened from hints, supports read-aloud and costs no hint star.

| Mistake                     | What the game checks                                                              | What the child sees                                                                                            |
| --------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Wrong move inside the block | The call starts at the expected tile and heading, but its recorded actions differ | The definition and its uses light up together. In the feeder, all three call sites point back to the same fix. |
| Wrong number of uses        | The calls match up to the missing or extra use                                    | Numbered starts show where Bolt used the block and where a use was expected.                                   |
| Used in the wrong place     | A call starts on a different tile or with a different heading                     | The board marks where that call actually started.                                                              |

## 6. Region and preview switch

Clear the Grove boss in development to enter the fourth island. The conveyor leads past four machine stops to Glitch's control room. Repaired machines move, with a still version under reduced motion. The map uses the shared HUD and dock. Each mission card illustrates the block's body and use count. The first card introduces the idea with a separate, replayable practice demonstration.

Vite defines `VITE_FACTORY_PREVIEW` at build time. It is on for the development server, test mode and `vite build --mode factory-preview`. A standard production build keeps the locked island teaser and omits the Factory map and mission chunks. The release browser test seeds a real Grove clear and checks the lock. The preview test clears the gate, downloads `bolt_factory.py`, solves the first mission and opens the second.

## 7. Commands and results

| Check                                                                                                      | Result                                                                                                                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                               | Lint, type checking, all 536 unit tests and the production build passed.                                                                                                                                                                     |
| `pnpm test:python`                                                                                         | 48 CPython corpus traces, 99 Grove world traces and all four Factory take-home action and pose comparisons passed.                                                                                                                           |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser`                                                                | 368 passed in 20.3 minutes using three workers and a 90-second scenario limit. Three integration cases added after collection also passed in focused Linux-font runs: the preview gate and save, the Python editor, and the production lock. |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2` | 89 passed in 4.2 minutes with the regular scenario limit.                                                                                                                                                                                    |
| `pnpm screenshots:step17a`                                                                                 | Four capture journeys passed. Fifteen screenshots and the downloadable Python file were generated. The manual Evidence workflow uploads them in the factory-notebook artifact.                                                               |
| Ordinary Vite build and `--mode factory-preview`                                                           | Both built. The release asset directory contained no Factory map or level chunk. The preview contained both.                                                                                                                                 |
| Four-times CPU throttling                                                                                  | Chromium sampled the running notebook at 51.6 fps in the Linux-font suite. The threshold is 30 fps.                                                                                                                                          |
| Downloaded Python program                                                                                  | All four missions solved in text mode. A recording turtle backend exercised 28 drawn poses at 15 distinct positions across the four missions.                                                                                                |
| `pnpm format`                                                                                              | Ran before committing this report. The repository formatting check also passed.                                                                                                                                                              |

The block property test generates 160 round trips with calls under repeat, if and while and inside other definitions. Browser checks exercise tap-only naming and editing, disabled self-calls, Python recursion feedback, source-line selection, and playback. The notebook matrix uses six viewport sizes at Normal and Extra-large, with reduced motion, plus split-word and accessibility checks.

## 8. Deviations and verification limits

On phones, opening Python temporarily uses the editing tray's space so the definition and its call are readable together. The board and GO stay visible. The native macOS Tk window stalled while opening its display. Turtle verification therefore used a recording backend. Actual desktop turtle window appearance and physical-phone frame rate remain unverified.

## 9. Open questions

None for 17A. Parameters and the public region release belong to 17B.

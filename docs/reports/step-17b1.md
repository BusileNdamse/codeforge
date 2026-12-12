# Step 17B.1 · Factory tidy-up

## Win screen

Map and Skip used to sit over the title. They now share their own row above it. The row keeps its height when narration finishes and Skip disappears. Next keeps initial focus. On short landscape screens Bolt and his line occupy their own column, so the action buttons do not reduce his visible height below 140 px. The regression check holds narration open and measures the title against both controls for each of the 52 campaign wins at six viewport sizes and two text sizes, including landscape.

| Factory boss win       | Before                                            | After                                           |
| ---------------------- | ------------------------------------------------- | ----------------------------------------------- |
| 390 × 844, Normal      | [Before](../screenshots/step-17b1/before-390.png) | [After](../screenshots/step-17b1/after-390.png) |
| 360 × 640, Extra-large | [Before](../screenshots/step-17b1/before-360.png) | [After](../screenshots/step-17b1/after-360.png) |

## Boss practice

**Walk twice · 4 blocks.** Bolt must reach the belt end using two calls to the same routine. The repeat must use the number supplied at each call.

```python
def walk(steps):
    for i in range(steps):
        move()
walk(1)
walk(2)
```

**Walk and inspect · 6 blocks.** After part 1 the child can return directly to their plan or choose **Try part 2**. The same program must succeed on a switch with a battery and on an empty switch. The check must happen inside a second routine called after the walk.

```python
def walk(steps):
    for i in range(steps):
        move()
def inspect():
    if on_battery():
        pick_up()
walk(2)
inspect()
```

## Practice-size audit

Counts include the written commands, loops, decisions and calls. Definition headers and slots are free.

| Factory mission               | Campaign | Previous practice | New practice | Blocks fewer than campaign |
| ----------------------------- | -------: | ----------------: | -----------: | -------------------------: |
| 01 · Name the move            |        4 |                 3 |            2 |                          2 |
| 02 · Again!                   |        6 |                 3 |            3 |                          3 |
| 03 · Block in a loop          |        4 |                 4 |            2 |                          2 |
| 04 · Fix the feeder           |        7 |                 5 |            5 |                          2 |
| 05 · Two blocks               |       10 |                 8 |            8 |                          2 |
| 06 · Switch stations          |        7 |                 5 |            5 |                          2 |
| 07 · A block that decides     |        7 |                 6 |            5 |                          2 |
| 08 · Fix the dispatch         |        7 |                 6 |            4 |                          3 |
| 09 · A block that keeps going |        6 |                 4 |            4 |                          2 |
| 10 · A number slot            |        4 |                 4 |            2 |                          2 |
| 11 · Different numbers        |        8 |                 6 |            6 |                          2 |
| 12 · Fix the number           |        6 |                 4 |            4 |                          2 |
| Boss · Restart the factory    |       11 |                11 |        4 / 6 |                      7 / 5 |

Six practices needed changes. In 01 the child names a wave. In 03 they build one climbing step before the campaign puts it in a loop. In 07 the check-and-collect routine has two stops. In 08 they repair the order of rolling and collecting a battery. In 10 they name and call one move before the campaign adds a number slot. The number-slot maintenance job still requires a slot-controlled repeat. All 14 practice references pass the notebook checks, and executing the same movements without the required routines fails.

## Map greeting

**Greet Bolt** replaces **Hello** on Bolt’s tappable portrait. It names the action that plays a gesture and chirp, and uses the player’s robot name. The returning-player greeting still reads “You’re back!”

## Local verification

| Command                                                                                                                     | Result                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check`                                                                                                                | Lint, TypeScript, 572 unit tests and the production builds passed.                                                                         |
| `pnpm test:python`                                                                                                          | CPython matched 49 language traces, 16 Factory worlds, the wrong-number starter and 99 Grove traces.                                       |
| Focused Linux-font Chromium checks                                                                                          | Seven passed, covering the optional boss practice journey, the map greeting, the production boss win and all four regions’ title matrices. |
| Linux-font landscape regression run                                                                                         | 13 passed, including complete Lab, Canyon and Grove journeys at 640 × 360 and 844 × 390 in both text sizes.                                |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser --workers=2 --timeout=120000`                                                    | All 439 passed in 24.7 minutes.                                                                                                            |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2 --timeout=120000` | All 122 passed in 4.1 minutes.                                                                                                             |
| `pnpm format`                                                                                                               | Ran before committing.                                                                                                                     |

An early run timed out waiting for narration during the existing save-retry test. It passed on rerun. A separate 640 × 360 check measured Bolt at 125–132 px before the landscape correction. The final full run passed both checks on the first attempt.

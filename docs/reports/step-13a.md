# Step 13A · Sensor Grove foundations

## 1. Summary

Sensor Grove has four playable missions behind the preview gate. The first asks the child to find one safe route across two worlds. The next three require an eye check. A program that succeeds in only one world earns no mission reward. The child can see the world where the plan stopped, change a block and try again.

Work started from main at `d4f19fd` on `step/13a-grove`. The commits are local.

## 2. World variants

Existing single-world levels keep their original `world`. Authors can instead supply an ordered `variants` array containing one to four world definitions. Each entry passes the same validation as a single world, including rectangular maps, a safe starting position and attainable goal coordinates. The first variant provides the initial board.

GO runs the same prepared program from a fresh start in every world. The runner retains the outcome for each world and the one-based number of the first failure. The playback ends there. For a successful run, the total action count includes all worlds and the size score counts the program once.

Before running, tap a numbered world to inspect its board and goal checklist. During playback, the strip follows the active world. A green tick and sound mark a solved world, with a 650 ms transition at normal speed. On failure, the board stays at the stopping position and the live status names the world and remaining goal beside Bolt’s reaction.

| During the transition                                                                         | After the shortcut fails in world 2                                                             |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![World 1 ticked while the program is still playing](../screenshots/step-13a/world-strip.png) | ![World 2 showing the hole and the remaining reach goal](../screenshots/step-13a/world-two.png) |

Both screenshots are 390 × 844. The game saves one attempt for the complete run. An unsuccessful variant run includes `failedWorld` in the attempt, the results JSON and the attempts CSV. The selected player’s WhatsApp summary includes “Stopped in world 2”, for example. Mastery retains the most recent failed world for each mission in `lastFailedWorld`. Older attempts can omit the field.

## 3. Condition blocks

Tap a condition header to choose an eye check. The picker pairs each label with an icon. It offers **path is clear**, **on a battery**, **on a crate**, **carrying a crate** and **at the goal**. Where the mission permits negation, the **not** button toggles it. The branch controls let a child add blocks inside either arm or immediately after the condition without dragging. The new controls have 48 px minimum touch targets.

An action, a repeat header, an `if` header, an `else` header and a `while` header each count as one block. The sensor and its `not` toggle are part of the header. This matches the runner’s Python scoring. Source maps connect the checker, block highlight and numbered Python lines, including commands inside either branch. The property test generates 200 nested repeat/if/while examples with different sensors and negations and checks a full round trip.

![An if/else inside a repeat, with the generated Python beside the blocks](../screenshots/step-13a/condition-python.png)

The plan shown above generates this Python:

```python
for i in range(3):
    if path_clear():
        move()
    else:
        turn_right()
```

Level authors unlock `if`, `ifElse`, `not` and `while` through `conditionBlocks`. Grove-02 introduces `if` and Grove-03 introduces `if / else`. Negation and while are implemented and tested for later missions.

## 4. Infinite loops

The interpreter tracks whether a while loop is executing, including inside a nested block. If the loop exhausts the world’s action budget or the interpreter’s step budget, Bolt’s reaction appears with **“Bolt would keep going forever. Check when the while should stop.”** A loop that stops too early shows the remaining goal. Tests cover both budgets, an early exit and an unrelated action-budget failure after a while has already finished.

## 5. Glitch condition bugs

| Bug kind                  | What the child can repair                                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Wrong sensor              | Tap the header and choose a different eye check. Grove-04 replaces a crate check with a battery check.                              |
| Missing or extra not      | Toggle **not** in the picker. A browser fixture repairs a while that stops before it moves.                                         |
| Swapped branches          | Choose **Swap the branches**. The editor moves both complete bodies together.                                                       |
| Wrong while stopping rule | Replace the sensor or toggle **not**. A browser fixture lets the starter exhaust its budget and then repairs it through the picker. |

Watching Glitch’s unchanged plan does not advance the hint, easier-mission or mastery failure counts. It can still appear in the parent’s attempt history. Two unsuccessful edited runs prompt the next hint. Three offer the shorter practice puzzle. Practice preserves the campaign plan.

## 6. First four levels

Each level has two worlds. All coordinates below are zero-based. A turn counts as its own block.

| Level                      | What changes between worlds                                                                                                       | What a memorised plan gets wrong                                                                      | Full / practice blocks |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------: |
| **grove-01 · Two paths**   | The upper route from (1, 1) to (3, 1) has floor in world 1 and a hole in world 2. The lower route is clear in both.               | Two moves straight ahead succeed in world 1 and fall into the hole in world 2.                        |                  7 / 2 |
| **grove-02 · Eye open**    | After one step there is a battery in world 1, with a hole beyond it. World 2 has empty floor and a hand sign one tile farther on. | Always picking up works in world 1. In world 2, it tries to pick up empty floor.                      |                  5 / 3 |
| **grove-03 · Fork**        | From an east-facing junction, the open branch bends north in world 1 and south in world 2.                                        | Turning left and moving reaches the first glow and bumps a wall in the second world.                  |                  7 / 2 |
| **grove-04 · Fix the eye** | The empty path comes first and the battery path second. Glitch checks for a crate.                                                | The starter reaches the first hand sign. In world 2 it overlooks the battery and steps into the hole. |                  5 / 3 |

The new ideas are checking both worlds, using an `if`, using an `else`, and repairing a sensor choice. The largest increase is 5 to 7 blocks, or 40%. The shorter puzzles use one world and smaller reference plans. Grove-04 practice keeps the sensor swap.

**Two paths**

```python
turn_right()
move()
turn_left()
move()
move()
turn_left()
move()
```

**Eye open and Fix the eye** share a reference plan. In the battery world, collection completes the mission immediately. In the empty world, the check skips pickup and Bolt continues to the sign.

```python
move()
if on_battery():
    pick_up()
move()
wave()
```

**Fork**

```python
turn_left()
if path_clear():
    move()
else:
    turn_right()
    turn_right()
    move()
```

The content tests also explore the pairs of board states reachable by giving both worlds the same actions, merging equivalent states and preserving a world’s success once earned. They cover backtracking and trying extra actions after one world is solved. None of the three sensor missions admits a shared sensor-free action sequence.

## 7. Python take-home and compatibility

**Take home bolt_grove.py** on the Grove map downloads one editable script with all four plans and eight worlds. Run `python3 bolt_grove.py` for turtle graphics or `python3 bolt_grove.py --text` for the terminal. For a single board, add `--level grove-03 --world 2`. It uses the Python standard library.

CPython compiled the generated file and solved all eight reference worlds in text mode. For 24 Grove executions, the check compared sensor answers, action order, robot coordinates, direction and terminal outcome against the TypeScript runner. These covered the reference plans, the mistaken plans and additional while/not programs. The original 47 language traces and both earlier boss exports also passed.

## 8. Region shell and flag

The third sky island opens after the Loop Canyon boss in development, test and preview mode. The map has 13 numbered stops. The first four open in sequence and the other nine are marked “Coming later.” The island uses local SVG trees and the missions reuse the glasshouse scenery.

Build a preview with `pnpm --filter @codeforge/game exec vite build --mode preview`. The ordinary production build leaves an uncharted island on the sky map and omits the Grove screen, content pack and Python kit from its assets. Tests cover a preview player short of the canyon boss and a production player who has already solved it.

## 9. Checklist and reward card

A completed goal has a filled green chip, dark tick and “Done” text for screen readers. The reward list wraps whole star-and-label pairs. All four screenshots below use the lab generator at 390 × 844. The reward pair uses Extra-large text.

|              | Before                                                                            | After                                                                                         |
| ------------ | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| One goal met | ![Earlier goal treatment](../screenshots/step-12-2/mid-run.png)                   | ![Filled chip around the completed battery goal](../screenshots/step-13a/checklist-after.png) |
| Reward       | ![Earlier wrapping in the star explanation](../screenshots/step-12-2/success.png) | ![Stars and their labels wrap together](../screenshots/step-13a/reward-after.png)             |

## 10. Commands and results

| Command                                                                                                                                  | Result                                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `git fetch origin main` and `git merge --ff-only origin/main`                                                                            | Local main was current at `d4f19fd`. Created `step/13a-grove` from that commit.                                                      |
| `python3 tooling/translations.py export`                                                                                                 | Regenerated the English, Afrikaans and isiXhosa kits with P2 Grove gameplay and P3 grown-up reporting.                               |
| `pnpm check`                                                                                                                             | Lint, type checking, 455 unit tests and the production build passed.                                                                 |
| `pnpm test:python`                                                                                                                       | 47 existing language traces, 24 Grove comparisons, all eight take-home reference worlds and both existing boss export checks passed. |
| `CODEFORGE_GROVE_EVIDENCE=1 pnpm test:browser`                                                                                           | 171 passed in 6.6 minutes, including production gating, preview progression, the viewport matrix and axe.                            |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test reach.spec.ts region.spec.ts grove.spec.ts --project=isolated` | 41 passed, including the full Grove viewport matrix with forced wide fonts.                                                          |
| `pnpm --filter @codeforge/game exec vite build --outDir .turbo/grove-production-check`                                                   | Built successfully. Inspected the emitted assets and confirmed the preview pack and take-home code were absent.                      |
| `python3 evidence/step-13a/bolt_grove.py --level grove-03 --world 2 --text`                                                              | The file downloaded by Chromium solved the south fork.                                                                               |
| `pnpm format:check` and `git diff main --check`                                                                                          | Formatting and whitespace checks passed.                                                                                             |

The Grove viewport matrix uses 360 × 640, 640 × 360, 390 × 844, 844 × 390, 1280 × 800 and 800 × 1280, each at Normal and Extra-large. Four missions per configuration gives **48 mission completions and 96 successful world runs** per pass. Each completion checks that the reward and the focused Next button are fully inside the viewport. The new accessibility check covers the map, the stopped second world and a nested if/else with the Python view open.

## 11. Deviations and verification limits

Grove-01 permits the sensor-free detour requested in the brief. Each optional practice puzzle uses one world so the child can rehearse the same idea with two or three blocks. All four campaign missions require both worlds. In Eye open, the empty world ends at a hand sign one step beyond the battery check. This gives the child a visible goal there and prevents a plan that always picks up from passing both worlds.

The touchscreen checks used Chromium at simulated phone sizes. The Python verification ran headlessly. The graphical turtle window and a physical phone were not part of the automated run.

Two development-server viewport checks returned to the map during live edits. The final matrix uses a static preview build. The separate Glitch fixtures exercise later unlocks through the development server.

## 12. Open questions

There are no outstanding decisions for the first four missions. The later stops, including the first playable negation and while lessons, belong to 13B.

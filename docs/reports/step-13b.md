# Step 13B · Sensor Grove release

## 1. Summary

All 13 Sensor Grove missions are playable from the production sky map after the Loop Canyon boss. The same plan must finish safely in every mission world. There are 32 campaign boards and one fixed, previously unseen boss board. Solving the three required boss boards restores the grove. The extra board has its own star.

The release was developed locally on `step/13b-grove` from updated main at `7b42011`. No runtime dependencies were added.

## 2. Design corrections

| Mission     | In 13A                                                                                                        | In 13B                                                                                                                                                                  |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Eye open    | One world finished as soon as Bolt collected a battery beside a hole. The other asked Bolt to wave at a sign. | Both worlds ask Bolt to reach the same glow and collect every battery. The path is three steps long. The battery is on the first step in world 1 and absent in world 2. |
| Fix the eye | The empty sign path came first and the battery beside the hole came second. Glitch checked for a crate.       | Both worlds use the new three-step path and shared checklist, with the empty path first. Swapping the crate sensor for the battery sensor fixes the plan.               |

The collection chip starts checked when there are no batteries. Always picking up stops Bolt on empty floor. Never picking up leaves a battery behind. Automated tests compare the complete goal arrays, including coordinates, and run each reference to its final block. A regression test sends Bolt past an already-met glow and verifies that the last, unsafe move still fails. Single-world Lab and Canyon missions retain their original completion behaviour.

Condition headers now read “if path is clear … else” and “while not at the goal”. The desktop Code toggle and Python label sit together. Numbered code lines retain their source indentation, including `else:`.

![Nested repeat and if/else with left-aligned, indented Python](../screenshots/step-13b/condition-python.png)

## 3. Missions and reference solutions

The block count includes each control header and each action. A sensor or its negation belongs to its header. All 13 memorised examples pass their first board and fail their second. The content tests also search shared sensor-free action sequences for missions 02 through the boss, including backtracking.

| Mission                | Worlds and what changes                          | New idea                          | Memorised plan defeated                          | Blocks |
| ---------------------- | ------------------------------------------------ | --------------------------------- | ------------------------------------------------ | -----: |
| Two paths              | 2 · hole on the upper path in world 2            | Test two worlds                   | Move straight across the upper path              |      7 |
| Eye open               | 2 · battery present, then absent                 | `if`                              | Always pick up on step 1                         |      5 |
| Fork                   | 2 · opening north or south                       | `else`                            | Always turn left and move                        |      7 |
| Fix the eye            | 2 · empty path, then battery                     | Repair a sensor                   | Walk to the glow without collecting              |      5 |
| Decide again and again | 3 · batteries at steps 1/3, 2/4 or 1/4           | Check inside a repeat             | Pick up only at steps 1 and 3                    |      4 |
| Not                    | 3 · a four-step path bends after 2, 1 or 3 steps | Negate a check                    | Always turn after two steps                      |      4 |
| Fix the branches       | 2 · forward or right leads to the glow           | Repair swapped branches           | Always move forward                              |      5 |
| While                  | 3 · glow is 2, 5 or 7 steps away                 | Check before each iteration       | Repeat two moves and wave                        |      3 |
| Look as you go         | 3 · distance and battery positions vary          | Check for items inside a while    | Pick up once after the first step                |      4 |
| Fix the stopping rule  | 2 · battery and sign are 2 or 4 steps away       | Repair a while that stops early   | Walk twice, pick up and wave                     |      4 |
| Follow the path        | 3 · an elbow, a U and a winding return path      | Follow clear floor until the glow | Go straight twice, turn right and move           |      5 |
| Crate run              | 2 · crate at step 1 or 3, pad at step 3 or 5     | Use two different stopping rules  | Pick up at step 1 and drop at step 3             |      6 |
| The shifting grove     | 3 + 1 · paths, batteries and crate position vary | Try a rule in an unseen world     | Fix the pickup and right turn to the first route |     10 |

Every non-boss increase is within 50%. The four-stage hint sequence starts with a short nudge, then shows where the run stopped, offers a small example and can supply a first block. After two edited failures the hint control pulses. After three, the child can try a shorter single-world puzzle and return to their original plan. Watching an unchanged Glitch starter does not advance either count.

**grove-01**

```python
turn_right()
move()
turn_left()
move()
move()
turn_left()
move()
```

**grove-02, grove-04**

```python
move()
if on_battery():
    pick_up()
move()
move()
```

**grove-03**

```python
turn_left()
if path_clear():
    move()
else:
    turn_right()
    turn_right()
    move()
```

**grove-05**

```python
for i in range(4):
    move()
    if on_battery():
        pick_up()
```

**grove-06**

```python
for i in range(4):
    if not path_clear():
        turn_right()
    move()
```

**grove-07**

```python
if path_clear():
    move()
else:
    turn_right()
    move()
```

**grove-08**

```python
while not at_goal():
    move()
wave()
```

**grove-09**

```python
while not at_goal():
    move()
    if on_battery():
        pick_up()
```

**grove-10**

```python
while not at_goal():
    move()
pick_up()
wave()
```

**grove-11**

```python
while not at_goal():
    if path_clear():
        move()
    else:
        turn_right()
```

**grove-12**

```python
while not on_crate():
    move()
pick_up()
while not at_goal():
    move()
drop()
```

**grove-boss**

```python
while not at_goal():
    if path_clear():
        move()
    else:
        turn_right()
    if on_battery():
        pick_up()
    if on_crate():
        pick_up()
drop()
```

## 4. The boss and its extra world

All three campaign boards put a crate under Bolt after its first step. The extra board moves it to step three and changes the path. The reference uses the eye to locate the crate and batteries on all four boards. A second tested program picks up immediately after step one, then follows the path and collects batteries. It clears the three campaign boards and stops on empty floor in the extra grove.

The game runs the child’s submitted program on that fourth board. Bolt plays the resulting route, with a direct “Show the result” control and an immediate result for reduced motion. A successful attempt saves **Works in a new grove** on the boss bed. Missing it keeps the campaign win, wallet rewards and mastery. Replaying later can earn the star or keep a previously earned one.

| Bonus earned                                                                           | Extra world missed                                                                                           |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| ![The unseen board with the earned bonus star](../screenshots/step-13b/bonus-star.png) | ![Bolt shows the missed board and confirms the three campaign wins](../screenshots/step-13b/unseen-miss.png) |

## 5. Story and repairs

Glitch tangled the grove and the paths change between visits. The opening gives Bolt an Eye Sensor. Skipping also installs it. The lens appears in the shared portrait and board-sprite drawing and stays with the player. Each repaired bed grows flowers and lights its lamp. The ending gives Bolt the line “I can look before I move” and points across the water toward the Automation Factory.

| Eye Sensor upgrade                                                   | Repaired beds                                                                              | Ending                                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| ![Bolt receives the Eye Sensor](../screenshots/step-13b/opening.png) | ![Blooming beds and their lit lamps on the map](../screenshots/step-13b/repaired-beds.png) | ![Bolt in the restored grove](../screenshots/step-13b/ending.png) |

## 6. Learning

The Sensing card reads **“Memorising a path is like remembering only your examples. AI builders test a rule on examples the computer has never seen.”** The brain records Grove progress. The learned cards explain decisions and checking again. The new BKT tags are `condition.branch` and `loop.while`. Existing saved players receive the missing initial mastery entries. Each tag has two maintenance boards using the existing spaced-review schedule. The chapter reflection asks how the mission felt and whether choosing a sensor, knowing when to stop, or testing another world was tricky.

| Form | If/else question and answer                                                             | While question and answer                                                 |
| ---- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A    | The path is blocked. The clear arm moves and the other arm turns right. **Turn right.** | Bolt moves while away from the glow. **Stop on reaching the glow.**       |
| B    | The tile is empty. The battery arm waves and the other arm moves. **Move.**             | Bolt moves while there is no battery here. **Stop on finding a battery.** |

Each new quiz records eight answers. Old six-answer results keep their original denominator. Grown-ups can see finished Grove missions, the new mastery rows and what children practise with `if/else`, `while` and unfamiliar worlds.

## 7. Python take-home

**Take home bolt_grove.py** on the map downloads an editable standard-library script. It includes 13 functions and all 33 boards. Run `python3 bolt_grove.py` for turtle, or `python3 bolt_grove.py --level grove-boss --world 4 --text` for the unseen board in the terminal. The same file also accepts `--trace` for comparison.

All 33 reference runs completed in CPython. The checker compared 99 Grove executions against the TypeScript runner, covering each reference, its memorised plan and an extra sensor program in each world. It compared query answers, action order, robot position and facing, and final outcome. The 47 earlier language traces and both earlier boss exports are still covered.

## 8. Production and languages

The production build includes Sensor Grove as a lazy-loaded region. A child who has yet to finish Loop Canyon sees a locked island with its unlock instruction. An existing canyon-boss save can enter immediately. On the first visit only the first bed is playable; the next bed opens with each win.

Grove gameplay and learned content are P2. Grown-up reporting is P3. The core quiz is available from the opening, so its questions use P1. Language eligibility expands from P1 to the Canyon subset of P2 after the lab boss, then all of P2 after the canyon boss. Grown-up messages can fall back to English.

## 9. Commands and results

| Command                                                                                                                                  | Result                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `git fetch origin main` and `git merge --ff-only origin/main`                                                                            | Local main was current at `7b42011`. Created `step/13b-grove` from that merge of 13A.                                                   |
| `python3 tooling/translations.py export`                                                                                                 | Regenerated the three translator kits and regional language eligibility.                                                                |
| `pnpm check`                                                                                                                             | Lint, type checks, 480 unit tests and the production build passed.                                                                      |
| `pnpm test:python`                                                                                                                       | 47 language traces and 99 Grove traces matched CPython. All 33 Grove reference runs and both earlier boss export checks passed.         |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test grove.spec.ts reach.spec.ts region.spec.ts --project=isolated` | 42 passed in 1.6 minutes, including all 13 Grove missions at every viewport and both text sizes.                                        |
| `CODEFORGE_GROVE_RELEASE_EVIDENCE=1 pnpm test:browser`                                                                                   | 172 passed in 6.6 minutes. Production gating, both quiz forms, both boss outcomes, the full viewport walkthrough and axe checks passed. |
| `pnpm format:check` and `git diff main --check`                                                                                          | Formatting and whitespace checks passed.                                                                                                |

An earlier full-suite pass caught a phone layout regression in the original Canyon Python rows. The Grove wrapping rules are now scoped to Grove. That pass also identified expectations tied to the previous six-question quiz, ten mastery tags and two-region coverage file. The updated tests exercise all eight questions, both new mastery rows and the separate Canyon translation requirement. Historical six-answer quiz exports still have their own regression check.

The viewport matrix plays all 13 missions at 360 × 640, 640 × 360, 390 × 844, 844 × 390, 1280 × 800 and 800 × 1280, each at Normal and Extra-large. That is 156 campaign completions per matrix pass. It checks reward visibility and Next-button focus, unlocks and all 13 lit beds. The 390 × 844 walkthrough also tests the fourth world with two different programs. The ending contrast check pauses its animation at 0%, 25%, 50% and 75%.

## 10. Deviations and verification limits

Grove-01 retains its deliberately sensor-free detour. In Grove-08 Bolt waves at the destination, which shows where the while stopped. In Grove-10 Bolt picks up a battery and waves at the sign after repairing the stopping rule. These familiar actions keep the progression within the block-growth limit. The bonus is stored separately from the standard three efficiency/hint stars.

Phone layout and accessibility checks used Chromium with simulated viewports and fonts. The standalone Python checks ran in text and trace modes. A physical Android playtest and the graphical turtle window remain unverified.

## 11. Open questions

No release decision is outstanding. In the next child playtest, can the child point to the moved crate and explain why checking the tile works in all four boss worlds?

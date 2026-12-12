# Step 17B · Automation Factory

## 1. Summary

Automation Factory now has 13 campaign missions, 13 easier versions and four maintenance jobs, two per concept. Three missions and the boss introduce or reuse a number slot. In the boss, one 11-block program clears two different switch layouts.

## 2. Number slots

Children can choose `steps`, `times` or `how_many`, or type their own name. Adding a slot supplies a starting value of one to existing calls, including calls inside other routines. A repeat can switch between its fixed count and the slot. Each call has its own 1–9 controls. The definition header and slot are free. Each call counts as one block.

The phone captures use Chromium with DejaVu fonts at 390 × 844.

[Add a slot](../screenshots/step-17b/add-slot.png) · [Repeat using steps](../screenshots/step-17b/repeat-slot.png) · [Plan with walk 3](../screenshots/step-17b/walk-three.png) · [Playback with steps = 3](../screenshots/step-17b/playback.png) · [Generated Python](../screenshots/step-17b/python.png)

After two edited failures of the same kind, a wrong argument shows the tiles walked and the tiles needed for that call. A fixed repeat in a parameterised block highlights the repeat chip when its notebook opens and marks the uses in the plan. Both follow the existing coaching and star rules.

## 3. Missions

The table lists the reference instructions in execution order within each definition or main loop. Each written action, decision, repeat and call counts once. Passing requires the physical goals and the notebook lesson in every world.

| Mission                               | Idea                                                       | Reference program                                                                                                                                                                              | Blocks | Star target | Practice blocks |
| ------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -----: | ----------: | --------------: |
| factory-01 · Name the move            | Name a sequence                                            | `def dance(): move() turn_left() wave()`<br>`dance()`                                                                                                                                          |      4 |           4 |               3 |
| factory-02 · Again!                   | Reuse a routine across a corner                            | `def hop(): move() move() pick_up()`<br>`hop()`<br>`turn_right()`<br>`hop()`                                                                                                                   |      6 |           6 |               3 |
| factory-03 · Block in a loop          | Call a routine inside a repeat                             | `def step_up(): move() pick_up()`<br>`for i in range(3): step_up()`                                                                                                                            |      4 |           4 |               4 |
| factory-04 · Fix the feeder           | Fix the shared definition                                  | `def feed(): move() pick_up()`<br>`feed()`<br>`turn_right()`<br>`feed()`<br>`turn_right()`<br>`feed()`                                                                                         |      7 |           7 |               5 |
| factory-05 · Two blocks               | Make and use two routines                                  | `def stair(): move() move() pick_up()`<br>`def turn_back(): turn_right() turn_right()`<br>`stair()`<br>`turn_back()`<br>`move()`<br>`move()`<br>`wave()`                                       |     10 |          10 |               8 |
| factory-06 · Switch stations          | Use one routine at three stations                          | `def collect(): move() pick_up()`<br>`collect()`<br>`turn_right()`<br>`collect()`<br>`turn_left()`<br>`collect()`                                                                              |      7 |           7 |               5 |
| factory-07 · A block that decides     | Put a decision inside a routine                            | `def inspect(): move() if on_battery(): pick_up()`<br>`inspect()`<br>`inspect()`<br>`inspect()`<br>`wave()`                                                                                    |      7 |           7 |               6 |
| factory-08 · Fix the dispatch         | Repair the order of two calls                              | `def load(): move() pick_up()`<br>`def unload(): move() drop()`<br>`load()`<br>`unload()`<br>`wave()`                                                                                          |      7 |           7 |               6 |
| factory-09 · A block that keeps going | Put a while loop inside a routine                          | `def patrol(): while path_clear(): move() pick_up()`<br>`patrol()`<br>`turn_right()`<br>`patrol()`                                                                                             |      6 |           6 |               4 |
| factory-10 · A number slot            | Bind a call argument to a repeat                           | `def walk(steps): for i in range(steps): move()`<br>`walk(3)`<br>`wave()`                                                                                                                      |      4 |           4 |               4 |
| factory-11 · Different numbers        | Change the distance at each call                           | `def walk(steps): for i in range(steps): move()`<br>`walk(2)`<br>`turn_right()`<br>`walk(4)`<br>`turn_right()`<br>`walk(1)`<br>`wave()`                                                        |      8 |           8 |               6 |
| factory-12 · Fix the number           | Repair the last argument                                   | `def walk(steps): for i in range(steps): move()`<br>`walk(2)`<br>`turn_right()`<br>`walk(3)`<br>`wave()`                                                                                       |      6 |           6 |               4 |
| factory-boss · Restart the factory    | Combine a parameter, a sensor decision and an outer repeat | `def walk(steps): for i in range(steps): move()`<br>`def inspect(): if on_battery(): pick_up()`<br>`for i in range(2): walk(2) inspect() turn_right()`<br>`walk(1)`<br>`inspect()`<br>`wave()` |     11 |          11 |              11 |

In mission 09, `move()` runs inside the while loop and `pick_up()` runs once after the path ends. The [authored missions](../../packages/content/src/factory-jobs.ts) include the indented references for missions 05 through the boss.

The boss reference in full

```python
def walk(steps):
    for i in range(steps):
        move()
def inspect():
    if on_battery():
        pick_up()
for i in range(2):
    walk(2)
    inspect()
    turn_right()
walk(1)
inspect()
wave()
```

Independent practice-board demos introduce two routines in mission 05, a decision inside a routine in 07 and a number slot in 10.

## 4. Story, repairs and tool arm

Glitch jams the assembly lines. Bolt teaches the machines routines, and solved stops light up and turn their conveyor wheels. The boss restarts the control room, Glitch flees and another island lights up. The first real Factory boss clear earns a back-mounted tool arm that opens during calls. Reduced motion keeps the celebration and machines in still poses.

[Opening](../screenshots/step-17b/opening.png) · [Repaired machines](../screenshots/step-17b/machines.png) · [Tool-arm upgrade](../screenshots/step-17b/tool-arm.png) · [Ending](../screenshots/step-17b/ending.png)

## 5. Learning

The Routines brain card reads “Apps, games and robots are built from small named parts that are used again and again. Fix one part and everything that uses it gets better.” The learned cards, review jobs and grown-up mastery table use `function.define` and `function.param`. The chapter reflection offers naming, number slots and repairing a routine as choices.

| Form | Routine question                                                 | Number-slot question                                                      |
| ---- | ---------------------------------------------------------------- | ------------------------------------------------------------------------- |
| A    | You fix hop. Which uses change? **Every use.**                   | Walk repeats Move using steps. How far does walk(3) go? **3 tiles.**      |
| B    | You add a wave inside roll. Where will Bolt wave? **Every use.** | Glide repeats Move using times. Which use moves four tiles? **glide(4).** |

New forms contain ten questions. Saved quizzes keep their recorded answers and denominators.

## 6. Release

The Grove boss opens the Factory island in the production build. Grown-ups can open Automation Factory through the multiplication gate. The shortcut grants access through earlier regions and retains the existing playtest export marker. A child still earns the tool arm by solving the Factory boss. Factory gameplay is P2, grown-up copy is P3, and reaching the Factory adds its messages to the language eligibility check. The download includes all 13 references in turtle and text modes.

## 7. Commands and results

| Local command                                                                                                               | Result                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                                                | Lint, type checking and production builds passed. All 570 unit tests across eight packages passed.                                                 |
| `pnpm test:python`                                                                                                          | CPython matched all 49 language traces, all 16 Factory campaign worlds, the wrong-number starter and 99 Grove traces. The take-home checks passed. |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser --workers=2 --timeout=120000`                                                    | All 430 Chromium tests passed in 30.5 minutes with zero failures.                                                                                  |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2 --timeout=120000` | 118 passed in 11.7 minutes.                                                                                                                        |
| `pnpm screenshots:step17b`                                                                                                  | Both Chromium journeys passed in 53.1 seconds. They produced the nine Linux-font phone captures linked above.                                      |
| `pnpm format`                                                                                                               | Formatted the branch before committing this report.                                                                                                |

The full run includes the grown-up mastery table with its two new concepts, both new quiz items in the pseudo-English layout journey, and the CSV importer’s coverage through Grove. All nine screenshot links resolve to 390 × 844 images under 200 kB each.

The Factory playback measured **60.0 fps** in Chromium under 4× CPU throttling (target 30 fps). The viewport checks exercise all 13 campaign missions and all 13 practice missions in six viewport sizes, each at Normal and Extra-large text.

## 8. Deviations

The easier boss keeps both named routines and the outer repeat, so it still uses 11 written blocks. The smaller 2 × 2 floor and shorter walk reduce the tracing task.

## 9. Open questions

None.

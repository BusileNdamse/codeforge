# Step 16 — Bolt comes alive

## 1. Summary

Bolt now greets returning players, reacts to taps and celebrates each mission with a dance and an optional high five. After two edited failures of the same kind in one mission, Bolt can show the child what happened on their board. The explanation is free to revisit from **Hint → Why didn't it work?** Choosing **Next hint** still uses the existing hint and star rules.

## 2. Bolt's personality

The map and garage portraits blink, stretch, look towards taps and wave. The mission renderer animates the equipped robot in place. A tap can produce a spin, giggle, bounce or shy wave. The tap cooldown is 1.15 seconds. Robot chirps use the existing voice volume and mute controls. The read-aloud setting continues to govern narration.

Mission order selects one of five dances. Bolt spins, jumps, does a robot dance, flips or waves. Bolt approaches the camera and offers a high five that the child can accept once or skip by pressing Next. Three-star clears and bosses get extra confetti. The first real Lab, Canyon and Grove boss clears reveal the power core, spring legs and sensing lens respectively. The renderer derives the upgrades from saved clears, including those achieved before this update.

The phone film shows the return greeting, idle movement, taps, the Lab boss win and the new core in the garage. It is a 12-second, 390×844 WebM with sound. The **Evidence** workflow uploads these files as **bolt-alive** when it runs. Run `pnpm screenshots:step16` to create the same files locally. [Watch the phone film](../../evidence/step-16/bolt.webm)

## 3–4. Mistake explanations and phone screenshots

Each capture uses a recorded unsuccessful program and the same renderer and classifier as the campaign. Coordinates, step counts and sensor observations come from the failed world. The gold outline marks the relevant tile. While the coaching picture is visible, its sentence also replaces the block's ordinary error caption and board announcement. The phone capture fixture supplies the first observation. The browser regression creates both observations through the actual editor and save store.

| Kind               | How Bolt detects it                                                                                | What the child sees at 390×844                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Wrong turn         | At the first differing action, Bolt turned the opposite way at the same tile as the authored turn. | A slow turn with left and right arrows on Bolt's hands. [Lab 05](../../evidence/step-16/turn.png)                         |
| Stopped short      | The run ended with a reachable unmet target still ahead.                                           | Numbered steps already taken and the remaining tiles. [Lab 03](../../evidence/step-16/short.png)                          |
| Went too far       | The recorded walk crossed the unmet target and ended beyond it.                                    | The numbered walk and the target Bolt passed. [Lab 08](../../evidence/step-16/long.png)                                   |
| Wall or board edge | The engine reported a blocked forward move.                                                        | Its step number, the blocked tile and a safe route from the last safe position. [Lab 03](../../evidence/step-16/wall.png) |
| Hole               | The engine reported a fall.                                                                        | The failed step and a route around the hole. [Lab 10](../../evidence/step-16/hole.png)                                    |
| Repeat count       | The active loop count differs from the corresponding loop in this world's successful trace.        | Numbered landings and outlined expected landings. [Canyon 01](../../evidence/step-16/repeatCount.png)                     |
| Repeat contents    | The actions diverged in a repeated chunk.                                                          | One chunk of the route with its block pictures alongside. [Canyon 03](../../evidence/step-16/repeatBody.png)              |
| Missed grab        | The trace missed the pickup or attempted the item action in the wrong state.                       | The item tile, hands and pickup symbol. [Lab 07](../../evidence/step-16/grab.png)                                         |
| Missed drop        | The trace missed the delivery or attempted to drop in the wrong state.                             | The highlighted delivery tile, hands and drop symbol. [Lab 11](../../evidence/step-16/drop.png)                           |
| If/else            | A recorded sensor check immediately preceded the divergent branch action in the failing world.     | The world number, eye, inspected tile and actual answer. [Grove 02](../../evidence/step-16/sensor.png)                    |
| While              | The decision at the divergent action came from a while condition.                                  | The failed world and what the eye saw when Bolt decided whether to continue. [Grove 08](../../evidence/step-16/while.png) |

An unchanged replay keeps the previous count. Authored Fix-it starters are excluded. Counts belong to the current player and mission, survive a reload and clear on success. A child can use a different successful solution without triggering an explanation.

## 5. Verification

| Command or measurement                                                                                                             | Result                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                                                       | Lint, type checks, 519 unit tests and the production build passed.                             |
| `pnpm test:python`                                                                                                                 | CPython matched 47 reference traces and 99 Grove world traces. The take-home programs passed.  |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser --workers=4`                                                                            | 281 passed in 14.6 minutes, including axe, animation-phase contrast, font and viewport checks. |
| Final focused `alive.spec.ts` with Linux fonts                                                                                     | 4 passed in 20.9 seconds, including the open-tab return and coaching cases.                    |
| `pnpm perf:step15b`                                                                                                                | 2 passed. All four maps and four illustrated screens measured 60.0 fps.                        |
| `CODEFORGE_LINUX_FONTS=1 CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --workers=2` | 46 passed in 3.2 minutes.                                                                      |
| `pnpm screenshots:step16`                                                                                                          | 12 passed. Eleven screenshots and a phone film.                                                |
| Phone frame rate, Chromium with 4× CPU throttling                                                                                  | All seven scenes measured 60.0 fps, including the boss dance and the high five.                |

The first standalone 4× board benchmark found a 66.6 ms frame on the Lab boss and a 50.1 ms frame on the Canyon boss when GO expanded the board. A Chromium trace showed terrain being rasterised again during the resize and the editor measuring its planning layout during playback. The board now reuses its terrain texture at comparable tile sizes, and the running plan follows the active block. `pnpm perf:step14c` then passed all 12 tests in 2.1 minutes. Across the Lab boss, Canyon boss and Grove 11 runs, the slowest frame was 16.8 ms.

`pnpm format`, `pnpm format:check` and `git diff --check main` passed before the report commit.

The layout matrix uses Normal and Extra-large text at 360×640, 390×844, 640×360, 844×390, 1280×800 and 800×1280. The small-phone coaching test also checks the picture's accessible name, tile numbers, plan and GO geometry, and the unchanged hint count. Reduced-motion and hidden-tab tests sample the actual portrait pixels.

## 6. Deviations and decisions

The return greeting uses 24 hours since the player's last recorded activity. It carries no reward or penalty. The video uses a locally seeded two-day absence and earlier Lab clears. Frame rates were measured in desktop Chromium under emulated phone conditions. Physical phone performance remains unmeasured.

## 7. Open questions

Does seeing Bolt's own hands and the numbered tiles help a child choose their next edit without asking an adult? A follow-up child playtest can answer that.

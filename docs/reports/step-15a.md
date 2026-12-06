# Step 15A · Illustrated menus

## 1. Summary

Players pick their own painted Bolt in a sky scene. Each map has a round HUD, a numbered Play button and a four-stop destination dock. The Lab keeps its cutaway. A railway climbs Loop Canyon to Glitch’s clock tower, and a garden path climbs Sensor Grove to a glasshouse. Progress appears on the stops. The regional maps each show seven words on the reference phone.

## 2. Inventory at 390 × 844

Captured on Chromium at Normal text size. The baseline used main at `bca9ffd`. Counts include visible words in headings, buttons and ordinary text. They exclude player nicknames, numerals, icons, machine identifiers, accessibility-only descriptions, closed disclosures and offscreen text. Suggested names on the new-player form count as choices. Both certificate counts include the text painted on the canvas once. The initial counter counted two repaints of that canvas, which the baseline image let us correct.

| Screen                            | Before | After 15A | After 15B |
| --------------------------------- | -----: | --------: | --------: |
| Title                             |     21 |        21 |         2 |
| First story opening               |     13 |        13 |        13 |
| Who’s playing?                    |      8 |         4 |         3 |
| New player                        |     26 |        22 |        22 |
| Sky map, three accessible islands |     32 |        10 |        10 |
| Awakening Lab                     |     42 |         7 |         7 |
| Loop Canyon                       |     31 |         7 |         7 |
| Sensor Grove                      |     87 |         7 |         7 |
| Expanded map menu                 |     49 |   Removed |   Removed |
| Bolt’s bay                        |     28 |        28 |        13 |
| Shop                              |     46 |        46 |        13 |
| Brain                             |     75 |        75 |         9 |
| Field notes                       |     55 |        55 |        11 |
| Settings, initial viewport        |     22 |        22 |        13 |
| Quiz, question one                |     26 |        26 |        16 |
| Feedback                          |     28 |        28 |        10 |
| Certificate                       |     30 |        30 |         3 |
| Story replay                      |     13 |        13 |        13 |
| Take-home download in context     |     55 |        39 |        13 |

The final column records the same destinations after Step 15B. Bay and Shop now open the same Paint tab. Settings includes visible native select values. The award keeps the full printable certificate in its download. [Step 15B reference images and budgets](step-15b.md)

Take-home was captured with the download visible in field notes before the change and in the expanded Settings disclosure afterward. The inventory covers the first visible viewport in the recorded state, so longer screens can have more text below it. [All 19 baseline screenshots](../screenshots/step-15a/before/)

## 3. Before and after

| Screen     | Before                                                              | After                                                             |
| ---------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Players    | ![Players before](../screenshots/step-15a/before/players.png)       | ![Players after](../screenshots/step-15a/after/players.png)       |
| New player | ![New player before](../screenshots/step-15a/before/new-player.png) | ![New player after](../screenshots/step-15a/after/new-player.png) |
| Lab        | ![Lab before](../screenshots/step-15a/before/lab-map.png)           | ![Lab after](../screenshots/step-15a/after/lab-map.png)           |
| Canyon     | ![Canyon before](../screenshots/step-15a/before/canyon-map.png)     | ![Canyon after](../screenshots/step-15a/after/canyon-map.png)     |
| Grove      | ![Grove before](../screenshots/step-15a/before/grove-map.png)       | ![Grove after](../screenshots/step-15a/after/grove-map.png)       |
| Sky map    | ![Sky map before](../screenshots/step-15a/before/sky-map.png)       | ![Sky map after](../screenshots/step-15a/after/sky-map.png)       |

## 4. Where the controls went

| Previous control                                           | Destination                                                                                               |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Continue / Replay a room                                   | **Play** and the next mission number. After all 13 missions are complete, Play 1 reopens the first card.  |
| Menu                                                       | The dock stays visible while the map scrolls.                                                             |
| Sky map / Travel to Loop Canyon                            | Round back arrow on each region map. The current island carries Bolt’s airship.                           |
| Back to the title                                          | **Settings → Title screen**. The sky map’s back arrow returns to the region just visited.                 |
| Bolt’s bay / Bolt’s brain                                  | **Bolt** and **Brain** in the dock. The wallet also opens the bay.                                        |
| Field notes / Certificate                                  | **Notes** or the stars chip opens field notes. The certificate remains there.                             |
| Switch player                                              | Equipped Bolt avatar in the HUD.                                                                          |
| Story                                                      | **Settings → Replay opening**.                                                                            |
| Take-home                                                  | **Settings → Take-home**. The Lab and Canyon downloads also remain with the earned field notes.           |
| Settings / Grown-up area / Feedback / development Workshop | **Settings** in the dock, with the secondary destinations inside.                                         |
| Maintenance                                                | Wrench beside Play when review is due. The sky map also marks the affected island.                        |
| Delete player                                              | Padlock in the player picker, multiplication gate, then hold and confirm. Rename is behind the same gate. |

## 5. Reading budget and accessibility

The 10-word limit includes dock labels, headings and Play. The picker uses 4 words, the three region maps use 7 each, and the sky map uses 10 with all playable islands unlocked. Locked islands show padlocks. Every mission stop exposes its number, mission name and state to assistive technology. All 13 stops can receive keyboard focus in mission order, including locked stops.

## 6. Commands and results

| Command                                                                                                             | Result                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check`                                                                                                        | Lint, type checks, 498 unit tests and the production build passed.                                                                                                                                   |
| `pnpm test:python`                                                                                                  | CPython matched all 47 traces. The take-home kit checks passed.                                                                                                                                      |
| `CI=1 pnpm test:browser --workers=3 --reporter=list`                                                                | 212 passed in 12.1 minutes, including offline restart, playtest access, maintenance, animation-phase contrast, axe and keyboard journeys.                                                            |
| `CI=1 CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --reporter=list` | 16 passed in 1.1 minutes. The map matrix includes six viewports, from 360 × 640 to desktop, with Normal and Extra-large text.                                                                        |
| `pnpm screenshots:step15a`                                                                                          | All 3 capture journeys passed. All six after images matched a fresh capture byte for byte. The largest of the 25 committed PNGs is 188,585 bytes.                                                    |
| `pnpm perf:step15a`                                                                                                 | At 390 × 844 and 4× CPU throttle, Lab 60.0 fps, Canyon 60.0 fps, Grove 60.0 fps and sky 60.0 fps. The test also confirmed paused animations on a hidden page and still markers under reduced motion. |
| `python3 tooling/translations.py export`                                                                            | Regenerated all three translator CSVs. Core controls are P1, later island labels P2, and profile management P3.                                                                                      |
| `pnpm format`, `pnpm format:check`, `git diff --check`                                                              | Passed before the report commit.                                                                                                                                                                     |

The Evidence workflow publishes the full after inventory, including per-screen word lists, in the `illustrated-menus` artifact.

## 7. Deviations

The expanded menu has no after screenshot because the dock replaced it. Frame rates were measured in desktop Chromium at 4× CPU throttling. Physical-phone frame rates remain unmeasured.

During verification the save-retry test sometimes interrupted session bookkeeping and advanced to the next mission. Its injected failure now targets the attempt write and checks focus on the retry control itself. The save and reward code did not require a change.

## 8. Open questions

None.

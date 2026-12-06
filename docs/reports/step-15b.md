# Step 15B · The rest of the sky-map menus

## 1. Summary

Play opens from Bolt’s floating lab. The player picker shows the crew’s equipped robots. Paint, Hats, Gadgets and Skills share one garage with a turntable and a wallet. The seven-node brain, sticker album and award let children explore their progress through pictures.

The title padlock leads to the multiplication gate for the selected player. The language icon offers eligible languages. Settings keeps the voice list, sound diagnostics, story replay and take-home files accessible through picture controls. Both quiz forms retain their questions, answer keys and scoring. The original PNG certificate remains available to download or share.

## 2. Inventory at 390 × 844

The middle column is the merged 15A reference. Counts cover the initial viewport at Normal text size. They include item names and visible select values, and exclude nicknames, numbers, closed disclosures and accessibility-only descriptions. The separate Bay budget omits item names, as requested. The earlier inventory counted the lettering on the visible certificate canvas. The 15B award displays its title and written date as HTML.

| Destination          | Before 15A | After 15A |          After 15B |
| -------------------- | ---------: | --------: | -----------------: |
| Title                |         21 |        21 |                  2 |
| First opening        |         13 |        13 |                 13 |
| Players              |          8 |         4 |                  3 |
| New player           |         26 |        22 |                 22 |
| Sky map              |         32 |        10 |                 10 |
| Awakening Lab        |         42 |         7 |                  7 |
| Loop Canyon          |         31 |         7 |                  7 |
| Sensor Grove         |         87 |         7 |                  7 |
| Expanded map menu    |         49 |   Removed |            Removed |
| Bolt’s bay           |         28 |        28 |                 13 |
| Shop                 |         46 |        46 | 13, same Paint tab |
| Brain                |         75 |        75 |                  9 |
| Field notes          |         55 |        55 |                 11 |
| Settings             |         22 |        22 |                 13 |
| Quiz, first question |         26 |        26 |                 16 |
| Feedback             |         28 |        28 |                 10 |
| Certificate          |         30 |        30 |                  3 |
| Story replay         |         13 |        13 |                 13 |
| Take-home, expanded  |         55 |        39 |                 13 |

Hats shows 12 words, Gadgets 13 and Skills 5. The first brain node opens a 16-word view, including the original nine-word board. [Updated 15A inventory](step-15a.md)

## 3. Phone screenshots

Each image opens at 390 × 844. The 29 committed PNGs are all under 300 kB. The 15A shop mixed the item categories. Its hat and gadget captures show the selected item preview.

| Destination           | Before                                                   | After                                                  |
| --------------------- | -------------------------------------------------------- | ------------------------------------------------------ |
| Title                 | [Before](../screenshots/step-15b/before/title.png)       | [After](../screenshots/step-15b/after/title.png)       |
| Players               | [Before](../screenshots/step-15b/before/players.png)     | [After](../screenshots/step-15b/after/players.png)     |
| Bay entrance          | [Before](../screenshots/step-15b/before/bay.png)         | [After](../screenshots/step-15b/after/bay.png)         |
| Paint                 | [Before](../screenshots/step-15b/before/paint.png)       | [After](../screenshots/step-15b/after/bay.png)         |
| Hats                  | [Before](../screenshots/step-15b/before/hats.png)        | [After](../screenshots/step-15b/after/hats.png)        |
| Gadgets               | [Before](../screenshots/step-15b/before/gadgets.png)     | [After](../screenshots/step-15b/after/gadgets.png)     |
| Skills                | [Before](../screenshots/step-15b/before/skills.png)      | [After](../screenshots/step-15b/after/skills.png)      |
| Purchase confirmation | [Before](../screenshots/step-15b/before/buy.png)         | [After](../screenshots/step-15b/after/buy.png)         |
| Brain                 | [Before](../screenshots/step-15b/before/brain.png)       | [After](../screenshots/step-15b/after/brain.png)       |
| Brain card            | [Before](../screenshots/step-15b/before/brain-card.png)  | [After](../screenshots/step-15b/after/brain-card.png)  |
| Field notes           | [Before](../screenshots/step-15b/before/notes.png)       | [After](../screenshots/step-15b/after/notes.png)       |
| Settings              | [Before](../screenshots/step-15b/before/settings.png)    | [After](../screenshots/step-15b/after/settings.png)    |
| Quiz                  | [Before](../screenshots/step-15b/before/quiz.png)        | [After](../screenshots/step-15b/after/quiz.png)        |
| Feedback              | [Before](../screenshots/step-15b/before/feedback.png)    | [After](../screenshots/step-15b/after/feedback.png)    |
| Certificate           | [Before](../screenshots/step-15b/before/certificate.png) | [After](../screenshots/step-15b/after/certificate.png) |

## 4. Reading budgets

| Screen                         | Visible words | Limit |
| ------------------------------ | ------------: | ----: |
| Title                          |             2 |     6 |
| Players                        |             3 |     4 |
| Garage, Paint / Hats / Gadgets |        5 each |    10 |
| Garage, Skills                 |             5 |    10 |
| Brain, before tapping          |             9 |    10 |
| Notes, before tapping          |            11 |    15 |
| Settings                       |            13 |    14 |
| Feedback                       |            10 |    12 |

| Quiz form                      |  Q1 |  Q2 |  Q3 |  Q4 |  Q5 |  Q6 |  Q7 |  Q8 |
| ------------------------------ | --: | --: | --: | --: | --: | --: | --: | --: |
| A, question and answer choices |  12 |  10 |  15 |  11 |   7 |  29 |  20 |  26 |
| B, question and answer choices |  12 |  10 |  15 |  11 |   7 |  29 |  19 |  27 |
| A, whole viewport              |  16 |  23 |  30 |  11 |  10 |  29 |  20 |  26 |
| B, whole viewport              |  16 |  23 |  30 |  11 |  10 |  29 |  19 |  27 |

The browser tests enforce the 30-word limit for both the question with its choices and the whole viewport. The title, players, garage, brain, notes, settings and feedback checks also exercise accessible names and layout at phone, landscape and desktop sizes. The robot-size check measures painted pixels in the canvas.

## 5. Commands and results

| Command                                                                                                             | Result                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check`                                                                                                        | Lint, TypeScript, all 498 unit tests and the production build passed.                                                                                                                                                                      |
| `CI=1 pnpm test:browser --workers=4 --reporter=list`                                                                | All 215 browser tests passed in 9.9 minutes, including accessibility, animation phases, offline and update flows, and the wide-font project.                                                                                               |
| `CI=1 CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test --project=wide-font --reporter=list` | All 17 dedicated wide-font tests passed in 1.1 minutes.                                                                                                                                                                                    |
| `pnpm test:python`                                                                                                  | CPython matched 47 traces plus 99 Grove-world traces. Take-home programs ran successfully.                                                                                                                                                 |
| `pnpm screenshots:step15b`                                                                                          | All three capture journeys passed.                                                                                                                                                                                                         |
| `pnpm perf:step15b`                                                                                                 | Both benchmarks passed. At 4× CPU throttling, the title, player picker, garage and certificate each reached 60.0 fps with their portraits animating. All four maps also reached 60.0 fps. The hidden-tab and reduced-motion checks passed. |
| `pnpm format`, `pnpm format:check`, `git diff --check`                                                              | Passed before the report commit.                                                                                                                                                                                                           |

## 6. Deviations

The old shop had a single catalogue, so its selected paint, hat and gadget previews provide the category baselines. Full-size captures and word lists are available in the Evidence workflow’s **illustrated-menus** artifact when it runs. The frame-rate measurements used desktop Chromium with CPU throttling. Physical handset performance was not measured.

## 7. Open questions

None.

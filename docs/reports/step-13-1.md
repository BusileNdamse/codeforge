# Step 13.1 playtest shortcut and layout fixes

## 1. Summary

The grown-up area can open Loop Canyon or Sensor Grove for one player on this device. A fresh tester can now visit either region, see its story and start its first mission. English titles, Grove bed cards and the Python beside the blocks have new layout checks. Work started from the 13B merge on `main` at `db93430` and is committed locally on `step/13.1-tidy`.

## 2. The shortcut

From a region map, open **Menu → Grown-up area**, answer the multiplication question, choose the player, then select a region under **Playtest: open a region**. The confirmation names both the region and the player. After confirming, enter the region from that player’s sky map.

| Choice       | Missions opened for access                     | What the player sees                                             |
| ------------ | ---------------------------------------------- | ---------------------------------------------------------------- |
| Loop Canyon  | All 13 Lab missions                            | The Canyon airship journey and the first Canyon stop             |
| Sensor Grove | All 13 Lab missions and all 13 Canyon missions | The Grove opening, the Eye Sensor introduction and the first bed |

The browser test confirms the access change while offline. All eight new shortcut messages are P3 in the English, Afrikaans and isiXhosa translator kits.

The selected region follows its usual mission-by-mission progression. The shortcut stores an access override on the profile. It creates no completed mission rows and awards no stars, credits, crystals or certificates. Unit tests compare earned progress, wallet, companion, mastery, reviews, reflections, attempts and quiz records before and after opening and undoing. Both IndexedDB and the in-memory fallback are covered.

**Undo shortcut and return to real progress** removes the override. The player keeps missions they actually solved. The profile’s historical `openedForPlaytest` marker survives undo, and each attempt made after first use carries its own marker. Earlier attempts retain their original provenance. JSON includes the profile and attempt markers, the attempts CSV marks each run, and the mastery CSV marks each row for that player. The WhatsApp summary marks the player and each affected attempt it includes.

| Confirmation                                                                                           | Selected player after opening Grove                                                                   | Exported WhatsApp text                                                                                                               |
| ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| ![Grown-up confirmation naming Bright Fox and Sensor Grove](../screenshots/step-13-1/confirmation.png) | ![Sensor Grove open for Bright Fox with the undo control](../screenshots/step-13-1/opened-player.png) | ![A WhatsApp summary marking Bright Fox and the grove-01 attempt as opened for playtest](../screenshots/step-13-1/export-marker.png) |

## 3. Headings before and after

At 390 px the Grove introduction split “before” across two lines. It now moves the whole word to the next line. English headings use `hyphens: none` and retain `overflow-wrap: anywhere` for a single word that exceeds the available width. Browser assertions cover the Lab, Canyon and Grove introductions, endings, maps and reward headings, plus the sky map.

| Merged 13B                                                                                                  | Step 13.1                                                                           |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Before with be- at the right edge and fore on the next line](../screenshots/step-13-1/heading-before.png) | ![After with before I step on one line](../screenshots/step-13-1/heading-after.png) |

## 4. Grove map before and after at 390 px

Previously the number, bed illustration and combined title/status label competed for space in a wrapping row. Each card now reserves a number column and an illustration on top, a full-width title beneath and a status at the bottom. Rows grow to fit the longest title. The walkthrough measures all 13 cards for equal heights, aligned elements and overflow at 360 and 390 px with Normal and Extra-large text.

| Merged 13B                                                                            | Step 13.1                                                                                                                    |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| ![Grove bed cards at 390 px before the grid](../screenshots/step-13-1/map-before.png) | ![Grove bed cards at 390 px with consistent number, bed, title and status positions](../screenshots/step-13-1/map-after.png) |

## 5. Python alignment before and after

The nested block containers used to move the line-number gutter and the start of the code. Every numbered row, including `else:`, now has a fixed number column and a common code origin. Python’s leading spaces supply the indentation. Block labels still show their nesting. On phones the numbered line sits below its block, and desktop places it alongside. The paired Python reveal uses the same two-column arrangement.

Tests measure the number and code edges to within one CSS pixel in Canyon nested repeats and Grove’s nested `while`, `if` and `else`. They include single- and double-digit line numbers.

| Merged 13B                                                                                                   | Step 13.1                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| ![Before with line numbers moving right at each nesting depth](../screenshots/step-13b/condition-python.png) | ![After with one line-number gutter and Python indentation from a common edge](../screenshots/step-13-1/python-after.png) |

## 6. Commands and results

| Command                                                                                                                                               | Result                                                                                                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `git fetch origin main` and `git merge --ff-only origin/main`                                                                                         | Confirmed the 13B merge at `db93430` before branching.                                                                                                                                |
| `python3 tooling/translations.py export`                                                                                                              | Regenerated all three kits. The eight new strings appear at P3 in each.                                                                                                               |
| `pnpm check`                                                                                                                                          | Lint, type checks, 482 unit tests and the production build passed.                                                                                                                    |
| `pnpm test:python`                                                                                                                                    | CPython matched all 47 language traces and 99 Grove world traces. Take-home script checks passed.                                                                                     |
| `CODEFORGE_TIDY_EVIDENCE=1 pnpm test:browser`                                                                                                         | 175 passed in 6.7 minutes, including both region stories, four export formats, undo, two-player isolation and the existing phone and accessibility tests.                             |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test grove.spec.ts reach.spec.ts region.spec.ts tidy.spec.ts --project=isolated` | 45 passed in 1.6 minutes, including the pseudo-locale overflow check, the full Grove walkthrough, all 13 bed geometries at both phone widths and text sizes, and both Python layouts. |
| `pnpm format:check` and `git diff main --check`                                                                                                       | Formatting and whitespace checks passed.                                                                                                                                              |

## 7. Deviations

Phone checks used Chromium at simulated viewport and font sizes. The before-and-after Python images use the same Grove plan and viewport. The before image is the existing screenshot from merged 13B.

## 8. Open questions

None.

# Step 12.1 · Reachability, contrast and translation coverage

## 1. Summary

Step 12.1 fixes the clipped room labels and low-contrast “Next” status reported by Linux CI. The game now wraps expanded translations, preserves text contrast during animations, and offers larger Settings switches. Translation eligibility follows each player's unlocked regions. The device check lists the voices reported by the browser. All changes are local to `step/12-reach`.

## 2. Clipping fixes and the wide-font test

| Surface                                                                              | Change                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Awakening Lab doors and room status                                                  | Each door has a shrinkable grid column and content-sized rows. Its title can wrap, and its status can place the lock, stars or replay text on another line. The door grows with the content. Both “Next” and the canyon stop statuses go through their catalogues.                                                            |
| Sky map and Loop Canyon stops                                                        | Island labels wrap within a width relative to the map. The railway grid and its stop names and statuses can shrink to the available width. Stop buttons grow vertically. Loop counters wrap.                                                                                                                                  |
| Briefings, bubbles, hints, cards, rewards, quiz, feedback, Settings, shop and tables | Shared styles allow headings, button labels, prose and table cells to wrap long words and use the document language’s hyphenation. The mastery table’s final heading can wrap. Learned-card block examples preserve indentation and can break onto another line. Python code keeps its spelling and has hyphenation disabled. |
| Extra large phone player                                                             | The mission goal shares a row with its speaker. The program heading can wrap alongside Undo and Clear. Smaller vertical gaps give that space back to the program list. The full-spec wide-font run found a partially obscured third block in both bosses. Both now show all three blocks and the controls at 390 × 844.       |

The overflow check examines the document and individual controls, then checks rendered text rectangles against ancestors that can clip them. Scrollable content remains reachable. Journeys cover both region maps, the sky map, briefings, bubbles, an expanded hint, program blocks, a discovery card, the reward card, all six quiz questions, feedback, Settings, grown-up tables, the bay and the shop. The wide-font stylesheet forces monospace on descendants, and a computed-style assertion verifies that the override is active. The regular suite includes a wide-font project for the two original CI regressions and runs the expanded journeys with both fonts. There is no product CSS rule that truncates labels with an ellipsis.

## 3. Contrast fix, animation audit and phase test

The next-door beacon now animates only the shadow of a decorative pseudo-element. Entering and returning to the lab previously changed the opacity of the cutaway containing every door label. Room restoration also applied brightness to an entire room. Text now retains its foreground and background throughout these transitions. The next-door text and background colours `#342f24` and `#ffe5ad` have a calculated contrast of **10.81:1**.

| Animation group                                   | Audit result                                                                                                                                                                                                                             |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Map, entrance, return, repairs and floor lighting | Entrance and return keep their zoom. Reduced-motion navigation leaves labels still. Restoration and floor-lighting filters target the machine canvas.                                                                                    |
| GO, hints and block editing                       | GO uses a drop shadow. Hints use a box shadow and added blocks use an outline. Folding and gathering repeat blocks retain movement at full text opacity.                                                                                 |
| Opening, bubbles, Glitch and rewards              | The typewriter reveals solid letters. Glitch and inserted blocks move by transforms. The reward card slides at full opacity. Remaining fades, glows and flickers apply to artwork, stars, or the backdrop behind the opaque reward card. |
| Endings, sky and railway                          | The lit windows, spark, lens, train, airship, turbine and circuits animate independently of captions. The caption panels retain solid backgrounds.                                                                                       |

Playwright pauses the active CSS animations using `document.getAnimations()`, seeks each to 0%, 25%, 50% and 75% of its cycle, and runs the axe `color-contrast` rule at each phase. It checks the lab map, level player, generator ending and two railway ending scenes. The train uses SVG motion, so the test also pauses its SVG timeline and seeks the train to each phase. The final lens uses CSS. Together the checks run 20 contrast scans. The original full axe checks remain in place.

## 4. Settings switches

Read aloud, Easy-read and Sound now use native buttons with `role="switch"`, stable accessible names, `aria-checked`, a drawn switch and visible On/Off text. Each target is at least 48 CSS pixels high. Playwright measures all three and toggles each with Space and Enter. Profile persistence and hiding Read aloud when no matching local voice exists are still covered.

## 5. Translation priorities and language eligibility

| Priority  | Messages per CSV | When required                                                                                         |
| --------- | ---------------: | ----------------------------------------------------------------------------------------------------- |
| P1        |              848 | Awakening Lab and core player screens. Required for every player.                                     |
| P2        |              161 | Loop Canyon and later gameplay. Also required once the player's saved progress includes the lab boss. |
| P3        |              130 | Grown-up tools, exports and rare diagnostics. Individual messages may fall back to English.           |
| **Total** |        **1,139** | Shared wording takes the earliest priority of all its uses.                                           |

English has 100% coverage in all three groups. isiXhosa and Afrikaans have 0% in each group. The production picker requires complete coverage for each reachable child-facing group and rechecks eligibility when the player unlocks Loop Canyon. If the selected language becomes ineligible, the game displays English. The grown-up area shows three percentages per language. The importer checks priority against the English reference, and a round-trip test imports P1, P2 and P3 separately. The [translator guide](../translation/README.md) begins with P1.

## 6. Voice list in the device check

Settings’ Device check and the grown-up Device report include each browser-reported voice’s name, language and local or remote status. The list updates when voices become available and shows a message for an empty list. The founder can copy it with the rest of the device report. Listing a voice does not invoke it. Narration still requires a matching local voice.

## 7. Commands run and results

| Command                                                                                                                    | Result                                                                                                    |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `python3 tooling/translations.py export`                                                                                   | Refreshed all three 1,139-message kits and generated coverage.                                            |
| `pnpm format:check`                                                                                                        | Passed.                                                                                                   |
| `pnpm check`                                                                                                               | Lint, typecheck, 410 unit tests and the production build passed.                                          |
| `pnpm test:python`                                                                                                         | Matched all 47 CPython traces. Both exported boss programs passed the successful and failing path checks. |
| `CODEFORGE_WIDE_FONT=1 pnpm --filter @codeforge/game exec playwright test reach.spec.ts region.spec.ts --project=isolated` | 23 passed in 1.1 minutes. Both original CI assertions ran with the wide font.                             |
| `pnpm test:browser`                                                                                                        | 123 passed in 5.3 minutes.                                                                                |

## 8. Deviations

The first full run exposed a gap in the new phase test. Chromium exposes the railway train through the SVG timeline. After handling that timeline and checking the following CSS-animated lens scene, the focused railway test passed. Local verification used Chromium with the default fonts and forced monospace. Ubuntu CI and physical Android hardware were not run. The local voice fixtures covered both local and remote entries. The branch was not pushed.

## 9. Open questions

None for this patch.

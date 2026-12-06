# Step 15D.2 · Feedback and certificate export

At 360 × 640 with Extra-large text, **Happy** split in the Feedback screen’s fixed three-column grid. The Ubuntu Sans fixture reproduced the exact word on macOS. The grid now chooses its column count from available space and text size. [Foundation run 47701109791](https://github.com/BusileNdamse/codeforge/actions/runs/47701109791)

**Save image** on the earned certificate was disabled in both Playwright projects. Opening the certificate was the only prerequisite. The button waited for an asynchronous canvas-to-PNG callback, which did not deliver a file within the assertion window. Saving or sharing now draws and encodes the PNG on tap. The matrix downloads the file, and the existing export journey verifies the PNG signature and sharing even when the background encoder never calls back. [Foundation run 47701114642](https://github.com/BusileNdamse/codeforge/actions/runs/47701114642)

The campaign matrix also found **wave** split in “Tap wave to say hello.” With Read and Skip visible, the 360 px Extra-large bubble had less room than the word needed. The instruction and its controls can now wrap onto separate rows. A regression check keeps speech active and verifies the complete line.

With Mono, the failed-run panel clipped the last line of “Not yet: Wave at the ring” in Lab 3 and Canyon 5 at 360 × 640 Extra-large. It now sits over the bottom of the board, with its own scrolling region for longer messages.

The layout checks load regular and bold DejaVu Sans and Sans Mono from Ubuntu 2.37-8. Wide-font runs use Mono throughout. The four font files and upstream redistribution notices live in the test directory. The production build contains no test fonts or test stylesheet. The README and report template include the pre-push command. [Ubuntu packages](https://packages.ubuntu.com/noble/fonts-dejavu) · [DejaVu licence](../../apps/game/e2e/fonts/LICENSE)

| Check                                                                                                                                  | Result                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `CODEFORGE_LINUX_FONTS=1 pnpm test:browser menus.spec.ts phone-planning.spec.ts mission-layout.spec.ts --project=isolated --workers=3` | 34 passed in 1.3 minutes. Six viewports × Normal and Extra-large.                              |
| `CODEFORGE_LINUX_FONTS=1 CODEFORGE_THROTTLE_CPU=1 pnpm test:browser menus.spec.ts --project=isolated --workers=1 --repeat-each=3`      | 33 passed in 3.6 minutes. Three consecutive runs at 4× CPU throttling.                         |
| `pnpm check`                                                                                                                           | Passed lint, types, 499 unit tests and builds                                                  |
| `CI=1 CODEFORGE_LINUX_FONTS=1 pnpm test:browser --workers=2`                                                                           | 277 passed in 22.5 minutes with the Foundation worker count and zero retries.                  |
| `CODEFORGE_LINUX_FONTS=1 CODEFORGE_WIDE_FONT=1 pnpm test:browser --project=wide-font --workers=2`                                      | 46 passed in 3.2 minutes, including the full Lab and Canyon journeys at 360 × 640 Extra-large. |
| `pnpm format` and `pnpm format:check`                                                                                                  | Passed before commit.                                                                          |

An additional four-worker full run passed 271 cases and hit six 30-second test-level timeouts in the expanded reading-budget and quiz journeys. The assertion timeouts and the certificate’s enabled-state check remain in place.

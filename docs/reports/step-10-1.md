# Step 10.1 housekeeping

## 1. Summary

The browser suite runs in four GitHub Actions shards. Tests that inspect a moving scene now control its clock, step playback or sample the rendered frame. The game uses the certificate’s written date format across its human-facing screens and downloads. Both quiz forms show an east-facing Bolt on the starting tile.

## 2. Tests changed for reliability

Audited all 22 end-to-end spec files and all 14 capture and benchmark spec files. The following cases changed their timing or assertions. Parameterized rows name the affected variants.

| End-to-end case                                                                                                   | What the test now observes                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Adventure — cutaway keyboard stops, locked rooms and returned-room light                                          | Hold the clock while entering a room and while checking its repaired highlight.                                                                                |
| Adventure — illustrated card unlocks once and stays in the bay (lab-03, lab-04, lab-06, lab-07, lab-11, lab-boss) | All use reduced motion. Lab-03 advances to the executing Python row. The boss holds the opening frame of the ending during the accessibility scan.             |
| Adventure — soundtrack waits for a gesture, changes theme, ducks and remembers its volume                         | Arm a frame sampler before the wave and require both ducking and reduced gain in the same sample. Web Audio has its own clock.                                 |
| Blocks — running block has an execution marker and a failure keeps its bubble                                     | Step to the highlighted block, inspect its execution icon, then play through to the failure.                                                                   |
| Canyon — generator unlocks the sky route and the airship flies once                                               | Hold the first journey before checking it and pressing Skip.                                                                                                   |
| Canyon — build the first four plans, watch the count and collect the loop lesson                                  | Advance the teaching fold explicitly. The original frame-sampled “2 of 6” assertion stays in place.                                                            |
| Canyon — every station has touch-sized tiles and each Glitch shows the actual starter blocks                      | Hold each Glitch at its changed plan while inspecting its blocks.                                                                                              |
| Canyon — nested counts, railway ending, earned saving and downloadable Python                                     | Arm the frame sampler before GO. Require both exact counts and both visible elements together. Hold the railway ending for its train and accessibility checks. |
| Companion — boss installs the gyro ring and opens the Region 2 notice                                             | Advance through each automatic ending scene and inspect it before advancing again.                                                                             |
| Hook — inventor wakes Bolt, counts steps, writes a plan and previews a turn                                       | Drive the opening and its wake-up delay with the clock. Resume real time for the first-success timing check.                                                   |
| Hook — Skip works in every scene and settings replay and volumes survive reload                                   | Hold each replay until the target scene has been skipped.                                                                                                      |
| Payoff — Glitch edits lab-06, lab-09 and lab-12 and goes into a jar                                               | Inspect both plans and the capture notice at controlled times.                                                                                                 |
| Payoff — boss teaches from actual labels and exports the winning plan and certificate                             | Hold each ending scene for speech, text and accessibility assertions.                                                                                          |
| Region — three missions earn stars and unlock the next tile                                                       | Advance until the repair Skip control is visible, then exercise the touch action while held.                                                                   |
| Repairs — populated version-two profile receives the new story once                                               | Hold the migrated opening at scene one.                                                                                                                        |
| Repairs — animate a repair, save the lit room and replay (lab-02, lab-07, lab-10, lab-boss)                       | Keep the existing mutation observer for the short repair phase. Lab-07 also holds the repair for its Skip click. Lab-10 uses reduced motion.                   |
| Session update — active sessions pause when hidden and after two idle minutes                                     | Hold the clock before measuring active and idle intervals.                                                                                                     |
| Workshop — keyboard alone runs, pauses, steps and resets                                                          | Hold playback before Space, so the program cannot finish between the Run and Pause keystrokes.                                                                 |

The phone world-size test measures each room at the original viewport and solves all thirteen with reduced motion.

The shared opening helper samples scene one starting before profile creation. Its playtest callers cover the HTTPS export journey, the opening-skip/form-B journey, the shared-device tables and exports, and the phone and desktop playtest screen captures. The shared solve helper samples the optional repair Skip and activates it in the same frame, or proceeds directly when the reward has already appeared. Dedicated tests still exercise repair skipping. Keyboard, audio, touch, persistence and accessibility checks remain enabled. The phone test that follows all twelve executing blocks already samples animation frames. The performance tests keep real elapsed time for frame, draw and audio measurements.

| Capture case                                                                    | Change                                                                                 |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Awakening Lab journey, phone and desktop                                        | Hold frame three for the mid-run screenshot.                                           |
| Profiles, companion and completed lab, phone and desktop                        | Hold the action frame for the room screenshot.                                         |
| Opening, teaching, celebration, settings and character sheet, phone and desktop | Advance the opening and typewriter captions before capture.                            |
| All thirteen unrepaired and working rooms, phone and desktop                    | Arm a visible-frame check for the animated repair before solving.                      |
| First four missions, pump, bridge and generator film                            | Drive the opening captions and wake-up transition.                                     |
| Building, discoveries, Python and every before/after pair, phone and desktop    | Hold room entry and each ending scene for screenshots.                                 |
| Returning inventor and entire first spark film                                  | Sample ending cues on rendered frames.                                                 |
| Payoff and certificate, phone and desktop                                       | Hold the original and changed Glitch plans, catch notice and ending scenes.            |
| Boss run and complete interactive payoff film                                   | Sample the live ending frames while recording audio.                                   |
| Every stop from the dock to the station clock, phone and desktop                | Hold the journey, teaching fold, Glitch edit, loop counters and ending during capture. |
| Airship, first repeat, nested wheels and Loop Line film                         | Sample the cinema and nested-counter cues while recording.                             |

## 3. Stability runs

| Consecutive full run | Passed | Failed | Retried | Playwright duration |
| -------------------- | -----: | -----: | ------: | ------------------: |
| 1                    |     90 |      0 |       0 |             4.0 min |
| 2                    |     90 |      0 |       0 |             3.9 min |
| 3                    |     90 |      0 |       0 |             3.9 min |

Three separate invocations built the app, started fresh servers and ran all tests. **270 passed**, with zero skipped or retried. These totals exclude diagnostic runs and the separate shard timing runs.

## 4. CI time before and after

The last merged browser job on `main` took **15m 42s** from job start to finish. Its `pnpm test:browser` step took **15m 04s**. [Foundation run 47460822288](https://github.com/BusileNdamse/codeforge/actions/runs/47460822288)

| New shard | Tests passed | Local wall clock, including build and server startup |
| --------- | -----------: | ---------------------------------------------------: |
| 1 of 4    |           23 |                                            1m 13.98s |
| 2 of 4    |           23 |                                            1m 37.74s |
| 3 of 4    |           22 |                                            2m 37.45s |
| 4 of 4    |           22 |                                            1m 59.05s |

The four partitions covered 90 distinct tests exactly once. **The slowest local shard took 2m 37.45s.** Each command ran separately on the same Apple silicon Mac with macOS 27.0.1, Node 24.21.0, pnpm 10.28.2 and the CI two-worker setting. GitHub will run the four jobs in parallel. Its new wall-clock time, including runner and installation overhead, will be available after the first hosted run.

Locally, isolated tests can use four workers. In CI each shard can use two. The stateful project has a one-worker limit and contains the session and service-worker update file, which starts a server on fixed ports. The normal HTTP and HTTPS test servers are shared read-only by the isolated tests. Each test receives its own browser context or temporary profile directory.

## 5. Repository changes and sizes

| Working-tree measurement             |       Before |        After |
| ------------------------------------ | -----------: | -----------: |
| File contents in `docs/screenshots`  | 94,281,994 B | 45,132,739 B |
| Disk allocation reported by `du -sk` |   92,932 KiB |   44,908 KiB |
| Committed screenshots                |          423 |          423 |
| PNG files above 300,000 B            |           59 |            0 |
| Tracked WebMs                        |            6 |            0 |

The directory shrank by **49,149,255 bytes (52.1%)**. Palette compression preserved the original dimensions of all 59 oversized PNGs. The largest remaining screenshot is 293,003 bytes. CI checks the 300,000-byte ceiling.

The six original WebMs were removed from the index with `git rm --cached` and kept locally under `evidence/archive/`. The six historical report links now point at those exact files in the pre-housekeeping Git revision. All capture scripts write under the ignored root `evidence/`. The Evidence workflow runs the current screenshot and phone-film scripts on demand and on pull requests touching the game, then uploads `playtest-evidence`. [Download instructions](../deploy.md#screenshot-and-video-evidence)

## 6. Dates and quiz fixes

- Per-day play time, build labels in Settings and Device check, the grown-up overview, certificates, take-home Python comments, export filenames and feedback build labels use the written date formatter. Old feedback labels are converted at export. Machine timestamps retain their existing formats.
- The shared-device test seeds a session at noon on 5 December 2026 and checks its exact day and duration. The HTTPS playtest scans the overview, device report, filenames and exported fields for numeric dates and validates the ISO machine fields separately.
- Both quiz forms draw the shared world character facing east in A2. The quiz test checks the canvas in both forms, scans all six questions and the badge, and rejects text arrows and emoji. The shared canvas has a tested 40 × 40 CSS-pixel drawing area, including inside the phone tile.
- The controlled Glitch frame revealed an inserted command fading below the required text contrast. Its slide-in animation now keeps the text fully opaque.

## 7. Commands run and results

| Command or check                                                           | Result                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check`                                                               | Lint, TypeScript, 363 unit tests across eight packages, and production build passed.                                                                                                                                                                   |
| `pnpm format:check`                                                        | Passed.                                                                                                                                                                                                                                                |
| `pnpm test:python`                                                         | CPython matched all 47 reference traces. The generated take-home Python checks verified the written headers and executed both winning and failing plans for each region.                                                                               |
| `pnpm test:browser`                                                        | Three full runs. See section 3.                                                                                                                                                                                                                        |
| `CI=1 pnpm test:browser --shard=N/4`, N = 1–4                              | See section 4. Shard discovery independently listed 23, 23, 22 and 22 tests.                                                                                                                                                                           |
| `pnpm screenshots:step10`                                                  | All five capture tests passed in 2.5 minutes. The output contains 36 PNGs and the phone WebM with game audio.                                                                                                                                          |
| Historical capture verification                                            | All 15 changed historical capture cases passed across the batch and focused reruns. The two opening captures and the repair film were rerun with rendered-caption checks. The desktop repair capture was rerun with its source-asset server available. |
| `git rm --cached -- '*.webm'`, `git ls-files '*.webm'`, `git check-ignore` | Untracked six recordings, verified zero tracked WebMs and matched all six archived content hashes to main, and confirmed both archive and new captures are ignored.                                                                                    |
| PNG decode, dimensions and file-size scan                                  | All 423 images verified, with zero dimensions changed and zero oversized files.                                                                                                                                                                        |
| `git diff main --check`                                                    | Passed.                                                                                                                                                                                                                                                |

Diagnostic runs exposed a race between an accessibility scan and the closing of its temporary results tab, an opacity/contrast issue, and a room-size journey spending its time budget in repair animations. The fixes preserve the assertions and the original timeouts. Release verification builds and serves the app sequentially so a second build cannot replace assets during a running test.

## 8. Deviations

The local-only branch keeps the new hosted CI wall-clock time and the first hosted artifact upload unmeasured. The timings above distinguish GitHub’s previous run from measurements on the development machine.

## 9. Open questions

The first hosted run can establish the actual four-shard completion time, including runner setup and scheduling.

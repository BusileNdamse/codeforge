## 1. Summary

Step 10 prepares CodeForge for founder-led playtests on a shared phone. A child can try a short skills check, play either region and leave feedback. A grown-up can review results by nickname, check the phone and choose whether to download the records. The app, its sound and its measurements run locally after the first successful offline installation. All new artwork and audio cues use the game’s own drawing and synthesis code. The build adds no runtime dependency. The changes are on the local `step/10-playtest` branch from `f03eefd`.

## 2. Step 9 follow-ups

| Level    | Reference blocks | With inner repeat written out | Limit |
| -------- | ---------------: | ----------------------------: | ----: |
| can-09   |                7 |                            10 |     8 |
| can-11   |                5 |                             6 |     5 |
| can-12   |                6 |                             9 |     7 |
| can-boss |               11 |                            13 |    12 |

- **A1.** The content authoring test parses each reference and computes the extra body copies after removing the inner header. The can-11 limit also needed a change because the expanded plan fit its previous six-block limit exactly.
- **A2.** Shared SVGs replace interface glyphs in the world, map, results, transport, workshop and editor. The lesson uses the existing drawn hand. Capture journeys inspect visible text for pictographs, flag indicators, emoji selectors and keycaps.
- **A3.** Can-01 opens with six moves in the actual editor. Bolt speaks while the rows gather into a repeat-six plan. “Build my loop” clears the demonstration and guides the child through the real repeat, move and count controls. Reduced motion preserves the transition between the two plans.
- **A4.** On phones the primary controls share one row. More exposes the authored secondary controls. The optional scrubber appears when a run is paused or finished. The phone test checks both bosses with the board, GO and five complete program rows visible together.
- **A5.** Code adds a monospace line underneath the block label. The test builds every editable reference at 390 px, checks the exact Python and measures its line bounds. The first two lab missions use direct action taps.
- **A6.** The canyon has a sunset sky, mesas, layered cliff edges, scrub and sandy paths. Its machines remain visible after repair. The finale draws a train carrying Bolt around the line and then a green island with a glinting Eye Sensor.

## 3. Hosting

Create a free account, choose Pages under Workers & Pages and import `BusileNdamse/codeforge`. Choose `main`, repository root, no preset, Node `24.21.0` and pnpm `10.28.2`. Run `pnpm --filter @codeforge/game build` and publish `apps/game/dist`. Set the version variables for preview and production. The lockfile identifies pnpm and the explicit pnpm version avoids relying on the image default. A same-repository PR has a preview deployment. Use the production hostname across sessions so the same browser can find its saves. [Founder deployment guide](../deploy.md) · [Cloudflare build image](https://developers.cloudflare.com/pages/configuration/build-image/) · [Preview URLs](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

The local HTTP/HTTPS server serves the built files and applies the checked-in Pages rules. Hash-named assets are immutable for one year. The root, HTML, manifest and worker revalidate. All paths receive a self-only script policy, no-referrer, nosniff and disabled camera, microphone and geolocation permissions. Inline style declarations support React's computed coordinates and drawing sizes. Image and media rules allow local data and blobs. No CSP violations or outgoing player data were observed in the instrumented journey. A second HTTPS installation exercised the waiting worker, update button and saved-player reload. Live Cloudflare installation logs, DNS and certificate provisioning require the founder’s deployment.

## 4. Grown-up area

Menu opens a multiplication prompt. After answering, the grown-up can select a nickname and see daily and total active time, solves and stars by region, hints, predictions, bugs, the snack lesson, skills checks and feedback. The dashboard labels attempt-based counts according to their scope. The existing history retains up to 2,000 attempts per player.

IndexedDB version 5 adds sessions, skills checks and feedback, indexed by profile. Visible play is checkpointed every five seconds, on hide, page exit and leaving play. Two minutes without input ends active counting. Sessions split at local midnight. Grown-up screens suspend the play clock. Deleting a player also removes their measurement rows. A populated version 4 database upgrades with its existing progress, preferences, wallet and robot.

Export JSON downloads all profiles and their related records. Export attempts CSV downloads one row per retained attempt. Both filenames identify the build and export date. The JSON below excerpts one test export. The full file has the top-level keys `build`, `profiles`, `progress`, `attempts`, `sessions`, `skillsChecks` and `feedback`.

```json
{
  "build": {
    "version": "0.1.0",
    "sha": "3970fe2e",
    "date": "2026-12-05T00:47:08.177Z"
  },
  "profiles": [
    {
      "id": "fba7c6f8-0cd9-4d9b-bdbc-26d3e19dd67b",
      "nickname": "Bright Fox"
    }
  ],
  "attempts": [
    {
      "levelId": "lab-01",
      "outcome": "success",
      "size": 1,
      "hintsUsed": 0,
      "profileId": "fba7c6f8-0cd9-4d9b-bdbc-26d3e19dd67b",
      "at": 1796431816438
    }
  ],
  "skillsChecks": [
    {
      "form": "A",
      "stage": "opening",
      "answers": [
        {
          "question": 1,
          "answer": "B3",
          "correct": true,
          "ms": 1119
        }
      ]
    }
  ]
}
```

The founder can test the audio, record whether they heard it, render the sample generator room for five seconds and copy the plain-text report. Settings includes a shorter device summary. This sample comes from the browser suite’s emulated phone viewport.

```text
App: 0.1.0 · 3970fe2e · 2026-12-05T00:47:08.177Z
Browser and OS: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.8154.6 Safari/537.36
Screen: 390 × 844 · pixel ratio 1
AudioContext: running · 48000 Hz
Heard sound: Yes
Smoothness: Average frame 16.67 ms · worst frame 16.80 ms · average draw 0.17 ms
Persistent storage: No
IndexedDB: Working
Offline worker: Active
```

## 5. Quiz for Bolt

| Question                | Form A                                                                  | Form B                                                                 |
| ----------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Where will Bolt stop?   | From A2 facing right, move, turn right, move. **B3**                    | From A2 facing right, move, turn left, move. **B1**                    |
| Which block is the bug? | Reach B3 from B2 and wave. Right, right, wave. **Block 2 should move.** | Reach B1 from B2 and wave. Left, right, wave. **Block 2 should move.** |
| Put the blocks in order | From B2 to the battery at B3. **Turn right, move, pick up.**            | From B2 to the battery at B1. **Turn left, move, pick up.**            |
| Read Python             | Which line turns left? **`turn_left()`**                                | Which line turns right? **`turn_right()`**                             |
| Count repeated steps    | Two moves repeated three times. **6**                                   | Two moves repeated four times. **8**                                   |
| Recognize a new battery | Trained only on yellow, shown blue. **It may miss the new battery.**    | Trained only on green, shown red. **It may miss the new battery.**     |

The opening offers A with “Maybe later”. The first lab boss completion offers B. The first canyon boss completion offers A again. Each completed check stores the stage, form, choices, correctness and elapsed milliseconds per question. The child sees thanks and a completion badge. The score appears in the adult table and export.

## 6. Feedback

Menu → Tell us how it's going opens five drawn faces. A child chooses one, optionally types up to 280 characters and taps Save feedback. Each first boss completion also offers the form. The local record includes the current level, build, nickname’s profile key and time.

## 7. Playtest guide

The one-page guide covers permission, child assent, a fresh nickname, twenty minutes of observation, four closing questions and how to review and share the all-player export. The printable sheet records taps, pauses, the child’s words and help given. [Facilitator guide](../playtest/guide.md) · [Observation sheet](../playtest/observation-sheet.md)

## 8. Tests changed

- The region authoring test now rejects a nested level whose reference fits after writing out its inner repeat. Existing reference solves, star targets and interpreter checks still run.
- The save suite expects schema version 5 and the three new stores. The migration matrix includes populated v4. The browser seeder opens the installed schema, and the version-change test requests v6 to simulate the next release.
- The authored-controls test opens More before checking Reset. The existing 60% GO-width and 56 px height checks at 390 px still run.
- The first repeat journey samples the visible “2 of 6” counter each animation frame so a short iteration cannot fall between polling intervals. The repair test observes the real DOM attribute transition before GO. This captures the 450 ms reduced-motion crossfade even between browser polling intervals. Expected animation names are unchanged.
- The canyon boss journey completes the second form A offer and checks the feedback invitation. The evidence driver opens More before changing speed and waits for the saved Code preference before capture.
- New browser checks cover gate retries, both quiz forms, skip, badge, feedback, two-player tables and export contents, device sound/smoothness/copy, visible and idle sessions, precise Python layout, accessibility, HTTPS, static requests and worker replacement.

## 9. Commands run and results

| Command                                                | Result                                                                                                                       |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm format:check`                                    | Passed                                                                                                                       |
| `pnpm lint`                                            | Passed across all eight packages and root tooling                                                                            |
| `pnpm typecheck`                                       | Passed, including the application, worker and test tools                                                                     |
| `pnpm test`                                            | 363 tests passed                                                                                                             |
| `pnpm test:python`                                     | All 47 CPython traces matched. Both exported bosses compiled and produced the expected winning and failing outcomes          |
| `pnpm build` and `pnpm --filter @codeforge/game build` | Passed. Static output in `apps/game/dist`                                                                                    |
| `pnpm check`                                           | Passed                                                                                                                       |
| `pnpm test:browser`                                    | 90 passed                                                                                                                    |
| `pnpm screenshots:step10`                              | All five journeys passed                                                                                                     |
| TLS response probe                                     | Verified cache policy and all four security headers on /, index.html, sw.js, app.webmanifest and the hashed JavaScript entry |
| PNG validation, `ffprobe` and `ffmpeg volumedetect`    | All dimensions and formats verified. Film audio peaks at −1.4 dB                                                             |

| Unit test package | Passed |
| ----------------- | -----: |
| ui                |      2 |
| learning          |      9 |
| engine            |     53 |
| lang              |    148 |
| runner            |     25 |
| blocks            |     17 |
| content           |     39 |
| game              |     70 |

Each Playwright test below passed.

| Suite                     | Test                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `action-errors.spec.ts`   | create failure is announced and logged                                                               |
| `action-errors.spec.ts`   | switch failure is announced and logged                                                               |
| `action-errors.spec.ts`   | delete failure is announced and logged                                                               |
| `action-errors.spec.ts`   | save failure is announced and logged                                                                 |
| `adventure.spec.ts`       | the cutaway exposes thirteen ordered keyboard stops, guards locked rooms and lights a returned room  |
| `adventure.spec.ts`       | lab-03 unlocks its illustrated card once and keeps it in the bay                                     |
| `adventure.spec.ts`       | lab-04 unlocks its illustrated card once and keeps it in the bay                                     |
| `adventure.spec.ts`       | lab-06 unlocks its illustrated card once and keeps it in the bay                                     |
| `adventure.spec.ts`       | lab-07 unlocks its illustrated card once and keeps it in the bay                                     |
| `adventure.spec.ts`       | lab-11 unlocks its illustrated card once and keeps it in the bay                                     |
| `adventure.spec.ts`       | lab-boss unlocks its illustrated card once and keeps it in the bay                                   |
| `adventure.spec.ts`       | the soundtrack waits for a gesture, changes theme, ducks and remembers its volume                    |
| `audibility.spec.ts`      | every effect, machine and voice has audible phone-band output at default volume                      |
| `audibility.spec.ts`      | the browser plays a queued gesture sound after resume and expires older sounds                       |
| `blocks.spec.ts`          | palette taps build a corridor solution                                                               |
| `blocks.spec.ts`          | repeat holds three moves and its count can change before running                                     |
| `blocks.spec.ts`          | keyboard edits move, delete, undo, redo and run blocks                                               |
| `blocks.spec.ts`          | touch handles › phone touch reorders a block and drags it to trash                                   |
| `blocks.spec.ts`          | running block has an execution marker and a failure keeps its bubble                                 |
| `blocks.spec.ts`          | empty repeat gives a repair message and disables Run                                                 |
| `blocks.spec.ts`          | Python matches the built program and Text imports supported changes                                  |
| `blocks.spec.ts`          | axe finds no violations in Blocks idle or after failure                                              |
| `blocks.spec.ts`          | Blocks solves a public mission offline after reload                                                  |
| `blocks.spec.ts`          | keyboard handle lifts, chooses a gap and drops a block                                               |
| `blocks.spec.ts`          | mouse handle moves a command into another repeat                                                     |
| `browser-support.spec.ts` | dev creates a player and saves lab-01 on plain HTTP without randomUUID                               |
| `browser-support.spec.ts` | production creates a player and saves lab-01 on plain HTTP without randomUUID                        |
| `browser-support.spec.ts` | memory saves, older media listeners and confirmation work without newer browser APIs                 |
| `browser-support.spec.ts` | denied offline and persistent storage APIs do not interrupt a successful save                        |
| `canyon.spec.ts`          | the generator unlocks the sky route and the airship flies once                                       |
| `canyon.spec.ts`          | build the first four canyon plans, watch the count and collect the loop lesson                       |
| `canyon.spec.ts`          | every canyon station has touch-sized tiles and each Glitch shows the actual starter blocks           |
| `canyon.spec.ts`          | nested counts, railway ending, earned saving and downloadable winning canyon Python                  |
| `companion.spec.ts`       | a reload keeps stars and a replay never pays twice                                                   |
| `companion.spec.ts`       | a cold offline browser restart restores the profile and unlocks                                      |
| `companion.spec.ts`       | two players keep separate wallets, stars and looks                                                   |
| `companion.spec.ts`       | shop previews, confirms a purchase, equips and removes the look                                      |
| `companion.spec.ts`       | delete requires a full hold and separate confirmation; keyboard can cancel                           |
| `companion.spec.ts`       | blocked IndexedDB offers a dismissible notice and a playable session                                 |
| `companion.spec.ts`       | a database version change closes the connection and offers reload                                    |
| `companion.spec.ts`       | boss installs the gyro ring and opens the Region 2 notice                                            |
| `companion.spec.ts`       | profile picker, bay, shop and reward results pass axe                                                |
| `dev-worker.spec.ts`      | the Vite dev server never registers a worker                                                         |
| `foundation.spec.ts`      | Play and Back navigate between accessible screens                                                    |
| `foundation.spec.ts`      | the shell reloads and accepts keyboard input offline                                                 |
| `hook.spec.ts`            | an inventor wakes Bolt, counts steps, writes a plan and previews a turn                              |
| `hook.spec.ts`            | Skip works in every scene and settings replay and volumes survive reload                             |
| `hook.spec.ts`            | each mission exposes its authored controls and instant hints change stars                            |
| `luminance.spec.ts`       | all thirteen real rooms visibly recover colour and luminance                                         |
| `mix.spec.ts`             | a busy four-second mix stays below the master ceiling                                                |
| `payoff.spec.ts`          | phone Continue and Menu lead to the next machine and earned-only field notes                         |
| `payoff.spec.ts`          | Predict grades the final tile on incomplete plans and pays once across replays                       |
| `payoff.spec.ts`          | Glitch edits lab-06 and goes into a jar                                                              |
| `payoff.spec.ts`          | Glitch edits lab-09 and goes into a jar                                                              |
| `payoff.spec.ts`          | Glitch edits lab-12 and goes into a jar                                                              |
| `payoff.spec.ts`          | the boss teaches from actual labels and exports the child’s winning plan and certificate             |
| `phone-code.spec.ts`      | every editable reference shows unwrapped Python beneath each block and both bosses fit five rows     |
| `phone.spec.ts`           | phone keeps the canvas and all twelve executing blocks in view                                       |
| `phone.spec.ts`           | nested repeat buttons fit the phone and have spaced touch targets                                    |
| `phone.spec.ts`           | edge drag scrolls a long program and reaches the pinned trash                                        |
| `playtest.spec.ts`        | HTTPS local playtest, gate, sound, copy, feedback, exports and private static requests               |
| `playtest.spec.ts`        | opening skip and first lab boss offer form B and feedback                                            |
| `playtest.spec.ts`        | shared-device tables and exports keep each nickname’s measurements together                          |
| `region.spec.ts`          | three missions earn stars and unlock the next tile; locked stops cannot open                         |
| `region.spec.ts`          | extra blocks earn two stars and an efficient replay improves the best score                          |
| `region.spec.ts`          | hints highlight an incomplete run, copy ghost blocks and cost the independent star                   |
| `region.spec.ts`          | one corrected turn fixes the lab-06 starter                                                          |
| `region.spec.ts`          | map, briefing, player, hints and results pass axe                                                    |
| `region.spec.ts`          | the level palette and hard limit constrain every insertion                                           |
| `region.spec.ts`          | the second hint can show a stopping block before the first run                                       |
| `repairs.spec.ts`         | a populated version-two profile receives the new story once and keeps its progress and chosen volume |
| `repairs.spec.ts`         | lab-02 animates its repair, saves the lit room and supports replay                                   |
| `repairs.spec.ts`         | lab-07 animates its repair, saves the lit room and supports replay                                   |
| `repairs.spec.ts`         | lab-10 animates its repair, saves the lit room and supports replay                                   |
| `repairs.spec.ts`         | lab-boss animates its repair, saves the lit room and supports replay                                 |
| `repairs.spec.ts`         | a blocked audio device shows a recovery chip after the first gesture                                 |
| `session-update.spec.ts`  | active sessions pause when hidden and after two idle minutes                                         |
| `session-update.spec.ts`  | HTTPS waiting worker prompts at the map then reloads with the saved player                           |
| `touch-audio.spec.ts`     | a finger tap renders block audio with native strict autoplay                                         |
| `touch-audio.spec.ts`     | a finger tap renders block audio with pending pre-activation resume                                  |
| `workshop.spec.ts`        | corridor reaches success with feedback at the goal tile                                              |
| `workshop.spec.ts`        | three line steps highlight the loop body, header and body again                                      |
| `workshop.spec.ts`        | seeking to zero restores the start pose                                                              |
| `workshop.spec.ts`        | falling into a hole marks the failing span                                                           |
| `workshop.spec.ts`        | syntax feedback appears under its line without starting playback                                     |
| `workshop.spec.ts`        | reduced motion finishes and stops scheduling animation frames                                        |
| `workshop.spec.ts`        | keyboard alone opens the Workshop, runs, pauses, steps and resets                                    |
| `workshop.spec.ts`        | axe finds no violations idle or after a failure                                                      |
| `workshop.spec.ts`        | offline shell loads the player and advances to a second mission                                      |
| `world-size.spec.ts`      | all 13 lab worlds have touch-sized tiles at 390 by 844                                               |

## 10. Bundle

Initial JavaScript is **75.64 kB gzip** against 85 kB. All build files together are **246.56 kB gzip** against 420 kB. The second figure includes HTML, the worker, icons, the manifest, styles, lazy modules and even the Pages header configuration. Sizes use decimal kB and Node gzip per file. The grown-up overview, quiz, feedback and device check load on demand.

| Production file                     | Gzip bytes |
| ----------------------------------- | ---------: |
| `_headers`                          |        324 |
| `app.webmanifest`                   |        202 |
| `assets/Brain-CyOLhXvA.js`          |      1,180 |
| `assets/Building-DTL5aCYm.js`       |      3,212 |
| `assets/Certificate-B5qaq74F.js`    |      1,339 |
| `assets/Cinema-DVhJgpJK.js`         |      2,340 |
| `assets/Device-BZqfbVRT.js`         |      1,705 |
| `assets/Discovery-B2mMkQYd.js`      |      1,903 |
| `assets/Ending-BAh16SZu.js`         |      1,197 |
| `assets/Feedback-xrOIP0y-.js`       |        921 |
| `assets/Grown-BOI6p5-L.js`          |      2,116 |
| `assets/LocalGame-CnKPm6lR.css`     |     11,177 |
| `assets/LocalGame-LGBNCH6B.js`      |     82,289 |
| `assets/Opening-BiWSodkN.js`        |      1,174 |
| `assets/PythonPlan-DtiMw5WH.js`     |        807 |
| `assets/Quiz-DndJgC20.js`           |      1,912 |
| `assets/Railway-CXIE7Yud.js`        |      1,590 |
| `assets/Scenery-C7Y7y8p-.js`        |      1,771 |
| `assets/Skills-C4Be-bwb.js`         |      1,586 |
| `assets/Sky-Dlx5a9Ok.js`            |      1,290 |
| `assets/SnackLesson-fCj5Eq3b.js`    |      2,861 |
| `assets/adventure-DJY42Y2N.js`      |      1,104 |
| `assets/canyon-Beh3D0gY.css`        |      1,679 |
| `assets/discoveries.en-yJbIkOGz.js` |        542 |
| `assets/download-BS-GDMvw.js`       |        175 |
| `assets/game-BaRXqgzY.js`           |     75,637 |
| `assets/game-BwGdCMoI.css`          |      1,168 |
| `assets/loop-canyon-CyqyrA2A.js`    |      3,151 |
| `assets/machines-Cw2dakFz.js`       |        905 |
| `assets/music-Dty9yymx.js`          |        784 |
| `assets/playtest-DQoX_H1q.css`      |        819 |
| `assets/takeHome-Dl6_7uxk.js`       |      2,098 |
| `bolt-192.png`                      |      8,474 |
| `bolt-512.png`                      |     25,873 |
| `index.html`                        |        317 |
| `sw.js`                             |        937 |

## 11. Screenshots and video

The captures are 390 × 844 on phone and 1280 × 800 on desktop.

| Phone                                                                             | Desktop                                                                               |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [phone-badge.png](../screenshots/step-10/phone-badge.png)                         | [desktop-badge.png](../screenshots/step-10/desktop-badge.png)                         |
| [phone-boss-ending.png](../screenshots/step-10/phone-boss-ending.png)             | [desktop-boss-ending.png](../screenshots/step-10/desktop-boss-ending.png)             |
| [phone-can-boss-code.png](../screenshots/step-10/phone-can-boss-code.png)         | [desktop-can-boss-code.png](../screenshots/step-10/desktop-can-boss-code.png)         |
| [phone-can-boss-controls.png](../screenshots/step-10/phone-can-boss-controls.png) | [desktop-can-boss-controls.png](../screenshots/step-10/desktop-can-boss-controls.png) |
| [phone-device-check.png](../screenshots/step-10/phone-device-check.png)           | [desktop-device-check.png](../screenshots/step-10/desktop-device-check.png)           |
| [phone-feedback.png](../screenshots/step-10/phone-feedback.png)                   | [desktop-feedback.png](../screenshots/step-10/desktop-feedback.png)                   |
| [phone-gate.png](../screenshots/step-10/phone-gate.png)                           | [desktop-gate.png](../screenshots/step-10/desktop-gate.png)                           |
| [phone-overview.png](../screenshots/step-10/phone-overview.png)                   | [desktop-overview.png](../screenshots/step-10/desktop-overview.png)                   |
| [phone-quiz-1.png](../screenshots/step-10/phone-quiz-1.png)                       | [desktop-quiz-1.png](../screenshots/step-10/desktop-quiz-1.png)                       |
| [phone-quiz-2.png](../screenshots/step-10/phone-quiz-2.png)                       | [desktop-quiz-2.png](../screenshots/step-10/desktop-quiz-2.png)                       |
| [phone-quiz-3.png](../screenshots/step-10/phone-quiz-3.png)                       | [desktop-quiz-3.png](../screenshots/step-10/desktop-quiz-3.png)                       |
| [phone-quiz-4.png](../screenshots/step-10/phone-quiz-4.png)                       | [desktop-quiz-4.png](../screenshots/step-10/desktop-quiz-4.png)                       |
| [phone-quiz-5.png](../screenshots/step-10/phone-quiz-5.png)                       | [desktop-quiz-5.png](../screenshots/step-10/desktop-quiz-5.png)                       |
| [phone-quiz-6.png](../screenshots/step-10/phone-quiz-6.png)                       | [desktop-quiz-6.png](../screenshots/step-10/desktop-quiz-6.png)                       |
| [phone-rooms.png](../screenshots/step-10/phone-rooms.png)                         | [desktop-rooms.png](../screenshots/step-10/desktop-rooms.png)                         |
| [phone-sensor-grove.png](../screenshots/step-10/phone-sensor-grove.png)           | [desktop-sensor-grove.png](../screenshots/step-10/desktop-sensor-grove.png)           |
| [phone-teaching-moves.png](../screenshots/step-10/phone-teaching-moves.png)       | [desktop-teaching-moves.png](../screenshots/step-10/desktop-teaching-moves.png)       |
| [phone-teaching-repeat.png](../screenshots/step-10/phone-teaching-repeat.png)     | [desktop-teaching-repeat.png](../screenshots/step-10/desktop-teaching-repeat.png)     |

The 24.16-second film contains the in-editor fold, nested execution and the canyon train ending. It has a 390 × 844 VP9 picture and stereo 48 kHz Opus game audio. [playtest-build.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-10/playtest-build.webm)

## 12. Deviations from this prompt, and why

Can-11 needed a five-block limit in addition to the two explicitly requested changes, to satisfy the rule for every nested level. The HTTPS deployment, offline and update checks used a local static build with a temporary test certificate. Account creation, connecting GitHub, publishing, physical-phone listening and the first real child session remain founder actions. The sound confirmation in the automated sample is a simulated button press.

## 13. Open questions

Which production hostname will the founder use for repeat visits? How does the intended Android handset perform on its five-second draw test, and can the child hear Bolt at normal phone volume?

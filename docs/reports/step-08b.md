## 1. Summary

A returning inventor now meets Bolt on their next map visit. On a first solve, Bolt brings a distinct machine to life before the stars appear. All thirteen rooms remember their repairs. Bolt shares his portrait design with his world sprite, and the new phone-band score passed output measurements for all 30 effects and eight voices. The generator stayed within its draw budget at 6× CPU throttling. This branch uses generated artwork and sound throughout.

## 2. Sound

Each oscillator or filtered noise source has an envelope. These feed the 0.8 master gain, an 8∶1 compressor with a −4 dB threshold and a 3 dB knee, then the destination. Effects use a 0.31 peak gain coefficient per primary oscillator and voices use 0.25, scaled by the category volume. Slightly detuned oscillators supply harmonics. Impacts and whooshes reuse one generated noise buffer per audio context.

The synth loads at app startup. The first pointer or keyboard gesture creates and resumes the context synchronously. Requests made while it resumes are queued for up to 150 ms. Settings includes a test jingle and the volume/silent-mode note. A player whose audio remains blocked for a second gets a retry button.

Chromium rendered each event at the shipped volumes of 80% effects and 70% voice through the production graph. Peak is dBFS. RMS is linear amplitude over the active interval, including internal pauses. The last column compares energy after a fourth-order 300 Hz high-pass to the unfiltered signal. Every event met the limits of peak between −12 and −1 dBFS, RMS above 0.035 and high-band share of at least 60%. Values describe digital output before a particular phone’s speaker or volume controls.

| Sound        | Design                                                                                   | Peak (dBFS) | RMS   | Energy above 300 Hz |
| ------------ | ---------------------------------------------------------------------------------------- | ----------- | ----- | ------------------- |
| `tap`        | Bell glides from 820 to 620 Hz                                                           | -9.72       | 0.128 | 99.90%              |
| `add`        | Short block click, 960 to 740 Hz                                                         | -9.95       | 0.125 | 99.97%              |
| `go`         | Band-passed upward whoosh, 560 to 2,200 Hz                                               | -4.26       | 0.182 | 99.89%              |
| `move`       | Rising tread motor and a filtered-noise footfall with a 430 to 335 Hz body               | -3.76       | 0.170 | 93.04%              |
| `turn`       | Steering motor drops from 810 to 540 Hz                                                  | -8.38       | 0.158 | 99.81%              |
| `battery`    | Three rising bell notes from 760 to 1,520 Hz                                             | -7.08       | 0.221 | 99.99%              |
| `lift`       | Crate pickup, filtered impact with a rising 370 to 500 Hz body                           | -7.67       | 0.126 | 94.71%              |
| `drop`       | Crate touchdown, filtered impact with a falling 475 to 315 Hz body                       | -6.91       | 0.132 | 88.71%              |
| `wave`       | Two-note greeting at 850 and 1,150 Hz                                                    | -7.44       | 0.200 | 99.99%              |
| `wall`       | Filtered bump followed by a descending motor                                             | -7.24       | 0.199 | 98.50%              |
| `hole`       | Falling whistle from 1,410 to 420 Hz                                                     | -8.66       | 0.194 | 99.92%              |
| `success`    | Four ascending success notes from 660 to 1,320 Hz                                        | -7.03       | 0.233 | 99.97%              |
| `star`       | 910 Hz star ding                                                                         | -9.08       | 0.144 | 99.99%              |
| `credit`     | 1,520 Hz credit ding                                                                     | -9.67       | 0.142 | 100.00%             |
| `button`     | Soft button click from 680 to 620 Hz                                                     | -9.81       | 0.126 | 99.79%              |
| `boot`       | Rising motor and overlapping high boot chime                                             | -2.54       | 0.249 | 99.56%              |
| `test`       | Three-note Settings jingle from 740 to 1,480 Hz                                          | -7.07       | 0.221 | 99.98%              |
| `lamp`       | Lamp filament hum rises from 480 to 640 Hz                                               | -7.49       | 0.197 | 99.14%              |
| `charger`    | Four charging notes from 700 to 1,400 Hz                                                 | -7.03       | 0.232 | 99.98%              |
| `tower`      | Three signal pings from 900 to 1,600 Hz                                                  | -7.10       | 0.221 | 100.00%             |
| `hallway`    | Four stepped light switches from 650 to 1,070 Hz                                         | -6.96       | 0.233 | 99.96%              |
| `elevator`   | Platform motor rises from 420 to 790 Hz                                                  | -7.41       | 0.214 | 98.89%              |
| `fan`        | Filtered fan whirr opens from 640 to 1,350 Hz                                            | -4.76       | 0.212 | 99.82%              |
| `pump`       | Two wet impacts around a rising motor gurgle                                             | -2.94       | 0.213 | 97.46%              |
| `greenhouse` | Four bloom chimes from 750 to 1,500 Hz                                                   | -7.04       | 0.232 | 99.99%              |
| `radio`      | Filtered tuner crackle, two three-note phrases and a held 990 Hz ending over two seconds | -7.01       | 0.192 | 99.99%              |
| `bridge`     | Plank impact followed by sliding filtered noise                                          | -4.45       | 0.225 | 98.69%              |
| `crane`      | Winch rises from 610 to 870 Hz, then falls to 560 Hz                                     | -7.01       | 0.217 | 99.90%              |
| `doors`      | Filtered door slide with a final latch impact                                            | -3.74       | 0.223 | 96.38%              |
| `generator`  | Rising 380 to 730 Hz motor, sweeping noise and a bright cable chime                      | -2.11       | 0.216 | 98.84%              |
| `sleepy`     | Sleepy chirps starting at 580 Hz                                                         | -10.97      | 0.099 | 99.71%              |
| `idle`       | Resting chirps starting at 700 Hz                                                        | -11.01      | 0.099 | 99.93%              |
| `happy`      | Bright chirps starting at 920 Hz                                                         | -11.08      | 0.099 | 99.99%              |
| `curious`    | Questioning chirps starting at 810 Hz                                                    | -11.04      | 0.099 | 99.98%              |
| `surprised`  | High chirps starting at 990 Hz                                                           | -11.09      | 0.099 | 99.99%              |
| `dizzy`      | Falling chirps starting at 780 Hz                                                        | -10.99      | 0.099 | 99.91%              |
| `proud`      | Confident chirps starting at 860 Hz                                                      | -11.05      | 0.099 | 99.99%              |
| `worried`    | Low, short chirps starting at 650 Hz                                                     | -11.00      | 0.099 | 99.88%              |

## 3. Opening for everyone

IndexedDB v3 removes the v2 viewing flag and treats an absent opening version as zero. Both fresh players and returning players with a lower version see the story on their next visit. Showing it records version 1. The map’s **Story** button and the Settings replay control reopen it. Upgrades preserve stars, wallets, cosmetics, mute and custom volumes. Each volume moves independently when it equals its old default (55% effects or 40% voice).

Before Bolt asks “Will you give me instructions?” he says “Teach me well and one day I'll learn by myself!”

## 4. Bolt in the world

The portrait and the world call the same character painter with the equipped look, module flags and mood expression. South shows the face screen, north shows the antenna and back light, and east and west use mirrored side silhouettes. A turn switches views at its midpoint with a short hop. The world view shows the crate above Bolt’s head, the Gyro Spinner behind him, and a glowing chest light in the restored core chamber. Both sizes of the mood sheet pair the face-on portrait with a side view for all eight moods.

## 5. Rooms and repairs

Each mission specifies a theme, props, machine, mount and floor socket. The static terrain cache includes the room shell, wall props and flooring. The socket or pad anchors the floor marker. The signal tower has a hand at its camera. A dark blue wash and a soft pool of light around Bolt keep unrepaired rooms readable. The first solve plays a 2.4-second repair before showing the reward. A tap or keyboard activation skips it. Reduced motion uses a 450 ms lighting transition with a still machine. A saved star record restores the fully lit room on replay.

| Level    | Theme        | Machine        | Repair scene                                                  | Synth event |
| -------- | ------------ | -------------- | ------------------------------------------------------------- | ----------- |
| lab-01   | Lamplight    | Wake light     | The bench lamp flickers on and warms the room.                | lamp        |
| lab-02   | Power bay    | Charging pad   | Sparks jump and the wall meter fills.                         | charger     |
| lab-03   | Observatory  | Signal tower   | The camera receives Bolt’s wave and three radio rings spread. | tower       |
| lab-04   | Gallery      | Hallway lights | Fixtures along the turn light in order.                       | hallway     |
| lab-05   | Lift shaft   | Lift           | The arrow glows and the platform rises and settles.           | elevator    |
| lab-06   | Ventilation  | Air vents      | The fan spins up and sweeps away dust.                        | fan         |
| lab-07   | Waterworks   | Water pump     | Water passes through the pipes and rises in the tank.         | pump        |
| lab-08   | Glasshouse   | Greenhouse     | Plants straighten, turn green and bloom.                      | greenhouse  |
| lab-09   | Radio loft   | Radio          | The dial lights and music rises from the desk.                | radio       |
| lab-10   | Ravine       | Bridge         | Planks extend across the gap.                                 | bridge      |
| lab-11   | Gantry       | Crane          | The hook lowers, collects the crate and swings it away.       | crane       |
| lab-12   | Workshop     | Workshop doors | Double doors slide open onto a warm interior.                 | doors       |
| lab-boss | Core chamber | Generator      | The wheel spins, cables flare, and the lab and Bolt light up. | generator   |

## 6. Review fixes

The success card has a solid cream background above a 55% black scrim. Confetti stays behind the card. GO occupies at least 60% of the control bar and is at least 56 CSS pixels tall. Pause takes the same space during execution. The shared SVG pointing hand now appears at instant actions, the block palette, GO and Step.

## 7. Tests changed

- The save tests now expect schema v3 and opening version zero after upgrade. They run the original populated v1 fixture and a populated v2 fixture, preserve the original progress checks and verify both old volume defaults migrate. The other-tab version-change test advances to v4 so it still triggers an upgrade.
- The synth scheduling tests expect two pitched sources per note and the new instrument envelopes. Six speech syllables schedule twelve oscillators. The polyphony test fills the 32-source cap and checks that muting stops playback. An additional unit case checks that only a fresh request survives resume.
- The greeting helper advances through four Continue actions before Yes! to cover the extra story bubble. The region solution helper and the three-mission touchscreen test can skip the new repair before asserting the original award. Dedicated tests wait through natural completion, skip a repair and exercise the reduced-motion path.
- The lab seed helper can leave selected missions unsolved while unlocking their prerequisites. This lets the browser check both the unrepaired first visit and the restored replay using saved progress.
- New Chromium checks exercise a real old profile, Story replay, audio recovery, rendered audio, queue expiry, four machine repairs, touch control size, pixel contrast, modal opacity and axe on the dim room, lit room and success card. The separate benchmark captures the generator repair frames inside its full run.
- Local dev-server checks and review scripts use port 5179 with a separate Vite process so the interactive server on 5173 can stay running. Their URL change preserves the existing plain-HTTP, worker, workshop and hook assertions.

## 8. Commands run and results

| Command                    | Result                                                                                       |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| `pnpm format:check`        | Passed                                                                                       |
| `pnpm lint`                | Passed for all eight workspaces and root tooling                                             |
| `pnpm typecheck`           | Passed for all eight workspaces and root tooling                                             |
| `pnpm test`                | 324 passed. blocks 17, content 23, engine 53, game 52, lang 147, learning 6, runner 24, ui 2 |
| `pnpm test:python`         | CPython parsed, compiled and matched all 47 traces                                           |
| `pnpm build`               | Production build passed                                                                      |
| `pnpm check`               | Lint, typecheck, unit tests and build passed together                                        |
| `pnpm test:browser`        | 62 passed in 2.3m                                                                            |
| `pnpm perf:step08b`        | Boss benchmark passed with Chromium throttled to 6× at 390 × 844                             |
| `pnpm screenshots:step08b` | Phone capture, desktop capture and recorded playthrough passed                               |

| Generator draw sample | Frames | p50 (ms) | p95 (ms) | Maximum (ms) |
| --------------------- | ------ | -------- | -------- | ------------ |
| world-draw            | 509    | 0.90     | 1.70     | 6.00         |
| boss-repair-draw      | 155    | 0.90     | 1.80     | 6.00         |

Measured canvas contrast in the dim charging room was tile 5.06∶1, bolt 4.58∶1, goal 4.70∶1. All three axe scans returned zero violations.

| Browser test file         | Passing case                                                                                         |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `action-errors.spec.ts`   | create failure is announced and logged                                                               |
| `action-errors.spec.ts`   | delete failure is announced and logged                                                               |
| `action-errors.spec.ts`   | save failure is announced and logged                                                                 |
| `action-errors.spec.ts`   | switch failure is announced and logged                                                               |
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
| `phone.spec.ts`           | phone keeps the canvas and all twelve executing blocks in view                                       |
| `phone.spec.ts`           | nested repeat buttons fit the phone and have spaced touch targets                                    |
| `phone.spec.ts`           | edge drag scrolls a long program and reaches the pinned trash                                        |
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

## 9. Bundle

The initial JavaScript is **73,636 gzip bytes** against an 85,000-byte budget. The entire production directory is **193,353 gzip bytes** against 280,000. Each file was compressed separately at level six, including the icons, service worker and manifest.

| Production file                 | Gzip bytes |
| ------------------------------- | ---------- |
| `app.webmanifest`               | 202        |
| `assets/LocalGame-BpJ566PC.js`  | 73,376     |
| `assets/LocalGame-ivOY_bHt.css` | 6,936      |
| `assets/Opening-CP5ni2Tb.js`    | 2,792      |
| `assets/game-BwGdCMoI.css`      | 1,168      |
| `assets/game-CAT5h4YR.js`       | 73,636     |
| `bolt-192.png`                  | 8,474      |
| `bolt-512.png`                  | 25,873     |
| `index.html`                    | 320        |
| `sw.js`                         | 576        |

## 10. Screenshots and video

All 62 PNGs use their named viewport (phone 390 × 844, desktop 1280 × 800). Each before image is an unsolved first visit. Each after image is a replay immediately after earning stars, with the working machine visible and the reward dismissed. The contact sheets show crops of the actual playfields.

| Room     | Phone before                                                                   | Phone repaired                                                               | Desktop before                                                                     | Desktop repaired                                                                 |
| -------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| lab-01   | [phone-lab-01-before.png](../screenshots/step-08b/phone-lab-01-before.png)     | [phone-lab-01-after.png](../screenshots/step-08b/phone-lab-01-after.png)     | [desktop-lab-01-before.png](../screenshots/step-08b/desktop-lab-01-before.png)     | [desktop-lab-01-after.png](../screenshots/step-08b/desktop-lab-01-after.png)     |
| lab-02   | [phone-lab-02-before.png](../screenshots/step-08b/phone-lab-02-before.png)     | [phone-lab-02-after.png](../screenshots/step-08b/phone-lab-02-after.png)     | [desktop-lab-02-before.png](../screenshots/step-08b/desktop-lab-02-before.png)     | [desktop-lab-02-after.png](../screenshots/step-08b/desktop-lab-02-after.png)     |
| lab-03   | [phone-lab-03-before.png](../screenshots/step-08b/phone-lab-03-before.png)     | [phone-lab-03-after.png](../screenshots/step-08b/phone-lab-03-after.png)     | [desktop-lab-03-before.png](../screenshots/step-08b/desktop-lab-03-before.png)     | [desktop-lab-03-after.png](../screenshots/step-08b/desktop-lab-03-after.png)     |
| lab-04   | [phone-lab-04-before.png](../screenshots/step-08b/phone-lab-04-before.png)     | [phone-lab-04-after.png](../screenshots/step-08b/phone-lab-04-after.png)     | [desktop-lab-04-before.png](../screenshots/step-08b/desktop-lab-04-before.png)     | [desktop-lab-04-after.png](../screenshots/step-08b/desktop-lab-04-after.png)     |
| lab-05   | [phone-lab-05-before.png](../screenshots/step-08b/phone-lab-05-before.png)     | [phone-lab-05-after.png](../screenshots/step-08b/phone-lab-05-after.png)     | [desktop-lab-05-before.png](../screenshots/step-08b/desktop-lab-05-before.png)     | [desktop-lab-05-after.png](../screenshots/step-08b/desktop-lab-05-after.png)     |
| lab-06   | [phone-lab-06-before.png](../screenshots/step-08b/phone-lab-06-before.png)     | [phone-lab-06-after.png](../screenshots/step-08b/phone-lab-06-after.png)     | [desktop-lab-06-before.png](../screenshots/step-08b/desktop-lab-06-before.png)     | [desktop-lab-06-after.png](../screenshots/step-08b/desktop-lab-06-after.png)     |
| lab-07   | [phone-lab-07-before.png](../screenshots/step-08b/phone-lab-07-before.png)     | [phone-lab-07-after.png](../screenshots/step-08b/phone-lab-07-after.png)     | [desktop-lab-07-before.png](../screenshots/step-08b/desktop-lab-07-before.png)     | [desktop-lab-07-after.png](../screenshots/step-08b/desktop-lab-07-after.png)     |
| lab-08   | [phone-lab-08-before.png](../screenshots/step-08b/phone-lab-08-before.png)     | [phone-lab-08-after.png](../screenshots/step-08b/phone-lab-08-after.png)     | [desktop-lab-08-before.png](../screenshots/step-08b/desktop-lab-08-before.png)     | [desktop-lab-08-after.png](../screenshots/step-08b/desktop-lab-08-after.png)     |
| lab-09   | [phone-lab-09-before.png](../screenshots/step-08b/phone-lab-09-before.png)     | [phone-lab-09-after.png](../screenshots/step-08b/phone-lab-09-after.png)     | [desktop-lab-09-before.png](../screenshots/step-08b/desktop-lab-09-before.png)     | [desktop-lab-09-after.png](../screenshots/step-08b/desktop-lab-09-after.png)     |
| lab-10   | [phone-lab-10-before.png](../screenshots/step-08b/phone-lab-10-before.png)     | [phone-lab-10-after.png](../screenshots/step-08b/phone-lab-10-after.png)     | [desktop-lab-10-before.png](../screenshots/step-08b/desktop-lab-10-before.png)     | [desktop-lab-10-after.png](../screenshots/step-08b/desktop-lab-10-after.png)     |
| lab-11   | [phone-lab-11-before.png](../screenshots/step-08b/phone-lab-11-before.png)     | [phone-lab-11-after.png](../screenshots/step-08b/phone-lab-11-after.png)     | [desktop-lab-11-before.png](../screenshots/step-08b/desktop-lab-11-before.png)     | [desktop-lab-11-after.png](../screenshots/step-08b/desktop-lab-11-after.png)     |
| lab-12   | [phone-lab-12-before.png](../screenshots/step-08b/phone-lab-12-before.png)     | [phone-lab-12-after.png](../screenshots/step-08b/phone-lab-12-after.png)     | [desktop-lab-12-before.png](../screenshots/step-08b/desktop-lab-12-before.png)     | [desktop-lab-12-after.png](../screenshots/step-08b/desktop-lab-12-after.png)     |
| lab-boss | [phone-lab-boss-before.png](../screenshots/step-08b/phone-lab-boss-before.png) | [phone-lab-boss-after.png](../screenshots/step-08b/phone-lab-boss-after.png) | [desktop-lab-boss-before.png](../screenshots/step-08b/desktop-lab-boss-before.png) | [desktop-lab-boss-after.png](../screenshots/step-08b/desktop-lab-boss-after.png) |

| Review sheet or screen | Phone                                                                      | Desktop                                                                        |
| ---------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| contact-sheet          | [phone-contact-sheet.png](../screenshots/step-08b/phone-contact-sheet.png) | [desktop-contact-sheet.png](../screenshots/step-08b/desktop-contact-sheet.png) |
| views                  | [phone-views.png](../screenshots/step-08b/phone-views.png)                 | [desktop-views.png](../screenshots/step-08b/desktop-views.png)                 |
| moods                  | [phone-moods.png](../screenshots/step-08b/phone-moods.png)                 | [desktop-moods.png](../screenshots/step-08b/desktop-moods.png)                 |
| success                | [phone-success.png](../screenshots/step-08b/phone-success.png)             | [desktop-success.png](../screenshots/step-08b/desktop-success.png)             |
| settings               | [phone-settings.png](../screenshots/step-08b/phone-settings.png)           | [desktop-settings.png](../screenshots/step-08b/desktop-settings.png)           |

The phone recording follows a fresh player from the opening through lab-04, then shows the pump, bridge and generator repairs. The audio track comes from the live game’s compressor output. A decoded-track volume check measured −14.7 dB mean and 0.0 dB maximum across overlapping gameplay cues and Opus encoding. The individual event measurements appear in section 2. VP9 video and Opus audio, 60.4 seconds, 8,792,863 bytes. [repairs.webm](https://github.com/BusileNdamse/codeforge/blob/ed91fb28db1956a305e97c50fee11ba034508c9b/docs/screenshots/step-08b/repairs.webm)

## 11. Deviations from this prompt, and why

Room data also carries explicit mount and socket coordinates so each fixture can line up with the authored goal or delivery point. The evidence generator uses the host’s ffmpeg and ffprobe to trim the recorded gameplay and align its live audio track. They are review-time tools. The game adds no runtime dependencies or third-party assets. The test dev server uses port 5179 to coexist with the developer’s running server.

## 12. Open questions

On the original Android phone at the founder’s usual volume, can a player hear Bolt’s first chirp and distinguish the pump from the generator? Can a child identify the repaired machine before seeing the reward? The measurements and recordings cover Chromium’s digital output and emulated phone viewport. The physical speaker and child playtest remain unverified.

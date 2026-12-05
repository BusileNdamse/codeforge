# 0020. Offline narration and translation

Accepted on 5 December 2026.

Children can play on a shared phone with intermittent connectivity. Reading support, a familiar robot name and comfortable type sizes should follow the selected player.

## Decision

Store read-aloud, language, robot name, text size and easy-read preferences in the existing per-profile settings store. Older profiles receive the defaults when a key is missing. Deleting the profile removes its preferences. The name accepts 1–12 letters, spaces or hyphens, including accented letters after Unicode normalization.

Use the browser’s installed speech voices. Match the language, prefer an exact locale and require a local voice. Listen for voice-list updates. A spoken robot line follows the synthesized chirps at rate 0.9. Starting a plan cancels pending and active narration. The speaker on a longer panel reads it on demand. The audio mixer lowers the music during speech.

Keep English templates close to the features that load them. Resolve named values at display time, including the robot name. Ship isiXhosa and Afrikaans as separate lazy catalogues. An individual missing message uses English. Production eligibility requires complete P1 coverage and, once the player unlocks Loop Canyon, complete P2 coverage. P3 can fall back to English. The grown-up area exposes coverage for all three languages. Development and test builds also support pseudo-English and previewing an incomplete human translation.

Keep stored IDs and Python source independent of the display language. The translator kit preserves Python commands and named parameters. A local import validates each entry against the English inventory before updating the translated messages. The game needs no translation service, font download or external voice request.

## Verification

Browser tests exercise saved preferences, a fake local synthesizer, accessible names, named exports, all five debugging tasks and expanded text. Evidence uses 390 × 844 and 1280 × 800 viewports. Per-feature English catalogues travel with their corresponding chunks, and the production size report covers all generated files.

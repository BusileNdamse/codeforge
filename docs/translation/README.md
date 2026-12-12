# Translating CodeForge

Start with P1. It covers Awakening Lab and core player screens. Then translate P2 for Loop Canyon, Sensor Grove and Automation Factory. Once the lab boss is solved, eligibility includes every Loop Canyon message. After the canyon boss it includes all Grove messages too. Reaching the Factory through the Grove boss or the playtest shortcut adds Factory gameplay. P3 covers grown-up tools, exports and rare diagnostics. Shared messages take the earliest priority where they appear. Use the CSV for your language. English is the reference. isiXhosa and Afrikaans are waiting for fluent human translators. Work in the translation column and keep the key, priority, English text, context, maximum length and placeholder columns intact. Save as UTF-8 CSV.

Write for a child aged 8–14 reading on a phone. Use short, friendly sentences and familiar words. The robot is curious, sometimes surprised, and happy to try again. It speaks in the first person. Keep `{robot}` wherever the game inserts the name chosen by the child. Move named parameters to suit the sentence and retain all of them. Keep punctuation and intentional spacing around short labels in mind. The size limit applies to the text with its placeholders.

Translate the ordinary words on blocks, including “move” and “turn left”. Leave actual Python such as `move()`, `turn_left()` and `for i in range(3):` exactly as printed. A label and its Python equivalent can appear together. Translate both singular and plural entries. Check the context before translating a term with more than one meaning.

From the repository root, import your file and start the local preview.

```sh
python3 tooling/translations.py import xh docs/translation/xh.csv
pnpm dev
```

Open the local game with `?previewLanguage=xh` or `?previewLanguage=af` and select a player. Visit the level player, hints, quiz, grown-up area and robot bay. Try Extra large on a phone. The preview can show unfinished work. A production build offers a language when every P1 message is translated. Once a player can reach Loop Canyon, its P2 messages must also be complete. Beating its boss adds Sensor Grove’s P2 messages to that requirement. Reaching Automation Factory adds the remaining P2 messages. A missing entry uses English. The grown-up area lists coverage for each priority and language.

After changes to the English messages, run `python3 tooling/translations.py export` to refresh all three kits from the catalogues. Import existing human work first. Import rejects unknown keys, stale English, missing or changed placeholders, altered Python commands and entries beyond the maximum length before writing the catalogue.

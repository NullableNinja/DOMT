# What loads when

A longer game must not make the first start longer. Levels 1–1,000 are part of the game itself. Every later thousand is a volume of its own, and the browser fetches it when a player comes near. Number 7, the last one, is the long file: everything after level 6,000.

| Part of a volume | Where it comes from | Where it goes |
| --- | --- | --- |
| Level sheets, silhouettes, recipes, chapters, reviews, bonus stages, pop-up sets, pace, boss tuning | The budget, story and level files, listed in `dist/volume-source.mjs` | `dist/volume-N.json`, written by `make-worker.mjs` |
| The rules of its boards | `dist/millroom.mjs` and so on | Fetched together with the volume, see `RULES` in `dist/volumes.mjs` |
| The drawings and scenes of 1,001–2,000 | `dist/benefits-boards.mjs`, `dist/later-scenes.mjs` | The same way, with volume 2 |
| The drawings and scenes of 2,001–3,000 | `dist/mail-boards.mjs`, `dist/mail-sheets.mjs` | The same way, with volume 3 |
| The scenery of its pop-ups | `dist/mill-scenes.mjs` and so on | Fetched when a pop-up is in sight, see `SCENERY` |

Titles, the number of levels and the number of chapters are small and are there from the start, in `dist/volume-index.mjs`.

## Who waits for what

- A small script in `index.html` reads how far the save is, which boards are half played and where a link leads. It asks for those volumes before any module runs, and `volumes.mjs` waits for them. From then on `makeLevel`, chapter names and budgets answer at once, as before.
- Sixty levels before a new thousand the next volume comes along in the background.
- A player is only ever kept waiting for the volume of their own level. If it does not come, the game says that the level is on its way, keeps trying and opens it by itself, unless the player has gone elsewhere.
- If files of two releases still do not fit after the page mended itself once, it says so and offers a Reload button.
- Practice, a friend's link, the test room, the sample pages and a stored save can jump anywhere. They ask `dist/waiting.mjs` first. They wait in the same way.
- Volumes always arrive in order. Whoever has the fifth has the ones before it.
- `makeLevel` refuses a level whose volume is not here. A forgotten wait is an error in a test, never a wrong board for a player.
- The service worker keeps every volume after the first visit, so offline play is complete. The single-file game carries them all.
- Volumes and code carry the same seal. A tab that stayed open during a release does not mix the two.

Tests and tools never read the JSON files. In Node everything comes from the source files. `volumes-test.mjs` walks the browser's way and compares every level, chapter, bonus stage and boss with the source, and checks that nothing of a volume is among the files of the start.

## Adding a thousand

1. One more entry in `written` in `dist/volume-source.mjs`.
2. Its rules and scenery in `RULES` and `SCENERY` in `dist/volumes.mjs`. The module exports its entry for the rule book as `book`.
3. `node make-worker.mjs`, then `node volumes-test.mjs` and `node sheets-test.mjs`.

Code that needs something for every volume, now and later, calls `onVolume(f)`.

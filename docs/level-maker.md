# Your own levels

HQ, My things, **Your levels**: a drafting table. Draw a board, beat it once, send it. Opens at level 114 with one card, once, and never within six levels of another card. A friend's link opens for everybody at once, at any level and without a game.

| File | What it does |
| --- | --- |
| `maker-code.mjs` | The link: writing, reading, limits |
| `maker.mjs` | What a drawing needs before it can be played, the board it becomes, the dice, the brushes |
| `maker-sim.mjs` | The gauge, and hints that do not peek |
| `maker-store.mjs` | The shelf, and its place in the backup file |
| `maker-door.mjs` | The small part that is always there: the clock, and the way to the rest |
| `maker-app.mjs`, `maker-ui.mjs`, `maker.css` | Hands, pages and sheets. They load when somebody needs them |

## The link

`#file/m1/<level>/<card>/<recording>`. At most 134 characters with the address, about 100 for most levels. The digit is the version of the link. A game that meets a higher one says "Update first". Older versions of the game call it damaged and do nothing.

- **level**: size, cut-outs, obstacles, colors, goals, moves, seed, face, two title tiles. One level has exactly one spelling, and the reader writes it again to compare. A sum of 18 bits catches letters lost on the way.
- **card**, optional: face, moves, seconds, and whether the sender drew the level.
- **recording**, optional: up to 600 letters, accepted and not read. Room for a replay. The seed and the board are in the level, so it only needs the swaps.
- There is no free text. A link cannot say anything but a face and two words from our own lists.
- Anybody can write any card. The game says "Best moves: 7. Best time: 0:48." and never that somebody proved it.
- `TYPES`, `FIRST` and `SECOND` may only grow at the end (the word lists are full at 32). Changing what an old link deals, in `madeBoard` or `dealBoard`, makes old results unfair: give it a new `VERSION`, and keep reading the old one. New obstacles need a new digit too, because an older game cannot draw them.

Not paintable: folded gate, seed pod, permit, printer jam.

## Asking a grown-up

Every made link leaves through `askGrownUp(then)` in `app.mjs`. It says yes for now. With the age question it becomes `then=>door.need('share',then)`, and nothing else changes.

## Fair

- The seed decides the board and the refills. No tools, folds, shuffle, coworker, streak or gifts.
- Everyday hints try each move and know what falls in next. On these boards they only know what anybody can see.
- Moves are moves made, so a memo that gives one back changes nothing.
- The clock runs only while a move can be made. It stops while pieces fall, a sheet is open or the game is out of sight. So calm mode and slow phones lose nothing. It never ends a game.
- The two records, moves and time, are kept apart. They may come from two games.
- No coins or stars. The first own level puts a stamp on the plans, the first friend's level turns the tape to gold. Each comes once.

## The gauge

24 games by the sofa player of `casual-player.mjs`, a few milliseconds at a time. It keeps how many moves each took, so changing the moves needs no new games. At least 85% within the moves is gentle, 50% just right, 20% tough, less very tough. Until somebody touches the moves, they follow the drawing and stay just right.

## Where it is kept

In `unfolded-makes-v1`, **not in the save**. Each player on a shared device has their own, see [profiles.md](profiles.md). Older versions refuse a whole save with a field they do not know, see [fit-rollback.md](fit-rollback.md). They never look at this key. For the same reason the opening at level 114 leaves no mark in the save. Up to 30 own levels and the last 20 of friends. A level nobody has beaten yet is replaced by its next try; a beaten one stays.

**Backup file.** The shelf is one text in front of the save: `{"version":"makes1:…", … ,"version":2}`. When a name comes twice, `JSON.parse` keeps the last one, so older versions read the same save as ever. Tried with the code before this change. Loading a backup adds its levels to the shelf and never removes one.

The shelf is not in the cloud copy, which is switched off. "Start over" leaves the shelf alone.

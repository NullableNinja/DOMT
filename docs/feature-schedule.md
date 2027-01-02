# When features arrive

Board rules and paper folds belong to the levels. This table covers everything else. It lives in `dist/schedule.mjs`, and every toast, badge, tab and prompt asks `isOpen(save, id)`.

## Before

| Level | What a new player met |
|---|---|
| 1 | Swapping, Rocket, medals on the win sheet |
| 3 | Shuffle, Shredder note and a toast for every obstacle destroyed, stacked on the slime card. First free Scissors |
| 4 | Coins and shop, all five tabs (Daily with a red dot), Benefits with nine tiles, Drawer with Stamps, Payday and After Hours, Night Mail prompt, Golden Paper on the level card, Super Confetti meter |
| 5 | Three tools, coworker gauge and its "ready" toast, on top of the first fold |
| 6 | Payday prompt on Home |
| 10 | First coworker, bonus case, second Payday room, weekend Redline prompt, Super Confetti at ten wins |
| 11 | Coworker lesson on the level card |
| 35 | Gold seals |
| 50 | Second HQ floor |
| 55 | Redline race prompt |

Ten or more features were open by level 6, and several cards carried two or three at once.

## After

| Level | Feature | Until then |
|---|---|---|
| 3 | Shuffle, no card. It is a labelled button | No button |
| 7 | Tools and the shop | Gifts go in the desk and are counted on the card |
| 13 | Punch clock on Home, with the time card | No stamps |
| 19 | Coworker gauge and Staff | Hires wait and are named on the card |
| 21 | Payday, no card. It is the next stop after the second boss | Rooms wait |
| 29 | Case of the Week, at the top of Events | Nothing is collected. The save key is still `shredder` |
| 36 | Super Confetti | Streak counts and the effect works, without labels |
| 43 | HQ and Renovations | Repairs and coin finds wait |
| 49 | Golden Paper | Kept quietly, count on the card |
| 57 | Bonus cases and stamps | Cases wait |
| 64 | Gold seals | Pays quietly if earned, count on the card |
| 72 | Trips, wardrobe, profile | Tiles say when they open |
| 78 | After Hours, Night Mail, Misprints | Letters wait |
| 86 | Case of the Day and errands | Tab says when it opens |
| 93 | Redline's races | Tile says when it opens |
| 102 | Weekly contests, under Weekly extras on Events | Tiles say when they open |
| 109 | Extra shifts | Tab says when it opens |
| 123 | Mini games | Row on Events says when it opens |
| 129 | Weekly goals | Row on Events says when it opens |
| 152 | Pets and folded gems. Every player gets this card once, however far along | No door on Staff. Gems are worked out from the save, so nothing is lost |

Daily, races, events and shifts come last because their boards use rules from later levels. At level 24 a daily puzzle has 2.2 untaught rules on average, and 15% have none. At level 90 that is 0.75 and 62%. These figures use the campaign before its rules were spread out, so check them again after that change.

## How an introduction is timed

- It shows on Home or between winning and the next level, one picture, one sentence and one button. Earned prizes are listed under the sentence.
- Never on a boss level or a level ending in 1 or 5.
- Never when the next level opens with its own card (a new rule, fold or boss). It waits for the next calm level.
- Always at least 6 levels after the previous introduction, even after a wait. So later ones can slide, and tab labels move with them.
- Shuffle and Payday open at their level on their own (`QUIET_START`). They are never written to the save marker. Their two cards made room for the punch clock, so a new player sees three cards by level 28 instead of four.
- On levels 1–10 nothing opens over the board. New powers get a paper label (`labels.mjs`), and only the crate at 4, the fold at 5 and the boss at 10 open with a card.
- Free-retry help after two losses is the one exception. It is only a button on the loss sheet.
- The install link stays in the Drawer and never prompts.

## Folds

The card of a new fold plays a small board (`fold-art.mjs`). `folds-test.mjs` replays each one on the engine. Then a label points at Fold, and the usual arrow marks the most useful fold on that board (`folds.mjs`). Skip ends it, and so do three moves of the player's own. Origami Fusion and Carbon Copy need powers, so their guide waits for a chance for up to four more levels.

Fold opens the last fold used. The row under the board switches to another. A second tap anywhere on the column, row or mirror folds, and a long swipe does it in one go.

`save.seen` holds three optional marks for each fold: `fold-<id>-met` (card played past, so a retry does not repeat it), `-used` and `-skip`. The unused-fold tip on a loss needs `-used`. Folds used before these marks existed are only known from boards still in the save. Older builds refuse to import a file with these marks.

## The path

`stops.mjs` puts the side stops in order. The bonus case earned in the last world follows the fifth level of a world, and Payday follows the boss. `nextStop(save)` gives the next thing to play and `stopsFor(save, world)` lists a world. A stop is left out until its feature is open, can be turned down with one tap, and never blocks the next level.

`save.path = {from, skip, world}` is optional. An older save starts at its current level, so nothing behind it is pushed. `skip` is the level whose stop was turned down last, and `world` is how many worlds have been celebrated.

Coin pieces (`coins.mjs`) start at level 26 with one line on the opening card. Up to four pieces on a first try carry a coin (`tile.coin`) and the board keeps the count (`board.purse`, at most 12). It is paid with the win. Coins are only marks, and `coins-test.mjs` checks that they change no board.

## Events

The Events page (`events-ui.mjs`) lists today, this week and this month. It opens at level 29 with the Case of the Week (`caseweek.mjs`) as its one headline. Goals and the two contests fold into Weekly extras, and only the next closed feature is listed. It links to the existing daily, Employee of the Week and Redline's Revenge screens. `events.mjs` holds the rules and `minigames.mjs` the three games.

`save.events = {cards, weeks, best, met}` is optional. Cards are filed by local month and weeks by local Monday, and neither is ever removed, so a clock that moves finds its old entry and each prize is paid once. Prizes left on an older card or week are paid at the next start. A week stores its three goals on the first visit. Practice never counts.

The punch clock (`punch.mjs`) shows the same time card on Home. The first win of a local day stamps it. Prizes are at 2, 7, 12, 18 and 24 stamps. Players part way through the older order get the clock as their next introduction.

Players with the whole old office, or past level 200 when these arrived, get all three at once and see a single card (`newsDue`).

## Saves

`save.schedule = {open: {id: level introduced}}` is optional. Without it, a save at level 4 or above has every feature open and sees no introductions. Level 3 has Shuffle. "Lost progress? Pick a chapter" clears the marker, which also opens everything. Older builds refuse to import a file that contains the marker, as with any newer save field.

Run `node schedule-test.mjs` after changing the campaign. It prints where each introduction lands.

Shop shelves open by level on their own, without an interruption: see shop.md.

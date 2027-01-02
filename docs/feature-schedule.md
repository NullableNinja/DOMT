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
| 20 | Today's File, no card. A row on the punch clock's card and a card on Events | No row |
| 21 | Payday, no card. It is the next stop after the second boss | Rooms wait |
| 29 | Case of the Week, at the top of Events | Nothing is collected. The save key is still `shredder` |
| 36 | Super Confetti | Streak counts and the effect works, without labels |
| 43 | HQ and Renovations | Repairs and coin finds wait |
| 49 | Golden Paper | Kept quietly, count on the card |
| 57 | Bonus cases and stamps | Cases wait |
| 64 | Gold seals | Pays quietly if earned, count on the card |
| 72 | Trips, wardrobe, profile | Tiles say when they open |
| 78 | After Hours, Night Mail, Misprints | Letters wait |
| 86 | Errands | Row on Events says when they open |
| 93 | Redline's races | Tile says when it opens |
| 102 | Weekly contests, under Weekly extras on Events | Tiles say when they open |
| 109 | Extra shifts | Tab says when it opens |
| 123 | Mini games | Row on Events says when it opens |
| 129 | Weekly goals | Row on Events says when it opens |
| 152 | Pets and folded gems. Every player gets this card once, however far along | No door on Staff. Gems are worked out from the save, so nothing is lost |

Races, events and shifts come last because their boards use rules from later levels. Today's File can come early because its boards only use what levels 1 to 20 teach.

## How an introduction is timed

- It shows on Home or between winning and the next level, one picture, one sentence and one button. Earned prizes are listed under the sentence.
- Never on a boss level or a level ending in 1 or 5.
- Never when the next level opens with its own card (a new rule, fold or boss). It waits for the next calm level.
- Always at least 6 levels after the previous introduction, even after a wait. So later ones can slide, and tab labels move with them.
- Shuffle, Today's File and Payday open at their level on their own (`QUIET_START`). They are never written to the save marker. Their two cards made room for the punch clock, so a new player sees three cards by level 28 instead of four.
- On levels 1–10 nothing opens over the board. New powers get a paper label (`labels.mjs`), and only the crate at 4, the fold at 5 and the boss at 10 open with a card.
- Free-retry help after two losses is the one exception. It is only a button on the loss sheet.
- The install link stays in the Drawer and never prompts.

## The path

`stops.mjs` puts the side stops in order. The bonus case earned in the last world follows the fifth level of a world, and Payday follows the boss. `nextStop(save)` gives the next thing to play and `stopsFor(save, world)` lists a world. A stop is left out until its feature is open, can be turned down with one tap, and never blocks the next level.

`save.path = {from, skip, world}` is optional. An older save starts at its current level, so nothing behind it is pushed. `skip` is the level whose stop was turned down last, and `world` is how many worlds have been celebrated.

Coin pieces (`coins.mjs`) start at level 26 with one line on the opening card. Up to four pieces on a first try carry a coin (`tile.coin`) and the board keeps the count (`board.purse`, at most 12). It is paid with the win. Coins are only marks, and `coins-test.mjs` checks that they change no board.

## Events

The Events page (`events-ui.mjs`) lists today, this week and this month. It opens at level 29 with the Case of the Week (`caseweek.mjs`) as its one headline. Goals and the two contests fold into Weekly extras, and only the next closed feature is listed. It links to the existing errands, Employee of the Week and Redline's Revenge screens. `events.mjs` holds the rules and `minigames.mjs` the three games.

`save.events = {cards, weeks, best, met}` is optional. Cards are filed by local month and weeks by local Monday, and neither is ever removed, so a clock that moves finds its old entry and each prize is paid once. Prizes left on an older card or week are paid at the next start. A week stores its three goals on the first visit. Practice never counts.

The punch clock (`punch.mjs`) shows the same time card on Home. The first win of a local day stamps it. Prizes are at 2, 7, 12, 18 and 24 stamps. Players part way through the older order get the clock as their next introduction.

Players with the whole old office, or past level 200 when these arrived, get all three at once and see a single card (`newsDue`).

## The weekly ladder

Each story has a source (`caseladder.mjs`): something a move already does, such as clearing flames or making Rockets. `collectItems` reads the frames of a finished move and never changes a board. Amounts are boards played times the source's measured rate, so every source takes as long. To retune, run `weekly-sim.mjs` and change `rate` or `RANKS`. Ranks may get easier, never harder, and a rank's gems may rise, never fall, because gems are worked out from old weeks again on every start. New sources go at the end of `SOURCES`.

`save.benefits.case.weeks[week]` is `{n, p, r?, t, k, q}`: the source, the items found and the ranks paid. `n` and `p` are the items and steps of weeks played before the ladder. A week that was under way keeps its share of progress. Some weeks the ladder wears a shape (`caseshape.mjs`): an egg that hatches, or a castle or fountain built piece by piece. The week decides which and the rank decides how far, so nothing is saved for it. What the card last showed is a bookmark on this device, `unfolded-shape-v1`. Why it looks like this, and what a season could add, is in `weekly-event-design.md`.

## Seasons

From February 2027 each month has a name, a look on the map and a four-page story that opens with the weekly stories. It is not in the table, because it is no feature to learn: it has one card a month, at least six levels after any introduction, and only for somebody who has finished a weekly story or is past level 100. Nothing new is saved. See `seasons.md`.

## The weekly story, a page a day

Items, totals and prizes are paid at once. Only the reading waits: page one is out on Monday and page six on Saturday (`pages.mjs`). Somebody who starts late reads everything they have earned. Pages follow the first ten boards' worth of items, not the ranks. How far they have read is a bookmark on this device, `unfolded-page-v1` = `{week, page}`, and never part of the save. Home says "A new page" when one comes out. Finished weeks stay in Back issues, worked out from `save.benefits.case.weeks`, so nothing new is saved. New stories go at the end of `caseweek-story.mjs`.

## Today's File

One small board for each local date, the same for everybody. `today-table.mjs` holds the level and deal for each day and `tools/today-file.mjs` makes it. File 1 is 1 January 2027, and there are 400. After the last one the table starts again, so add more before February 2028: `node tools/today-file.mjs 800`. Never change a day that is already in it, or links sent for that day stop matching.

- The first win pays 80 coins. Another go is free, and the best result stands: moves to spare, then points. There is no run of days, and no goal asks for it.
- No coworker, tools, rank or equipment, and only the two folds taught by level 20.
- `save.day` keeps its shape and gains `spare`. The board in it is checked against the table every time.
- A file begun before midnight can be finished and pays for its own day.
- It replaced the Case of the Day. One that was half played on the day of the update can be finished for its old prize. Wins count toward Morning editions as before, and unused Excused days are bought back for 80 coins each.
- A link is `#file/t<day>/<score>/<moves to spare>/<coworker>`. Links to past days are practice, and the older `c` and `d` links still open.

## Saves

`save.schedule = {open: {id: level introduced}}` is optional. Without it, a save at level 4 or above has every feature open and sees no introductions. Level 3 has Shuffle. "Lost progress? Pick a chapter" clears the marker, which also opens everything. Older builds refuse to import a file that contains the marker, as with any newer save field.

Run `node schedule-test.mjs` after changing the campaign. It prints where each introduction lands.

Shop shelves open by level on their own, without an interruption: see shop.md.

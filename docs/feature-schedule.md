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

| Level | Feature | Card | Until then |
|---|---|---|---|
| 3 | Shuffle | No, a labelled button | No button |
| 5 | The opening bonus stage, for new players. Coins only, no stamp | No, a stop after level 5 | Shown locked on the map |
| 7 | Tools and the shop | Yes, one row for each tool | Gifts go in the desk and are counted on the card |
| 11 | Payday | No, the stop behind the first boss | Shown locked on the map |
| 11 | HQ, with one bare spot for each finished world | No, "World complete" leads straight to it | The tab says when it opens |
| 13 | Punch clock on Home, with the time card | No, it says "Punch in" | No stamps |
| 15 | First bonus stage with a stamp. Stamps are kept at HQ, marked open at 16 | No, a stop halfway up the map | Shown locked on the map |
| 22 | Coworker gauge and Staff | Yes | The boss sheet gives the first day. The card puts the first hire on duty |
| 35 | Rescue in place of every fourth bonus stage: seventy seconds, or 36 moves without the clock | No, its start card says it in two sentences | The quiet bonus stage |
| 31 | Today's goals | No, three ticks on the punch clock | No goals |
| 37 | Case of the Week, at the top of Events | Yes | Nothing is collected, and ranks are paid as they are reached. From then on its bar hangs under the top row of the map. The save key is still `shredder` |
| 45 | Rush Hour in place of every second bonus stage: one minute, or 20 moves without the clock | No, its start card says it in one sentence | The quiet bonus stage |
| 53 | Super Confetti, and with it the gifts for wins in a row | Yes | The count shows from three wins in a row, with its paper chain and nothing to tap. The effect works, without labels. See `win-streak.md` |
| 80 | First cup of hot cocoa, a gift from the boss. The next ones come at 100, 120 and so on | Yes, after the boss | The button beside Play is not there |
| 102 | Bring along | No, a paper label on its button, once | No button and no shop rows. Owned Head starts can be used before |
| 108 | Golden Paper | Yes | Kept quietly, count on the card |
| 119 | Gold seals | No, the level card states the extra goal | Pays quietly if earned |
| 122 | Trips, wardrobe, profile | Yes | Tiles say when they open |
| 128 | Today's File. At 45 before version 3.0, and whoever had it then keeps it | No, a card on the page for today that says what it is | The page for today names it from level 108 |
| 136 | Night Mail, Misprints | Yes | Letters wait |
| 154 | Pets and folded gems. Every player gets this card once, however far along | Yes | The Pets tab is not in the bar before this. Gems are worked out from the save, so nothing is lost |

The first 100 levels have eleven features and four cards, 15 or more levels apart. After that a card comes every 14 levels or more, until pets. They used to have 15 features and 13 cards. Nobody loses a feature they already had: an opened one stays in `save.schedule.open`.

The boards of Today's File only use what levels 1 to 20 teach. What opens when, with everything new in 3.0, is in [whats-open-when.md](whats-open-when.md).

Nothing worth seeing is given silently. Each card lists what was kept. Redline's portraits and pins earned before Golden Paper, and misprinted badges earned before Night Mail, are shown one at a time once their page opens (`queueKept` in `collect.mjs`). Night Mail's card counts its waiting letters, and Home points to them.

Retired: errands (86), Redline's races (93), the two weekly contests (102), extra shifts (109) and mini games (123). `RETIRED` in `schedule.mjs` keeps their marks valid in saves. `retired.mjs` sends every old door and link to Events, and shows a run that was already going once, under Today, until it is finished. To bring one back, give it a row in `SCHEDULE`, its card in `intros.mjs` and its actions in `ACTIONS`, and drop it from `retired.mjs`.

What they gave is still there:

| From | Now |
|---|---|
| Redline portraits (20) | Beat level 55, 105, 155 and so on to 1,005. Races won before still count |
| Race and weekend scenes (26) | Offered with each portrait or pin, then kept in Redline's file on the Stamps page |
| Redline's pins (6) | One for every 5 days with all three goals done. A set in the Collection |
| Night Mail letter 6 | Beat Redline in any review, from level 30 |
| Coins from contests and games | Today's goals and the time card |

## How an introduction is timed

- It shows on Home or between winning and the next level, one picture, one sentence and one button. Earned prizes are listed under the sentence.
- Never on a boss level or a level ending in 1 or 5.
- Never when the next level opens with its own card (a new rule, fold or boss). It waits for the next calm level.
- Always at least 6 levels after the previous introduction, even after a wait. So later ones can slide, and tab labels move with them.
- The features marked No open at their level on their own (`QUIET_START`). They are never written to the save marker.
- On levels 1–10 nothing opens over the board. New powers get a paper label (`labels.mjs`), and only the crate at 4, the fold at 5 and the boss at 10 open with a card.
- Free-retry help after two losses is the one exception. It is only a button on the loss sheet.
- The install link stays in the Drawer and never prompts.

## Folds

The card of a new fold plays a small board (`fold-art.mjs`). `folds-test.mjs` replays each one on the engine. Then a label points at Fold, and the usual arrow marks the most useful fold on that board (`folds.mjs`). Skip ends it, and so do three moves of the player's own. Origami Fusion and Carbon Copy need powers, so their guide waits for a chance for up to four more levels.

Fold opens the last fold used. The row under the board switches to another. A second tap anywhere on the column, row or mirror folds, and a long swipe does it in one go.

`save.seen` holds three optional marks for each fold: `fold-<id>-met` (card played past, so a retry does not repeat it), `-used` and `-skip`. The unused-fold tip on a loss needs `-used`. Folds used before these marks existed are only known from boards still in the save. Older builds refuse to import a file with these marks.

## The path

`stops.mjs` puts the side stops in order. A world is five levels, a bonus stage, five levels with the boss, then Payday, the coin stage. Payday starts after level 10 and the numbered bonus stages after level 15, because a boss has to open them. After level 5 a new player finds the opening bonus stage (`opening-bonus.mjs`). Whoever already had Paydays keeps the welcome Payday there, and nobody gets both. All of them stand on the map at full size, so there is no Payday list. `nextStop(save)` gives the next thing to play and `stopsFor(save, world)` lists a world. Every stop can be turned down with one tap, and never blocks the next level.

Early bonus stages only use rules their world has taught. `bonus-early.mjs` replaces the arrangements that came too soon, and `bonus-early-test.mjs` checks all of them. Stamps opens by itself at level 16, without a card.

`save.path = {from, skip, world}` is optional. An older save starts at its current level, so nothing behind it is pushed. `skip` is the level whose stop was turned down last, and `world` is how many worlds have been celebrated.

Coin pieces (`coins.mjs`) start at level 26. Up to four pieces on a first try carry a coin (`tile.coin`) and the board keeps the count (`board.purse`, at most 12). It is paid with the win. Coins are only marks, and `coins-test.mjs` checks that they change no board.

## Marks on pieces

Coins, the week's item and Golden Paper ride on pieces. They are decoration: no board, color or random number depends on them. `marks.mjs` decides which kinds a board carries.

- Two kinds at most. Golden Paper comes every fourth level and brings coins, so the week's item waits there.
- One new kind at most. The first time a kind is on a board, a callout points at that very piece. It never blocks a swipe, and a tap or a move puts it away. Played past within a second, it comes back once. The other kinds wait for the next level.
- This goes by what the player has been told and not by the age of the save, so a save from before the schedule gets it too. It is not one of the tips that "Hide future tips" turns off, because there are only three.
- Levels 1 to 10 have no callout, so a kind nobody has explained does not appear there.

`save.seen` gains `mark-gold`, `mark-coin` and `mark-item`. A board gains `told`, the kind it explained. Both are optional and checked in `transfer.mjs`. The older `seen.coins` is still accepted and no longer used.

Press and hold anything on the level screen for its name and one sentence (`guide.mjs` has the words, `tags.mjs` the paper tags). The pause sheet has "What's on this board".

## Events

The Events page (`events-ui.mjs`) has the Case of the Week and a button to Today. Everything that is new each day is on one page behind the punch clock (`today-page.mjs`): the stamp with a peek at tomorrow's and the best one soon, the goals, Today's File, a pet at the door, letters and the next page. Paydays stand on the map. Only the next closed feature is listed. The Events tab opens with the Case of the Week for new players, and stays for saves that had it from level 13 (`schedule.open.events`: 1 new, 2 had it).

**Time card** (`events.mjs`). The first win of a local day stamps it and pays at once. `stamps.mjs` says what: a big prize at stamps 2, 7, 12, 18 and 24, and something small and different on most other days. A month is worth about 475 coins, as before. Stickers come in the same order for everybody. Each of the three rows of eight brings one Confetti, once, and a full sheet leaves a stamp on My badge. Every prize is on the card in advance. Any days count.

**Today's goals** (`daygoals.mjs`). Three a day, chosen on the first visit from things normal levels do, and sized to the player. Each pays when it is met (30, 25 and 25 coins) and all three add 40. They replaced the errands and the weekly goals. Practice never counts.

`save.events = {cards, weeks, best, met, today, done}` is optional. Cards are filed by local month and never removed, so a clock that moves finds its old card and each prize is paid once. `card.t` counts the stamps paid, and is missing on months that ended under the older rules. `today` is the current set and `done` marks the dates each goal paid, by month. `weeks` is only kept for what it paid. The first start after the change pays finished errands, every weekly goal that had been started, and this month's stamps.

Players who knew the busier office see one card about the change (`newsDue`).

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

## Two devices: what may not vanish

`canAdvance()` in `dist/cloud.mjs` lets a copy take the place of another by itself only if nothing a player owns gets less. Otherwise sync stops and asks, and the two slips of that question (`records.mjs`) show level, coins, stars, wins, stamps, cards, gems, gold pieces and trips. Everything new in 3.0, with the test in `two-devices-test.mjs`:

| What | Where in the save | Rule |
|---|---|---|
| Cards, prizes of full sets, opened packs, scraps found and spent | `cards`, every collection, also one from a later version | `keepsCards` |
| The prize of a full collection (`c-office`, `c-away`) | `rewards.treasures` | `keepsRewards` |
| What the week found, paid ranks, what wins in a row added, the place in the race | `benefits.case.weeks[w]`: `k`, `q` and `n` | `keepsCase` |
| The best result of a Rush Hour, a rescued friend | `stamps[n]` | The stamps: none missing, none lower. Each prize is paid against the stamp, so never twice |
| Gems for stars | Nowhere. They are worked out from `stars`, less what the owned pets cost | The stars may not fall (`keepsGems`, and `stars` itself) and no pet may go (`keepsPets`), so no gem is paid twice or lost |
| The best row of wins | `stats.row` | May not fall |
| A board from a later version | `shelved` | `keepsShelf` |
| Hearts in the scrapbook | `seen['fav-…']` | `keepsFavorites` asks before a scrapbook is emptied. Fewer hearts need no question: taking one out is the player's own choice, and sync by itself only follows a copy that came from this one |
| The card about gems for stars and the line on the win sheet were shown | `seen['star-gems']`, `seen['star-line']` | None. At worst it is said once more |
| When something opened | `schedule.open` | None, except for pets. It follows from the level, and nothing is paid for it |
| Own levels, recorded games, minutes played, age answer, clock off, visits | Beside the save, for each player on this device | None. They never leave the device, so neither choice touches them |

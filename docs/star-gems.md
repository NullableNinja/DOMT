# Star gems, the scrapbook and the grown-ups' corner

## Star gems

Every 10 stars are 5 Folded Gems. They are worked out from the stars in the save (`WAYS` in `dist/gems.mjs`), so stars won long ago count. What it does to the pet prices is in [gems-and-pets.md](gems-and-pets.md).

- **Told once**, in one card with the total, to players who already have the Pets tab, after the first level of an update and as the one piece of news of that visit. Everybody else meets it on the Pets card at level 154.
- **A finished level with a star missing** says so on its sheet: "2 more stars here. 4 to go for 5 gems". Before the Pets tab it says only the first half.
- **The win sheet** has "+5 gems for 10 stars" only on the win that reaches a step. The news of gems afterwards leaves those out.
- **Missing stars**, behind the world button on the map: finished levels with one or two stars, nearest first to the world the map shows. Levels that were skipped are not in it. The first win that leaves stars behind has one line that leads there too, "2 more stars here"; later ones only when nothing else is new on that sheet, and never under a boss. Closing the list comes back to the win. Code: `stars-left.mjs`, `stars-left.css`.

## Scrapbook

A heart on the win sheet and on a finished level's sheet, from level 160 (`scrapbook` in `schedule.mjs`, a quiet start that is never written to the save; whoever has a heart keeps the book at any level). Up to 200, newest first. The whole card plays the level; its heart takes it out. `scrapCard()` in `scrapbook.mjs` draws one card from plain values and knows nothing about the campaign, so own levels can use it with their own picture, button and heart.

## Grown-ups' corner

Settings, behind a sum: two digits times one, 108 at most, a new one after a wrong answer and none twice before all had their turn. `gate.mjs` is the one gate for the whole game. `newSum()` gives `{a,b,text,answer}` for a sheet of its own, `createGate({modal,grown})` brings the sheet too. `ask(then,{back,own:true})` is for somebody's own settings and is skipped when `grown()` says they are known to be 16 or over. Nobody is known yet: claude/first-start knows the age group, so pass `grown:()=>age.ageGroup()==='grown'` to `createCorner` in `app.mjs`.

- **Whose settings:** with two or more players their faces stand first, and everything below belongs to the one picked: “Play time for Ben”. Opened by somebody of 16 or over it starts with the first player under 13, or else under 16. Anybody else starts with themselves, after the sum. Setting somebody else's time writes only their `unfolded-playtime-v1~<id>`, never their save or the note of their cloud copy. One player alone sees the page as it was. Checks: `playtime-test.mjs`, `tools/corner-check.cjs`.
- **Play time a day:** off, or 15, 30, 45, 60, 90 minutes. Only time with the game in front and a touch in the last two minutes counts. Nothing is counted while it is off.
- **The reminder** comes before a new board, or on the map after one. Never on a board that has begun, and a half played one can always be finished. Two equal buttons. Ten more minutes count from the tap.
- **Stop for today** leads to a quiet picture: Pip, a moon, "All saved. See you next time." A tap anywhere opens the map, without cards or news. Play brings the reminder again.
- **Somebody of 16 or over** with "Ask a grown-up to go on" switched on still gets the sum before more minutes. They asked for it.
- **Ask a grown-up to go on** puts the sum before the ten minutes. Without it this is a reminder and no lock.
- **Lock Reset progress** puts the sum before "Start over?". Importing a save and the recovery copies are not locked; both keep a copy of the current game.
- **The clock:** time is measured by a clock nobody can set. The day is the local day. Days that turn out not to have come yet are added to today, so turning the clock forward and back wins nothing. Somebody who leaves it a day ahead does get a fresh day.

Rules: `playtime.mjs`. Screens: `corner.mjs`, `corner.css`. It lives in `localStorage` under `unfolded-playtime-v1`, outside the save. `keyFor()` is the only place with that name. It asks `slot()` in `people.mjs`, so each player on a shared device has a limit and a count of their own. Playing on as somebody else is not held up.

## Save fields and the way back

No new field. Three kinds of mark in `save.seen`:

| Mark | What | An older version |
| --- | --- | --- |
| `star-gems` | The card about stars has been shown | Plays on. Leaves it out of a backup, so the card may come once more |
| `star-line` | The line on the win sheet has been shown once | The same. The line may come once more |
| `fav-<level>` | A favorite, in the order picked | Plays on and keeps it on the phone. Leaves it out of a backup and the cloud. "Show all tips again" there clears the hearts |

Older versions throw unknown names out of `seen` before they check a file. A new name anywhere else would make them refuse the whole backup. This version asks before a sync replaces a scrapbook with an empty one.

**Spent star gems.** `pets.own` keeps the price that was paid, and older versions accept any pet at its listed price without comparing it with what was earned. So the save opens, backups and sync work and every pet stays. The balance shows 0, never less. Gems earned there first make up the difference, and only then does the number rise. Pets for a deed still move in. Back on this version the whole balance is there again. Nothing has to be put online beforehand.

A full book of 200 is 3,200 bytes, in a backup of 222,575 at level 9,990. The limit is 4 MB.

Checked with `node star-gems-test.mjs <older dist>` and `node scrapbook-test.mjs <older dist> …` against main (2.9.3) and claude/next-30 (2.9.4, 039bfa2).

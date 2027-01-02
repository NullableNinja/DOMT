# Wins in a row

![The map, the goals of a level, two win sheets and the page about it](win-streak.jpg)

Two things, kept apart, and no second word for either.

| | The count | The ball |
| --- | --- | --- |
| Words | "12 in a row" | "10 of 10 lit" |
| Picture | A paper chain, one link for every win | Ten tiles |
| What it is | New levels won one after the other | What the next new level starts with: a Rocket at 5, Super Confetti at 10 |
| A loss | Ends it | Ten goes to five, less goes to none |
| Code | `streak.mjs` (rules), `streak-ui.mjs`, `streak.css` | `ladder.mjs`, `ball.mjs` |

The count is `straightWins()` from `ladder.mjs`. Start powers did not change, so neither did any win rate.

## Where it is seen

- **Play on the map:** a tag on the corner of the button.
- **The goals of a level:** the same tag, over the edge of the card.
- **In the level:** the number at the ball. Before the ball there is a small tag in the same spot. Nothing is over the board.
- **The win sheet:** the count plays first. A big paper tag drops in, a link joins the chain and the number goes up by one, just before the first star. It stays about half a second and settles into its row: the number, then the gift or "3 more wins: Crosscut". A gift turns the row gold. The ball is no longer on this sheet, and the other small things of a later level (`win-row.mjs`) keep their own row.
- **10, 25, 50 and 100** are bigger each time: the chain hangs across the screen, paper confetti in its colors, a longer fanfare. 1.2 seconds at most (`streak-show.mjs`). After 100 every 25, 50 and 100 takes its turn.
- The big tag never catches a tap, and any tap or key ends it, so the next level is never further away. In calm mode there is only the row and its note.
- **Records and the badge page:** the best row.

It looks hotter from 5, 10 and 20. From three wins in a row, never before.

## Gifts

From the day the ball is introduced (level 53).

| Wins in a row | Gift |
| --- | --- |
| 3 | 10 coins |
| 5 | Scissors |
| 10 | Confetti |
| 15 | Crosscut |
| 20 | 50 coins |
| 25 | Confetti |
| 30 | Scissors, Crosscut |
| 40 | 100 coins |
| 50 | Scissors, Crosscut, Confetti |
| 75 | 200 coins |
| 100 | 200 coins, Scissors, Crosscut, Confetti |
| 125 and every 25 | 100 coins, Confetti |

Every win from the third also adds as many coins as there are wins in the row, up to 10. All of it is in the one coin total of the sheet. Each gift is paid by the win that reaches it, so an old save that is already at 42 is not paid for the ones it passed. Before level 53 the count has its moment too, but no gift. The gifts took the place of the old quiet tools (Scissors every five wins, Confetti at ten).

No Folded Gems: they are worked out from records and not handed out.

### What it is worth

`node streak-report.mjs 60 160 6`, real boards and real pay, six players for each line.

| First tries won | Without the row | The row adds | 5 levels a day | 10 a day | 20 a day | Tools a level, in coins (before) |
| --- | --- | --- | --- | --- | --- | --- |
| 74% | 86 to 92 coins a level | 4.4 | +4.8%, 21 coins a day | +5.0%, 41 | +5.1%, 74 | 3.8 (4.2) |
| 84% | 87 to 93 | 6.0 | +6.5%, 29 | +6.8%, 55 | +6.9%, 101 | 6.1 (6.9) |
| 91% | 87 to 93 | 8.3 | +8.9%, 40 | +9.3%, 76 | +9.5%, 139 | 8.0 (9.1) |
| 95% | 87 to 93 | 10.0 | +10.8%, 48 | +11.3%, 92 | +11.5%, 169 | 8.2 (8.6) |

Levels 300 to 420 and 1,000 to 1,120 are half a point lower. Bonus stages, Today's File, case ranks and events are not counted, so the true shares are a little smaller. `streak-test.mjs` holds the line at 90%: at most a tenth more coins, and no more tools than before.

## The first levels

The count shows from three wins in a row, with the chain, and nothing else: no card, no rule, nothing to tap. Gifts stay at 53. Levels 22, 31, 37 and 45 each bring something already, and tools are scarce before level 30 on purpose.

## Losing

The sheet of a lost level says nothing about the count, beyond the rows that were there before (Pip catches the ball, or a Streak saver if the player owns one). Keep going and the saver bring back the whole count, as they always did. Coming back pays no gift twice. Restarting after a move ends the count, and the question before it says so.

Replays, practice, Today's File, bonus stages, Payday and events neither add nor break.

## The best row

`stats.row` is the longest row that is over. It is written when a lost board is given up for a new one, because until then the row can come back. The running row counts as the best as soon as it is longer, so "New best!" shows exactly once in a run, from five wins on. The very first row has nothing to beat and is not cheered.

The older field `longest` stays as it is. Older versions check it against the tiles, and after a caught ball it could be up to five too high. A save without `stats.row` starts from `longest`.

## Going back to a version without this

One new field: `stats.row`, a whole number. It appears with the first win after the update.

| An older version | |
| --- | --- |
| Opening and playing | Works. Nobody reads the field |
| Making or opening a backup, and the cloud | Refused: `row` is an unknown name in `stats` |

A way back needs, in the old code: a **higher** version number, `row` in `allowedStats` in `dist/transfer.mjs`, and in `canAdvance` in `dist/cloud.mjs`:

```js
if((b.stats?.row||0)<(a.stats?.row||0))return false;
```

**Best done first:** put these two lines online in the release before. Players lose nothing on the way back: the tiles, `longest` and all gifts stay.

# What a new level pays

`node streak-report.mjs 60 160 6`, real boards and real pay (stars, coin pieces, bosses, medals, golden paper, clocking in, the day's wins, Payday). Without bonus stages, Today's File, case ranks and events, so real income is a little higher and the shares a little smaller.

| Levels a day | First tries won | Without both | Wins in a row | Spare moves | All together | A day |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 84% | 93 | +6.0 (6.5%) | +5.0 (5.5%) | 104 | 498 |
| 5 | 91% | 93 | +8.3 (8.9%) | +5.3 (5.7%) | 107 | 513 |
| 10 | 84% | 88 | +6.0 (6.8%) | +5.0 (5.7%) | 99 | 913 |
| 10 | 91% | 89 | +8.3 (9.3%) | +5.3 (6.0%) | 102 | 940 |
| 20 | 84% | 87 | +6.0 (6.9%) | +5.0 (5.8%) | 98 | 1,643 |
| 20 | 91% | 87 | +8.3 (9.5%) | +5.3 (6.1%) | 101 | 1,692 |

Levels 300 to 420: the same within half a point for each.

**What the office takes** (`fitout.mjs` on its own branch): every finished world, ten new levels, leaves one spot. A spot costs 200 to 800 coins on the first floor (470 on average) and 500 to 900 after that (700 on average). That is 47 and then 70 coins a level, of the 98 to 107 a level pays. Before these two additions it was 70 of about 90.

## A coin for every spare move

![The goals turn over to Reward, and coins leap out of the spare powers](spare-coins.jpg)

- One coin for each move that is left with the **first** win of a level. Bosses too.
- Only the player's own moves (`spare-coins.mjs`): not bought ones (+5) and not the ones Pip lends after losses (+3, +5). Moves a coworker brings count, as they do for stars.
- No cap. The seeded player of the report has about five left.
- `finishBoard()` pays it, together with the win. The show only shows it: the goals turn over to "Reward", and when the spare powers go off, big coins leap out of them and stream up into it (`docs/coins-in-flight.md`). Skipping it, or closing the game in the middle, pays the same.
- The show is as long as before. In calm mode the number just rises.
- The win sheet has it in its total. It is named ("7 moves to spare: +7") up to level 100, and only when no other prize is listed.
- Practice, replays, Today's File, bonus stages and Payday pay none.
- Nothing new is saved.

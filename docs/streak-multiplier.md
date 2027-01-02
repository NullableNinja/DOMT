# Win in a row, find more. And the week's race

![The bar, the multiplier and the race](streak-multiplier.jpg)

Both belong to the Case of the Week and begin at level 148 (`OPENS` in `times.mjs`, see whats-open-when.md). Before it the week is exactly as it was. There is no card: the tag on the bar, and one line above Play the first time a row finds more, through `later.mjs`. In the week of the update that line is left out, because that week cannot remember it.

## The multiplier

The row of wins (see [win-streak.md](win-streak.md)) multiplies what a new level finds for the weekly event.

| Wins in a row before the level | Finds |
| --- | --- |
| 0 to 2 | x1 |
| 3 | x2 |
| 5 | x3 |
| 10 | x5 |

- **What Play shows is what you get.** The level counts with the row that stood on Play, not with the win it adds.
- **Paid by the win.** During a level everything counts once, as before. A lost level keeps that, and the sheet says nothing about the multiplier.
- **Only new levels.** Replays count once, or the same easy level would be the best one.
- **Tough levels count double already.** Together it is x6 at most, and the row never adds more than eight everyday levels' worth to one level. The caps touch about 1 level in 100 for a keen player.
- **It goes with the row.** What saves a row today (keep going, Streak saver) keeps the multiplier too. Nothing new is sold, and no offer mentions it.

Seen on the event's page (the current ticket large), as a tag on the event bar, on the win sheet ("+12 x3"), and on the map, where the number jumps from +4 to +12 before the bar fills. In calm mode everything is simply there.

Code: `times.mjs` (rules), `times-ui.mjs`, `times.css`. `finishBoard` calls `timesItems` once, just before the row grows.

## More ladder at the top

**Gems and the golden keepsake stay special.** When a row helps, ranks 11 to 23 ask for more (`LONGER` in `caseladder.mjs`): rank 12 for 28 levels' worth instead of 20, rank 20 for 97 instead of 70. Ranks 1 to 10 and 24 are the same for everybody. A rank is reached on the longer ladder with everything found, or on the old one with what was found without a row, whichever is sooner (`needOf`). So nobody needs more than before, and what is missing never grows.

*One thing to know:* while the old ladder is the nearer one, the items of the row do not bring that rank closer, and the bar moves less than the number that was found. That is about 1 helped level in 8 for a casual player and 3 or 4 in 10 for a regular one.

The prizes of ranks 1 to 24 are unchanged. Twelve more follow (`PLUS` in `caseladder.mjs`): 80 to 200 coins each, and at 28 a golden keepsake of another source (its own when an egg took the place of it). No gems. After rank 36 there is 60 coins for every 60 levels' worth. The new ranks show from rank 20 on.

**Nobody gets less.** Before, every eight levels after rank 24 paid 60 coins. Items found without a row still reach each of those ranks at the same moment (`needOf`). `times-test.mjs` checks it for every source up to 1,000 levels a week.

## The race

- **Who:** the people who play on this device, and five from the office marked "From the office". Their numbers are in a table (`WEEKS` in `race.mjs`), lie there from Monday and never move. No strangers, no server.
- **Nobody is last:** the last place belongs to the paper plant. It finds nothing. At the same number people stand before the office, and whoever plays before the others.
- **First place** takes 19 to 22 levels' worth, which a casual player passes in most weeks with a few wins in a row.
- **Monday's prize** goes by what was found: 10 coins for anything at all, then 20, 30, 40, 60, 80, 100 and 120 at ranks 1, 5, 8, 10, 14, 20 and 24. The place only brings a ribbon.
- Only for whoever has reached level 148. Paid at the first start of the new week. It is told once, through `later.mjs`, in the place of the prompts above Play, and stays as a line under the race all week.
- The first race is the week of 28 December 2026, so the day of the update has one too.

### The family

`app.mjs` gives the race `people.family(look)` from `people.mjs` once, right after `people.tidy()` and before a save is loaded (`raceFamily`). It reads the other saves on this device and writes nothing. Somebody without a nickname goes by the name of the face, with "Plays here" under it. An office character whose face is taken is replaced by another.

## What a week brings

`node weekly-sim.mjs measure <file>`, then `node times-report.mjs <file>`: real boards, 2,000 weeks for each player. Before > after.

| Player | Levels' worth found | Rank | Coins (average) | Extra, as a share of level coins | Gems | Keepsake | Golden keepsake | Place | First |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| child (6 wins, 68%) | 8 > 10 | 6 > 7 | 141 > 176, with Monday 213 | +13.3% | 5.1 > 7.1 | 3% > 12% | 0% > 0% | 3 | 1% |
| casual (15 wins, 80%) | 17 > 29 | 11 > 12 | 294 > 337, with Monday 403 | +8.1% | 10.9 > 13.1 | 87% > 100% | 0% > 0% | 1 | 88% |
| regular (40 wins, 86%) | 42 > 95 | 16 > 18 | 415 > 488, with Monday 577 | +4.5% | 20.9 > 26.4 | 100% > 100% | 0% > 45% | 1 | 100% |
| keen (98 wins, 92%) | 117 > 364 | 22 > 32 | 600 > 1220, with Monday 1340 | +8.4% | 33.7 > 40.0 | 100% > 100% | 100% > 100% | 1 | 100% |
| keen, at the very top (98 wins, 95%) | 138 > 487 | 23 > 34 | 609 > 1474, with Monday 1594 | +11.2% | 36.0 > 40.0 | 100% > 100% | 100% > 100% | 1 | 100% |

- A level pays about 90 coins; the share is measured against that.
- **A few more gems than before**, and the golden keepsake for a regular player in a bit under half of the weeks. The most a week can pay is unchanged.
- Owned keepsakes pay 200 coins.

## The save, and the way back

**No new name anywhere.** In a week of the ladder the old number `n` was always 0. It now holds `16 x (items that came from the row) + (place in the race, once the week is over)`, see `noted` in `caseweek.mjs`. The place is also the mark that Monday's prize is paid. `n` only grows, so the cloud's rule for it already protects both. (The week of 28 December may still hold a number from the oldest rules; there it is 1,000 + the place.) The factor on a win sheet is worked out again from the row.

Version 2.9.4 reads such a save. `n` is at most 960,015 and 2.9.4 accepts up to 1,000,000.

**What 2.9.4 pays too much.** It gives 60 coins for every eight levels' worth after rank 24 and applies that to multiplied numbers, for every week that holds them, past ones included, at the first start and once. Measured with its own code:

| Week | Coins too many |
| --- | --- |
| Regular player | 0 |
| Keen, middle week | 1,140 to 1,200 |
| Keen, one week in ten | about 1,700 |
| The very top, middle week | about 1,950 |
| The very top, best of a hundred | about 3,000 |

(Measured before ranks 11 to 23 became longer. Since then 2.9.4 would also pay some of those ranks early, gems and the golden keepsake included.)

To avoid all of it the way back needs one rule in `pay` of `caseweek.mjs`: for weeks from 2975 on, count `k - floor(n / 16)` instead of `k`, at every rank. Ranks that were reached with a row are already paid and stay.

The branch claude/rollback-300 has this rule. Its author must be told if the 16 in `noted` or week 2975 ever changes.

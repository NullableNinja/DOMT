# Win in a row, find more. And the week's race

![The bar, the multiplier and the race](streak-multiplier.jpg)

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

Ranks 1 to 24 are unchanged. Twelve more follow (`PLUS` in `caseladder.mjs`): 80 to 200 coins each, and at 28 a golden keepsake of another source (its own when an egg took the place of it). No gems. After rank 36 there is 60 coins for every 60 levels' worth. The new ranks show from rank 20 on.

**Nobody gets less.** Before, every eight levels after rank 24 paid 60 coins. Items found without a row still reach each of those ranks at the same moment (`rankOf`). `times-test.mjs` checks it for every source up to 1,000 levels a week.

## The race

- **Who:** the people who play on this device, and five from the office marked "From the office". Their numbers are in a table (`WEEKS` in `race.mjs`), lie there from Monday and never move. No strangers, no server.
- **Nobody is last:** the last place belongs to the paper plant. It finds nothing. At the same number people stand before the office, and whoever plays before the others.
- **First place** takes 19 to 22 levels' worth, which a casual player passes in most weeks with a few wins in a row.
- **Monday's prize** goes by what was found: 10 coins for anything at all, then 20, 30, 40, 60, 80, 100 and 120 at ranks 1, 5, 8, 10, 14, 20 and 24. The place only brings a ribbon.
- Paid at the first start of the new week. It is told once, through `later.mjs`, in the place of the prompts above Play, and stays as a line under the race all week.
- The first race is the week of 28 December 2026, so the day of the update has one too.

### One line for whoever merges claude/profiles

In `dist/app.mjs`, right after `people.tidy();` and before the save is loaded:

```js
import {raceFamily} from './race.mjs';
raceFamily(look=>people.family(look));
```

Without it there is one player. Tried in a scratch merge with claude/profiles at 41c66d4: three people, own numbers, no face twice.

## What a week brings

`node weekly-sim.mjs measure <file>`, then `node times-report.mjs <file>`: real boards, 2,000 weeks for each player. Before > after.

| Player | Levels' worth found | Rank | Coins (average) | Extra, as a share of level coins | Gems | Keepsake | Golden keepsake | Place | First |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| child (6 wins, 68%) | 8 > 9 | 5 > 7 | 134 > 172, with Monday 207 | +13.6% | 5 > 7 | 1% > 11% | 0% > 0% | 3 | 2% |
| casual (15 wins, 80%) | 17 > 29 | 11 > 14 | 294 > 362, with Monday 433 | +10.3% | 11 > 16 | 87% > 100% | 0% > 1% | 1 | 88% |
| regular (40 wins, 86%) | 42 > 95 | 16 > 21 | 415 > 584, with Monday 682 | +7.4% | 21 > 32 | 100% > 100% | 0% > 90% | 1 | 100% |
| keen (98 wins, 92%) | 117 > 364 | 22 > 32 | 600 > 1220, with Monday 1340 | +8.4% | 34 > 40 | 100% > 100% | 100% > 100% | 1 | 100% |
| keen, at the very top (98 wins, 95%) | 138 > 487 | 23 > 34 | 609 > 1474, with Monday 1594 | +11.2% | 36 > 40 | 100% > 100% | 100% > 100% | 1 | 100% |

- A level pays about 90 coins; the share is measured against that.
- **More gems than before**, because the gem ranks are reached sooner. The most a week can pay is unchanged.
- The regular player now reaches the golden keepsake in most weeks. Owned keepsakes pay 200 coins.

## The save, and the way back

**No new name anywhere.** In a week of the ladder the old number `n` was always 0. It now holds `16 x (items that came from the row) + (place in the race, once the week is over)`, see `noted` in `caseweek.mjs`. The place is also the mark that Monday's prize is paid. `n` only grows, so the cloud's rule for it already protects both. (The week of 28 December may still hold a number from the oldest rules; there it is 1,000 + the place.) The factor on a win sheet is worked out again from the row.

Version 2.9.4 reads such a save, starts it and moves no coin (checked with its own code). Nothing has to be patched. Known effect of going back: 2.9.4 pays 60 coins for every eight levels' worth after rank 24, and it applies that to multiplied numbers too, so a player with a very long row gets extra coins that week.

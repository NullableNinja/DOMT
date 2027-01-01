# The long file · Cases 3,001–10,000

**Status: planned and sampled, not calibrated.** `dist/endless-budgets.mjs` is empty, so players still get the older procedural boards. The new pages switch on when a full calibration fills that table. Run `node tune-levels.mjs all 3001 10000`.

## What the older boards were like

The previous generator was measured first: 640 levels with 200 simulated attempts each, then all 7,000 with 20 each.

| Measure | Older boards |
| --- | ---: |
| Win rate, all levels | 95.0% |
| Levels won in at least 98% of attempts | 4,815 of 7,000 |
| Levels won in under 75% | 350 |
| Levels won in under 60% | 168 |
| Bosses, win rate and median seconds | 87.6%, 106 |
| Different silhouettes in 50 levels, lowest and average | 17, 28 |
| Neighboring levels with the same silhouette | 495 |

Win counts for single levels in the 20-attempt pass are rough. The worst cases were ink presses on narrow boards. Case 9,500 won 8% of 200 attempts. Cases 8,850, 9,750 and 9,950 won none of 20.

## The plan

- Each ten cases form a wave: opener, build, a short rest in the fifth, sixth or seventh case, a climb, a peak and a boss. Every 50 cases have one hard file, and the boss after it is easier.
- Half the rests are paper fasteners. The others are single-rule practice boards.
- Any 50 levels in a row use 50 silhouettes and at least 44 scenarios. A silhouette stays away for at least 90 levels and a scenario for at least 20. Twenty-five silhouettes are new.
- No board asks for more than four rules at once, counting obstacle types and terrain together.
- There are no new rules here. The roadmap adds those later.

## Targets

`AIMS` in `tune-levels.mjs` holds the targets. A level is scored on its win rate, the median share of moves left in wins, how many wins finish with three or fewer moves left, and its length. The win rate drifts from the top of each range to the bottom across the 7,000 levels.

| Part | Win rate | Moves left, at most |
| --- | --- | ---: |
| Opener and rest | 90–95% | 30% |
| Build | 78–88% | 20% |
| Peak | 65–75% | 12% |
| Boss | 72–82% | 15% |
| Hard file | 55–65% | 10% |

Fastener boards are allowed 40% because a single short goal cannot be made longer.

## Sample

Fifteen whole chapters spread over the range (150 levels) were tuned this way, then checked with 200 attempts each from players that had no part in choosing the deals. The sample was not repaired or confirmed, and its deals are not shipped.

| Part | Levels | Wins | Median moves left | Wins with three or fewer left | Median seconds | Lowest level |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| All | 150 | 78.3% | 20% | 40% | 80 | 47% |
| Opener | 15 | 90.4% | 30% | 19% | 65 | 83% |
| Rest | 15 | 89.4% | 33% | 41% | 29 | 81% |
| Build | 90 | 77.9% | 20% | 38% | 80 | 66% |
| Peak | 7 | 64.1% | 16% | 50% | 89 | 47% |
| Boss | 15 | 74.9% | 15% | 49% | 108 | 66% |
| Hard file | 8 | 59.1% | 16% | 47% | 80 | 49% |

36 of the 150 levels were more than three points outside their win range, nearly all on the hard side. The tuner now aims a little inside each range to correct for that, and the full run adds the confirm and repair passes. The hint won all 150 alone with at least one move to spare. Results per thousand levels and a list of the 20 lowest levels need the full run.

## How tuning works

1. Play each candidate deal with far more moves than it needs. The moves each run used show how it would end under every smaller budget, so one pass prices them all.
2. Change the goal first. Collections and boss health grow when wins are too quick or too loose, and shrink when a level drags. Then set the moves. Then try another deal.
3. Play the built-in hint alone, without tools or staff. It must win with at least one move to spare.
4. Check the shipped level with a different group of players. Outliers get 200 more attempts from a third group, and failures are dealt again.

Every attempt includes Pip's two extra moves. Tools, folds, staff powers, purchases and account perks are excluded, so real players have it easier. Times are modeled, not measured on people.

```sh
TUNE_DIR=~/tune WORKERS=4 node tune-levels.mjs all 3001 10000
node tune-levels.mjs verify 3001 10000 checks.json
ALL=1 node long-file-test.mjs checks.json
```

Progress is saved after every level. Run the same command again to continue. Expect roughly five hours with four workers on an idle four-core machine. The estimate comes from a timed 30-level run and the repair rate in 1,001–2,000.

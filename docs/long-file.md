# The long file · Cases 3,001–10,000

Every level from 3,001 to 10,000 has a fixed, measured deal in `dist/endless-budgets.mjs`. They switch on together, when no level is missing. Boards already in play when that happens stay as they were. The [Print Shop](fourth-thousand.md) has since taken over 3,001–4,000, so players meet these deals from 4,001.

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

Rests and openers are meant to be generous. Do not trim their moves or enlarge their goals because a player with a coworker has moves to spare. `longPage(level).part` names them.

## Results

100 attempts per level from players that had no part in choosing the deals, 700,000 in all. They won 561,295 (80.2%). Attempts took 18.4 turns on average. Left is the median share of moves left in wins. Close is the share of wins with three or fewer moves left.

| Levels | Wins | Left | Close | Median seconds | Lowest level |
| --- | ---: | ---: | ---: | ---: | ---: |
| 3,001–4,000 | 80.4% | 20% | 40% | 79 | 53% |
| 4,001–5,000 | 80.4% | 20% | 39% | 82 | 51% |
| 5,001–6,000 | 80.0% | 20% | 40% | 80 | 51% |
| 6,001–7,000 | 80.2% | 21% | 39% | 81 | 48% |
| 7,001–8,000 | 80.1% | 21% | 39% | 81 | 51% |
| 8,001–9,000 | 80.0% | 21% | 39% | 83 | 51% |
| 9,001–10,000 | 80.1% | 20% | 40% | 81 | 53% |

| Part | Levels | Wins | Left | Close | Median seconds | Lowest level |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Opener | 700 | 91.5% | 29% | 22% | 72 | 78% |
| Rest | 700 | 91.0% | 33% | 38% | 41 | 73% |
| Build | 4,200 | 79.8% | 20% | 40% | 81 | 51% |
| Peak | 560 | 67.1% | 16% | 48% | 96 | 51% |
| Boss | 700 | 74.9% | 16% | 45% | 106 | 59% |
| Hard file | 140 | 59.2% | 13% | 52% | 104 | 48% |

With 100 attempts a single level can be off by about ten points from luck alone. 300 levels are more than eight points outside their win range. 869 leave over five points too many moves, and 873 have under 30% close finishes. 527 run longer than 110 seconds.

Sixteen levels won half or less in this review. Each got one more move and won 55–72% of 400 further attempts. 28 levels were dealt again because a terrain change matched their neighbor, and case 3,019 was dealt once more because it asked for four goals. Their rows here come from new games with the same review players.

Try these on a phone first. They had the lowest win rates in the review:

6,029 · 6,979 · 4,029 · 5,479 · 6,179 · 7,519 · 7,729 · 8,052 · 5,929 · 6,279 · 6,829 · 7,529 · 7,979 · 3,179 · 3,279 · 3,679 · 3,729 · 4,269 · 4,379 · 5,729

## Varied goals, 9,001–10,000

More than half of the levels above asked for one color plus a board of obstacles. From 9,001 that is 22%. The others use goals from earlier levels: orders for two or three colors, the four mail rules, and terrain or parcels without obstacles on top. `dist/fun-file.mjs` applies them to the planned page and `dist/fun-budgets.mjs` holds the deals. A thousand is listed there only when all of it is ready, and older boards in play finish as they were.

`fun-levels.mjs` measures, plans, tunes, checks and judges. Besides win rate and moves left it counts droughts (five turns without progress), turns with a single good move, big moments (a pair of powers, three powers at once or a chain of five), near misses and comebacks.

```sh
TUNE_DIR=~/fun node fun-levels.mjs measure 8001 9000   # then plan, tune, check, write, judge, report
ALL=1 node fun-test.mjs
```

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

Progress is saved after every level. Run the same command again to continue. The full run took about six and a half hours with three workers. `RUNS`, `PASSES` and `WORKERS` are explained at the top of the script.

### One power at the start

Refills are fixed for each level, so the deal that suits a plain player best often wins by luck. A single power at the start changes what falls next: a streak's Rocket, a cocoa's Popper or a Super Confetti a player brings, and the luck is gone. So every tuner plays a candidate with the Rocket too, and points it costs count against the deal (`rocket-cost.mjs`).

Where that is not enough, the power starts on another space. `tune-rocket.mjs` finds the levels it costs more than seven points, tries twenty spaces and then the whole board, and keeps the one nearest the middle that leaves the level as hard as it is without the gift. A Super Confetti is paid for, so it has to make the level easier. It writes `dist/rocket-spots.mjs` and `docs/rocket-spots.csv`. Bosses, other gifts and boards already dealt are not touched.

```sh
node tune-rocket.mjs 301 1000        # after dealing a stretch again
LEVELS=27,49 node tune-rocket.mjs    # only these
node power-test.mjs 301 1000         # lists what any single starting power still spoils
```

`rocket-spot-test.mjs` fails when a listed level was dealt again and its space has not been measured since.

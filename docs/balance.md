# Timing and difficulty for cases 1–300

See the [follow-up benchmark](late-balance.md) for cases 301–1,000.

Each of the first 300 cases was played 200 times using the shipped puzzle resolver. The 60,000 simulated attempts won 84.8% overall. Across all attempts, median modeled play time was 65.5 seconds. Nine in ten took at most 101.1 seconds.

| Department | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds |
| --- | --- | ---: | ---: | ---: | ---: |
| Lost & Found | 1–50 | 91.5% | 12.5 | 50.0 | 79.9 |
| Accounting | 51–100 | 85.5% | 16.3 | 66.2 | 99.3 |
| Human Resources | 101–150 | 82.9% | 17.7 | 71.4 | 107.7 |
| Records | 151–200 | 83.2% | 16.1 | 67.8 | 100.2 |
| IT Support | 201–250 | 82.4% | 16.6 | 69.1 | 98.6 |
| Executive | 251–300 | 83.5% | 16.9 | 69.3 | 110.2 |

## Cases worth watching on a phone

The five lowest simulated win rates were case 176 (58.0%), case 139 (60.0%), case 229 (60.0%), case 169 (63.0%), case 249 (63.0%). These are the first places to check whether targets and counters are legible, especially on a smaller screen. The campaign deliberately alternates lighter files with more involved assignments. The intended rise in difficulty is measured over departments.

## How the playtest works

- Every run starts from the same shipped layout for its case, with Pip’s two starting moves. There are no activated skills, tools, folds, extra lives, extra moves purchased, or office bonuses. Board objects that award a move still work.
- An independent seeded player follows marked openings, then scores visible matches, goals, blockers, cargo paths, seams, powers and opportunities to make specials. It never checks a refill, simulates a candidate action, or calls the hint solver. Lapse probability varies from 4% to 20% by player. During a lapse, it picks a random legal action. Other choices include score noise. Scripted early lessons may take identical routes. The CSV reports unique observed route fingerprints.
- Durations include every valid turn through the result, wins and losses. The model adds 1.6 seconds for reading a marked move or 1.75–2.65 seconds for an ordinary decision, plus small random input and deliberation delays. It adds time for swaps, clear and refill waves, power flights, boss attacks, gravity effects and the result using the game's animation events. Simultaneous launches overlap. It excludes menu navigation, loading, reading dialogs, failed swipes and pauses.
- This is an estimate of active play. A simulated player can see every legal move and does not misread art or struggle with a touch gesture. The results cannot establish actual human win rates or phone performance. With 200 independent trials, sampling uncertainty near an 80% win rate alone is about six percentage points in either direction at 95% confidence.
- Calibration used a separate seed range with extended budgets to find long-tail retries. Cases with extreme retry rates were reseeded or given a simpler color palette without changing their silhouettes or missions. Move budgets were tuned individually, retaining at least five moves of margin for the separate no-tool hint test. Every case affected by subsequent budget changes was replayed. The release benchmark is a regression check, not a blind evaluation.

## Reproducing the measurements

Run from the repository root with Node 24.

```sh
node balance-test.mjs 200 /tmp/domt-run.json
node balance-report.mjs /tmp/domt-run.json
node campaign-test.mjs
```

The benchmark logs host execution time separately. Every stage’s first simulated route is also replayed through full animation recording to check that event-only recording and normal play produce the same state and duration. The raw results include win status, elapsed turns, modeled seconds, net moves spent and a route fingerprint for each trial. See [the first 300 cases](balance.csv) and [the separate bonus-stage results](bonus.csv).

## With everything a player brings

The numbers above are for the bare board with two extra moves. From level 60 at the latest, version 2.7 added so much on top that levels were hard to lose. Since January 2027 `dist/crew.mjs` holds one budget for all help: two extra moves, one coworker skill that takes a move and works once, and up to two starting powers. Office equipment and Pip's help come on top when a level is played again.

`sim/measure.mjs` plays careers with the real save code, 50 levels each from 61, 101, 301, 701, 1,501, 2,901 and 3,501, with streaks, equipment and all 24 coworkers. Full tables are in `sim/result.txt`.

| Player | Levels | First tries won | Tough files | Bosses | Wins with 3 or fewer moves left |
| --- | ---: | ---: | ---: | ---: | ---: |
| Usual player, version 2.7 | 6,900 | 99.2% | 99.2% | 100% | 2.1% |
| Usual player, now | 13,800 | 87.4% | 77.3% | 81.5% | 25.8% |
| Usual player who never uses a skill | 2,100 | 83.2% | 71.5% | 72.4% | 32.5% |
| Usual player with a free Popper | 2,850 | 89.4% | 79.8% | 84.9% | 22.1% |
| Usual player with Rocket, Popper and Super Confetti | 2,850 | 97.0% | 96.2% | 98.2% | 7.0% |
| Careful player who tries every swap in their head | 950 | 96.9% | 96.2% | 96.8% | 10.0% |

Hot cocoa and Bring along came later. A small sample of 550 levels each, on the new boards above level 3,000 too, gives first tries of 88.7% with cocoa always warm, 92.7% with cocoa and one power-up brought along, and 90.5% with two brought along. Single numbers can be off by about 3 points.

The rows for three starting powers are from before the limit of two places, so that start can no longer happen. The rows from level 3,501 were played on the older boards there.

Random legal swaps win 26.1% of first tries. A weak player passes 98.1% of levels within three tries and was never stuck after eight.

22 of 24 checks pass. The two misses are known and accepted:

- First tries from level 61 are 92.3%, just over the limit of 92%.
- Three starting powers together win 97.0%, over the limit of 96%. Someone who spends coins on three powers should nearly always win, so this is a question of price and not of strength.

The skill strengths were chosen with the usual player. The random, weak, casual and careful players had no part in that. They are all simulations, so human results may differ.

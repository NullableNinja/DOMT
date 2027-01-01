# Timing and difficulty for cases 1–300

See the [follow-up benchmark](late-balance.md) for cases 301–1,000.

Each of the first 300 cases was played 200 times using the shipped puzzle resolver. The 60,000 simulated attempts won 91.2% overall. Across all attempts, median modeled play time was 64.1 seconds. Nine in ten took at most 107.2 seconds.

| Department | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds |
| --- | --- | ---: | ---: | ---: | ---: |
| Lost & Found | 1–50 | 96.7% | 12.1 | 46.9 | 93.5 |
| Accounting | 51–100 | 94.7% | 15.6 | 65.3 | 103.0 |
| Human Resources | 101–150 | 92.3% | 16.5 | 68.4 | 108.1 |
| Records | 151–200 | 90.0% | 17.2 | 70.9 | 111.0 |
| IT Support | 201–250 | 88.3% | 15.5 | 63.8 | 106.5 |
| Executive | 251–300 | 85.0% | 16.5 | 67.1 | 115.3 |

## Cases worth watching on a phone

The five lowest simulated win rates were case 281 (75.5%), case 273 (76.0%), case 292 (76.0%), case 260 (76.5%), case 266 (76.5%). These are the first places to check whether targets and counters are legible, especially on a smaller screen. The campaign deliberately alternates lighter files with more involved assignments. The intended rise in difficulty is measured over departments.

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

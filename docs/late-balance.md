# Timing and difficulty for cases 301–1,000

The visible-board player won 115,196 of 140,000 attempts (82.3%). A typical attempt lasted 74.8 modeled seconds, with 90% finishing in 107.3 seconds or less. Attempts averaged 17.9 turns. The 70 boss encounters had an 75.3% win rate.

Each new chapter has ten different layouts and ten different scenarios. Twenty-two new silhouettes debut between 301 and 976. The table gives the first case for each silhouette. Each volume also adds combinations of a scenario and its extra rule. The count includes a scenario played on its own for the first time. Across these volumes there are 89 new combinations, with the last appearing at case 998.

| Volume | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds | New combinations | First appearance |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Rain Check | 301–350 | 83.0% | 17.2 | 72.4 | 109.4 | 7 | Unclaimed umbrella (301), Hourglass stand (326) |
| Small Change | 351–400 | 82.9% | 18.2 | 75.2 | 109.0 | 8 | Coin purse (351) |
| Lunch Break | 401–450 | 81.9% | 17.6 | 76.1 | 107.3 | 8 | Lunch pail (401), Alarm clock (426) |
| Sea of Paper | 451–500 | 82.9% | 17.1 | 70.7 | 101.2 | 8 | Archive trunk (451) |
| Low Battery | 501–550 | 82.0% | 17.4 | 70.9 | 104.8 | 4 | Power button (501), Mail cart (526) |
| Last Call | 551–600 | 82.4% | 17.0 | 71.7 | 104.2 | 8 | Board bell (551) |
| Cold Snap | 601–650 | 82.3% | 18.1 | 75.4 | 104.4 | 7 | Lost mitten (601), Open notebook (626) |
| Pay Day | 651–700 | 82.8% | 17.5 | 74.5 | 103.8 | 7 | Cash register (651) |
| Borrowed Time | 701–750 | 82.0% | 18.7 | 78.4 | 110.6 | 5 | Time badge (701), File folder (726) |
| Night Shift | 751–800 | 83.7% | 18.3 | 75.8 | 109.0 | 7 | Paper lantern (751) |
| Quiet Hours | 801–850 | 81.0% | 17.7 | 74.5 | 106.0 | 7 | Headphones (801), Rubber stamp (826) |
| The Seal | 851–900 | 82.4% | 18.7 | 77.5 | 110.3 | 7 | Director seal (851) |
| The Missing Day | 901–950 | 81.7% | 18.6 | 77.6 | 109.2 | 5 | Clock tower (901), Hour wheel (926) |
| Time Served | 951–1000 | 80.9% | 18.3 | 76.4 | 107.1 | 1 | Hour hand (951), Twin desks (976) |

## Where to watch for friction

The lowest win rates were case 676 (48.0%), case 576 (50.0%), case 926 (51.5%), case 626 (54.0%), case 776 (55.0%). The longest median times were case 739 (119.2s), case 499 (118.8s), case 523 (118.8s), case 895 (118.2s), case 328 (117.2s). Watch players on a phone for missed objectives, unreadable counters and power-ups triggered by accident. Each section has both short and involved cases, so the curve should be assessed over several chapters.

## How to reproduce

Run these commands with Node.js 24 from the repository root.

```sh
node balance-test.mjs 200 /tmp/late.json 301 1000
node late-report.mjs /tmp/late.json
node late-test.mjs
```

Each of the 700 new cases uses 200 attempts with the [same player policy and timing assumptions as the first 300](balance.md). Every attempt starts on the shipped board and includes Pip’s two extra moves. Tools, free shuffles, folds, staff skills, office upgrades, optional challenges and purchased moves are excluded. The player sees legal actions, scores visible opportunities and occasionally picks a random legal action. Each case’s first route is replayed with full animation events to check its result and modeled time. The first 300 cases have their [separate results](balance.csv). The [new case data](late-balance.csv) covers the next 700.

Timing estimates include decisions and board effects. They exclude menus, reading, pauses, missed swipes and device delays. Human results may differ. Initial seed tuning used a separate trial stream. Cases with poor win rates or large difficulty swings received budget adjustments and were replayed on the same benchmark. The report measures performance on the tuning set. The independent hint check plays each case once without Pip or any other bonuses and requires five moves to spare, plus a second-phase attack on each boss.

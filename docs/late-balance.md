# Timing and difficulty for cases 301–1,000

The visible-board player won 120,038 of 140,000 attempts (85.7%). A typical attempt lasted 56.1 modeled seconds, with 90% finishing in 94.2 seconds or less. Attempts averaged 13.5 turns. The 70 boss encounters had an 82.3% win rate.

Each new chapter has ten different layouts and ten different scenarios. Twenty-two new silhouettes debut between 301 and 976. The table gives the first case for each silhouette. Each volume also adds combinations of a scenario and its extra rule. The count includes a scenario played on its own for the first time. Across these volumes there are 134 new combinations, with the last appearing at case 992.

| Volume | Cases | Wins | Mean turns | Median seconds | 90th percentile seconds | New combinations | First appearance |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Rain Check | 301–350 | 86.7% | 14.4 | 60.6 | 99.2 | 20 | Unclaimed umbrella (301), Hourglass stand (326) |
| Small Change | 351–400 | 88.2% | 12.3 | 50.5 | 83.9 | 16 | Coin purse (351) |
| Lunch Break | 401–450 | 86.6% | 13.2 | 55.0 | 93.4 | 16 | Lunch pail (401), Alarm clock (426) |
| Sea of Paper | 451–500 | 86.9% | 13.2 | 54.4 | 89.8 | 15 | Archive trunk (451) |
| Low Battery | 501–550 | 87.5% | 12.7 | 51.0 | 88.7 | 12 | Power button (501), Mail cart (526) |
| Last Call | 551–600 | 87.9% | 11.8 | 49.5 | 84.0 | 16 | Board bell (551) |
| Cold Snap | 601–650 | 85.6% | 14.9 | 63.0 | 99.5 | 6 | Lost mitten (601), Open notebook (626) |
| Pay Day | 651–700 | 84.8% | 13.1 | 52.6 | 90.1 | 6 | Cash register (651) |
| Borrowed Time | 701–750 | 84.0% | 13.2 | 56.7 | 91.0 | 4 | Time badge (701), File folder (726) |
| Night Shift | 751–800 | 84.5% | 14.4 | 58.4 | 104.0 | 5 | Paper lantern (751) |
| Quiet Hours | 801–850 | 84.4% | 14.2 | 58.4 | 96.3 | 6 | Headphones (801), Rubber stamp (826) |
| The Seal | 851–900 | 84.5% | 13.2 | 54.4 | 94.1 | 5 | Director seal (851) |
| The Missing Day | 901–950 | 84.2% | 14.8 | 63.9 | 100.2 | 3 | Clock tower (901), Hour wheel (926) |
| Time Served | 951–1000 | 84.7% | 13.9 | 59.2 | 96.2 | 4 | Hour hand (951), Twin desks (976) |

## Where to watch for friction

The lowest win rates were case 420 (75.0%), case 809 (75.0%), case 828 (75.0%), case 872 (75.0%), case 882 (75.0%). The longest median times were case 1000 (130.6s), case 550 (122.1s), case 850 (119.5s), case 624 (117.4s), case 632 (116.2s). Watch players on a phone for missed objectives, unreadable counters and power-ups triggered by accident. Each section has both short and involved cases, so the curve should be assessed over several chapters.

## How to reproduce

Run these commands with Node.js 24 from the repository root.

```sh
node balance-test.mjs 200 /tmp/late.json 301 1000
node late-report.mjs /tmp/late.json
node late-test.mjs
```

Each of the 700 new cases uses 200 attempts with the [same player policy and timing assumptions as the first 300](balance.md). Every attempt starts on the shipped board and includes Pip’s two extra moves. Tools, free shuffles, folds, staff skills, office upgrades, optional challenges and purchased moves are excluded. The player sees legal actions, scores visible opportunities and occasionally picks a random legal action. Each case’s first route is replayed with full animation events to check its result and modeled time. The first 300 cases have their [separate results](balance.csv). The [new case data](late-balance.csv) covers the next 700.

Timing estimates include decisions and board effects. They exclude menus, reading, pauses, missed swipes and device delays. Human results may differ. Initial seed tuning used a separate trial stream. Cases with poor win rates or large difficulty swings received budget adjustments and were replayed on the same benchmark. The report measures performance on the tuning set. The independent hint check plays each case once without Pip or any other bonuses and requires five moves to spare, plus a second-phase attack on each boss.

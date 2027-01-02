# Employee Benefits · Cases 1,001–2,000

> These levels were dealt again to the schedule in [arrivals](arrivals.md). The plan and the boards are in [1,001–3,000](plan-1001-3000.md), and the results of 200 plays per level go into [learning-curve.csv](learning-curve.csv). Everything below describes the boards before that. Saves that hold one of them play it to the end, and it still counts as a source: `drawClassic` and the volumes deal those boards first, so that the new ones never repeat them.

These cases were retuned for closer finishes. The simulation won 160,235 of 200,000 attempts (80.1%), down from 89.9%. An attempt took 16 turns on average. The median modeled duration was 71.8 seconds and the 90th percentile was 108.6 seconds.

| Cases | First rule | Wins in 50,000 | Win rate | Median seconds |
| --- | --- | ---: | ---: | ---: |
| 1,001–1,250 | Linked clips | 39,948 | 79.9% | 71.8 |
| 1,251–1,500 | Punch ticket | 40,086 | 80.2% | 72.7 |
| 1,501–1,750 | Blotting paper | 39,975 | 80.0% | 74.2 |
| 1,751–2,000 | Split pin | 40,226 | 80.5% | 74.1 |

| Part | Cases | Win rate | Median moves left | Wins with three or fewer left | Median seconds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Rest, paper fasteners | 200 | 90.2% | 40% | 38% | 29.1 |
| Build | 600 | 79.9% | 21% | 42% | 74.8 |
| Peak | 80 | 67.9% | 16% | 50% | 95.6 |
| Boss | 100 | 75.0% | 16% | 49% | 99.9 |
| Hard file | 20 | 59.4% | 13% | 53% | 101.4 |
| All | 1,000 | 80.1% | 21% | 43% | 73.0 |

Before the change a typical win left 42% of the moves, and 20% of wins finished with three or fewer. Case 1,674 is the lowest at 52.5%. Play it and the hard files (1,029, 1,079 and every fiftieth case after) first on a phone.

The targets are in `AIMS` in `tune-levels.mjs`. With a five-point allowance, 79 cases are outside their win range, 152 leave too many moves and 79 have too few close finishes. Some miss on more than one count, so 265 cases are affected.

## Method

The policy scores only visible opportunities, including active marks, and sometimes picks a random legal move. Every case starts from its fixed deal with Pip's two extra moves. No items, folds, companion powers, shuffles, extra moves from purchases or account perks are used. Decision and animation estimates exclude reading, menus and device delays. Human results may differ.

`node tune-levels.mjs all 1001 2000` measured the old deals first. 12 boards are unchanged. For the rest it tried bigger goals first, then the move budget, then another deal. 638 cases needed another deal. Rules, scenarios, layouts, terrain and story did not change. 472 cases gained a color goal and 52 have a different number of obstacles. The hint alone still wins every case with at least one move to spare, and every boss still shows its second attack.

The review uses players that did not choose the deals. Five hard files that came out at or under 50% then got one more move. They won 60–66% of 600 further attempts. Each case's first route compares full frames with the headless resolver. The displayed estimates use each case's rounded lower median time.

The bonus simulation won 33,941 of 34,000 attempts across chapters 31–200. Stamps keep the best score under their existing chapter number. Prior endless boards in the newly authored range keep their serialized state. New endless play starts at case 2,001.

## Reproduce

Run from the repository root with Node.js 24.

```sh
node balance-test.mjs 200 /tmp/benefits.json 1001 2000
node expansion-test.mjs /tmp/benefits.json
node late-test.mjs
node chapter-test.mjs
node stretch-test.mjs
```

The stretch test checks all 9,000 opening boards from 1,001 through 10,000. It samples 180 full routes. Standard hints won 174 and alternate openings solved the other six. The remaining procedural deals have no full-route guarantee.

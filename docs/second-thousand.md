# Employee Benefits · Cases 1,001–2,000

The final visible-board simulation won 179,755 of 200,000 attempts (89.9%). An attempt took 11.3 turns on average. The median modeled duration was 46.3 seconds and the 90th percentile was 90.5 seconds.

| Cases | First rule | Wins in 50,000 | Win rate | Median seconds |
| --- | --- | ---: | ---: | ---: |
| 1,001–1,250 | Linked clips | 45,473 | 90.9% | 45.6 |
| 1,251–1,500 | Punch ticket | 45,211 | 90.4% | 45.8 |
| 1,501–1,750 | Blotting paper | 44,567 | 89.1% | 47.7 |
| 1,751–2,000 | Split pin | 44,504 | 89.0% | 46.1 |

Each ten-case chapter opens with a fastener and revisits one in the seventh slot. These short puzzles had a 96.2% win rate and a 19.1-second median. Bosses had an 88.4% win rate and an 82.8-second median. Watch case 1,974 (65% wins) and 1,918 (72%) first on a phone. All 1,000 new cases also have a deterministic hint route with at least five moves to spare, without staff or tools.

## Method

The policy scores only visible opportunities, including active marks, and sometimes picks a random legal move. Every case starts from its fixed deal with Pip’s two extra moves. No items, folds, companion powers, shuffles, extra moves from purchases or account perks are used. Decision and animation estimates exclude reading, menus and device delays. Human results may differ.

A calibration pass ran 200 routes per case with a 48-move cap. Budgets target a gentler opening and a tougher finish while preserving a five-move hint margin. A second pass used shipped budgets and the same player seeds. Case 1,766 was replayed after changing its deal and reducing the palette to five colors. The benchmark measures the tuning set. Each case’s first route compares full frames with the headless resolver. The displayed estimates use each case’s rounded lower median time.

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

The stretch test checks all 9,000 opening boards from 1,001 through 10,000. It samples 180 full routes. Standard hints won 171 and alternate openings solved the other nine. The remaining procedural deals have no full-route guarantee.

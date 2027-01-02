# How bosses fight

One move before a strike, the boss marks the spaces he will hit: two at first, three after half health. Clear a piece on a marked space, in any way, and that hit is blocked. Each blocked hit also hurts him. Whatever is still marked lands exactly there. Nothing lands anywhere else, except that five bosses (80, 130, 180, 230, 280) splash a neighbor of the hit with a new color.

That is the only rule. Every boss follows it, from level 10 to the end. The card says it in one line, and the first mark a player ever sees gets a callout. Press and hold a marked space to read what lands there.

## Where they aim

The rule never changes, so a boss's character is in where he aims. `dist/boss-aim.mjs` holds the whole table.

| Aims at | Bosses |
| --- | --- |
| Spaces side by side | Emberfold, The Sock Collector, Stapleton |
| One row | Boximus, Stampede, Byte |
| One column | Professor Hoot, Abacus, The Shredder, The Eternal Ticket |
| The corners | The Auditor, Dusty, Memo |
| The color you have most of | Pearl, Pep |
| A power-up and the pieces around it | Nibble, Karen, The CEO |
| The next diagonal | Redline |

The big bosses, 50 to 300 by fifties and every hundredth up to 1,000, have a character of their own: `dist/big-bosses.mjs` and [big-bosses.md](big-bosses.md). They may aim another way than the same boss does elsewhere, throw two things at once, and keep another beat. The Auditor at 400 aims a step in from two opposite corners, and a blocked mark hurts him twice as much there.

- At least one mark can always be answered with a swap that is on the board, unless nothing open can be cleared at all.
- A power-up can be marked, but a crate never crushes one. Bosses who throw crates at power-ups box them in.
- At most eight crates, glue spots, frost, staples or tape lie on a board at once, as before.
- A blocked hit takes 4% to 6.5% of full health, at least 5 points. Marks that sit far apart are worth more than marks one match can cover.

## For the engine

- `s.aims` lists the marks: `{i, type}` and `blocked: true` once answered. A board without `aims` is from before the marks. It keeps its unmarked strikes, health and moves and finishes as it always would have.
- Aiming takes nothing from the board's random stream. Equal choices are settled by the level and the turn.
- The weekly Redline fights and the practice sheets built from a recipe still use unmarked strikes. Their health was fitted to fixed move lists, and a fight in progress is replayed from its moves.

## Tuning

The marks make a fight easier for everyone, so each boss gets a little more health and a smaller move budget. These sit in `dist/boss-budgets.mjs` as an addition to the level's own sheet.

```sh
node tune-bosses.mjs                    # fits every boss of the campaign
node make-worker.mjs
node tune-bosses.mjs report             # measures again with other players and updates this page
LEVELS=10,20,30 node tune-bosses.mjs    # fits only these. Works with report too
```

Run all three again after anything changes a boss level's sheet, its obstacles or what bosses throw. The script plays each boss without marks first and aims for that win rate, so there is no old target to go stale. It keeps every boss between 76% and 86%, and bosses up to level 40 near 86% with about 75% or more for somebody who ignores the marks. `tune-curve.mjs` and the other level scripts go on fitting the plain sheet, without marks. Run them first.

Everybody plays like the usual player of `sim/measure.mjs`: two extra moves, and a coworker’s skill once, taking turns with everyone hired by that level. Before coworkers arrive at level 22 there is no skill. Half the players match on marks when they can. The other half never look at them. "Now" is the average of the two.

<!-- measured -->
| Levels | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Level 10 | 1 | 98.5% | 94.0% | 99.0% | 89.0% | 10.0 | 10 | 75.3% | 41.0 | 35.0 |
| Level 20 | 1 | 75.5% | 84.5% | 96.0% | 73.0% | 23.0 | 23 | 58.1% | 79.0 | 41.0 |
| Level 30 | 1 | 83.5% | 89.5% | 96.0% | 83.0% | 13.0 | 13 | 46.9% | 80.0 | 51.0 |
| Level 40 | 1 | 89.0% | 86.3% | 94.0% | 78.5% | 15.5 | 15.5 | 65.0% | 64.0 | 50.0 |
| Level 50 | 1 | 52.5% | 81.3% | 92.0% | 70.5% | 21.5 | 21.5 | 71.1% | 80.0 | 72.0 |
| Levels 60–300 | 25 | 68.3% | 80.9% | 93.1% | 68.7% | 24.5 | 10 | 55.3% | 80.9 | 67.9 |
| Levels 301–1,000 | 70 | 75.2% | 78.4% | 92.7% | 64.0% | 28.6 | 8 | 55.1% | 93.3 | 75.1 |
| Levels 1,001–2,000 | 100 | 79.2% | 78.8% | 93.0% | 64.5% | 28.5 | 12 | 53.9% | 94.5 | 75.6 |
| Levels 2,001–3,000 | 100 | 76.4% | 78.3% | 93.1% | 63.5% | 29.6 | 7 | 54.7% | 109.3 | 85.5 |
| Levels 3,001–4,000 | 100 | 76.3% | 78.8% | 94.1% | 63.4% | 30.6 | 12 | 55.3% | 111.9 | 86.5 |
| Levels 4,001–5,000 | 100 | 76.2% | 78.0% | 93.0% | 63.0% | 29.9 | 3.5 | 54.4% | 110.8 | 86.5 |
| Levels 5,001–6,000 | 100 | 78.9% | 79.7% | 95.0% | 64.5% | 30.5 | 9.5 | 54.5% | 114.2 | 88.0 |
| Levels 6,001–7,000 | 100 | 78.2% | 79.2% | 93.6% | 64.7% | 28.9 | 10 | 54.3% | 105.0 | 82.6 |
| Levels 7,001–8,000 | 100 | 78.2% | 79.5% | 93.3% | 65.7% | 27.6 | 10 | 54.4% | 104.8 | 82.6 |
| Levels 8,001–9,000 | 100 | 76.7% | 78.6% | 93.5% | 63.6% | 30.0 | 11.5 | 54.4% | 106.6 | 83.5 |
| Levels 9,001–10,000 | 100 | 78.3% | 79.5% | 93.2% | 65.7% | 27.5 | 11 | 55.1% | 100.4 | 79.7 |
| All | 1000 | 77.2% | 79.0% | 93.5% | 64.4% | 29.0 | 3.5 | 54.7% | 104.6 | 82.3 |

| Aims at | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| color | 101 | 77.8% | 78.8% | 93.0% | 64.5% | 28.5 | 7 | 60.0% | 104.1 | 82.3 |
| column | 165 | 77.1% | 78.6% | 92.5% | 64.6% | 27.9 | 3.5 | 61.4% | 102.5 | 83.3 |
| corners | 129 | 78.0% | 79.1% | 92.0% | 66.2% | 25.7 | 9.5 | 38.8% | 107.6 | 86.2 |
| diagonal | 300 | 77.9% | 78.6% | 92.9% | 64.3% | 28.6 | 8 | 44.1% | 105.7 | 82.4 |
| inner | 1 | 37.0% | 89.5% | 99.0% | 80.0% | 19.0 | 19 | 37.7% | 83.0 | 66.0 |
| near | 101 | 77.6% | 79.7% | 97.5% | 61.8% | 35.6 | 10 | 72.2% | 102.0 | 77.4 |
| powers | 99 | 75.4% | 80.0% | 94.4% | 65.6% | 28.7 | 10 | 65.5% | 103.8 | 79.7 |
| row | 102 | 76.5% | 78.7% | 94.1% | 63.4% | 30.7 | 14.5 | 61.8% | 105.7 | 82.8 |
| row+column+corners | 1 | 35.5% | 83.0% | 92.0% | 74.0% | 18.0 | 18 | 56.8% | 97.0 | 84.0 |
| row+corners+powers+column | 1 | 29.5% | 85.0% | 96.0% | 74.0% | 22.0 | 22 | 58.0% | 97.0 | 80.0 |

42 of 1000 bosses show a gap under 15 points. Two samples of 200 plays differ by about four points through luck alone.
<!-- end -->

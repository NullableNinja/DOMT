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
| Level 10 | 1 | 98.7% | 94.3% | 98.2% | 90.4% | 7.8 | 7.8 | 75.6% | 41.0 | 35.0 |
| Level 20 | 1 | 77.1% | 86.3% | 96.1% | 76.6% | 19.5 | 19.5 | 56.9% | 78.0 | 41.0 |
| Level 30 | 1 | 82.3% | 89.1% | 95.3% | 82.8% | 12.5 | 12.5 | 46.4% | 79.0 | 51.0 |
| Level 40 | 1 | 89.1% | 86.1% | 94.0% | 78.1% | 15.9 | 15.9 | 64.8% | 62.0 | 50.0 |
| Level 50 | 1 | 90.1% | 85.4% | 99.0% | 71.9% | 27.1 | 27.1 | 77.0% | 63.0 | 59.0 |
| Levels 60–300 | 25 | 78.3% | 80.1% | 92.1% | 68.1% | 24.1 | 10.2 | 54.2% | 81.4 | 67.9 |
| Levels 301–1,000 | 70 | 78.6% | 80.2% | 93.0% | 67.4% | 25.6 | 10.5 | 54.6% | 91.2 | 73.4 |
| Levels 1,001–2,000 | 100 | 78.0% | 79.0% | 91.9% | 66.0% | 25.9 | 2 | 55.0% | 96.7 | 76.9 |
| Levels 2,001–3,000 | 100 | 76.4% | 78.3% | 93.1% | 63.5% | 29.6 | 7 | 54.7% | 109.3 | 85.5 |
| Levels 3,001–4,000 | 100 | 76.3% | 78.8% | 94.1% | 63.4% | 30.6 | 12 | 55.3% | 111.9 | 86.5 |
| Levels 4,001–5,000 | 100 | 76.2% | 78.0% | 92.9% | 63.0% | 29.9 | 3.5 | 54.4% | 110.8 | 86.5 |
| Levels 5,001–6,000 | 100 | 78.9% | 79.7% | 95.0% | 64.5% | 30.5 | 9.5 | 54.5% | 114.2 | 88.0 |
| Levels 6,001–7,000 | 100 | 78.2% | 79.2% | 93.6% | 64.7% | 28.9 | 10 | 54.3% | 105.0 | 82.6 |
| Levels 7,001–8,000 | 100 | 78.2% | 79.5% | 93.3% | 65.7% | 27.6 | 10 | 54.4% | 104.8 | 82.6 |
| Levels 8,001–9,000 | 100 | 76.7% | 78.6% | 93.5% | 63.6% | 30.0 | 11.5 | 54.4% | 106.6 | 83.5 |
| Levels 9,001–10,000 | 100 | 78.3% | 79.5% | 93.2% | 65.7% | 27.5 | 11 | 55.1% | 100.4 | 79.7 |
| All | 1000 | 77.6% | 79.1% | 93.4% | 64.8% | 28.5 | 2 | 54.7% | 104.7 | 82.3 |

| Aims at | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| color | 100 | 77.8% | 79.1% | 92.7% | 65.4% | 27.4 | 7 | 60.0% | 103.6 | 82.0 |
| column | 166 | 77.4% | 78.7% | 92.6% | 64.8% | 27.8 | 2 | 61.8% | 102.7 | 83.5 |
| corners | 133 | 77.9% | 79.2% | 91.5% | 66.7% | 24.8 | 9.5 | 38.8% | 105.4 | 84.7 |
| diagonal | 300 | 77.7% | 78.7% | 92.7% | 64.7% | 27.9 | 9.5 | 44.1% | 105.8 | 82.3 |
| near | 101 | 78.2% | 79.9% | 97.6% | 62.1% | 35.5 | 7.8 | 72.2% | 103.1 | 78.0 |
| powers | 100 | 77.5% | 80.2% | 94.8% | 65.6% | 29.2 | 10 | 65.8% | 105.3 | 80.3 |
| row | 100 | 76.9% | 79.0% | 94.0% | 64.0% | 30.0 | 13 | 62.0% | 105.8 | 83.2 |

51 of 1000 bosses show a gap under 15 points. Two samples of 384 plays differ by about four points through luck alone.
<!-- end -->

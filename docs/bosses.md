# How bosses fight

One move before a strike, the boss marks the spaces he will hit: two at first, three after half health. Clear a piece on a marked space, in any way, and that hit is blocked. Each blocked hit also hurts him. Whatever is still marked lands exactly there. Nothing lands anywhere else, except that five bosses (80, 130, 180, 230, 280) splash a neighbor of the hit with a new color.

That is the only rule. Every boss follows it, from level 10 to the end. The card says it in one line, and the first marks a player ever sees get a label.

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
node tune-bosses.mjs                    # fits every boss through 4,000
node make-worker.mjs
node tune-bosses.mjs report             # measures again with other players and updates this page
LEVELS=10,20,30 node tune-bosses.mjs    # fits only these
```

Run all three again after anything changes a boss level's sheet, its obstacles or what bosses throw. The script plays each boss without marks first and aims for that win rate, so there is no old target to go stale. `tune-curve.mjs` and the other level scripts go on fitting the plain sheet, without marks. Run them first.

Half the simulated players match on marks when they can. The other half never look at them. "Now" is the average of the two.

<!-- measured -->
| Levels | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Level 10 | 1 | 98.5% | 94.0% | 99.0% | 89.0% | 10.0 | 10 | 75.3% | 41.0 | 36.0 |
| Level 20 | 1 | 92.5% | 80.0% | 90.0% | 70.0% | 20.0 | 20 | 64.8% | 56.0 | 57.0 |
| Level 30 | 1 | 93.0% | 81.8% | 93.5% | 70.0% | 23.5 | 23.5 | 41.9% | 46.0 | 42.0 |
| Level 40 | 1 | 92.0% | 85.0% | 91.5% | 78.5% | 13.0 | 13 | 68.5% | 58.0 | 54.0 |
| Level 50 | 1 | 77.5% | 76.5% | 94.5% | 58.5% | 36.0 | 36 | 72.8% | 85.0 | 67.0 |
| Levels 60–300 | 25 | 73.6% | 76.1% | 89.8% | 62.4% | 27.4 | 9 | 52.8% | 83.3 | 69.3 |
| Levels 301–1,000 | 70 | 74.9% | 75.8% | 90.5% | 61.2% | 29.3 | 11 | 54.3% | 92.5 | 74.2 |
| Levels 1,001–2,000 | 100 | 75.1% | 76.2% | 90.0% | 62.3% | 27.7 | 7 | 54.2% | 97.8 | 78.0 |
| Levels 2,001–3,000 | 100 | 73.5% | 74.6% | 91.2% | 58.0% | 33.2 | 5 | 54.8% | 110.0 | 85.9 |
| Levels 3,001–4,000 | 100 | 73.9% | 75.3% | 92.4% | 58.2% | 34.2 | 10 | 54.7% | 113.0 | 87.5 |
| All | 400 | 74.5% | 75.6% | 91.0% | 60.2% | 30.9 | 5 | 54.6% | 102.3 | 80.8 |

| Aims at | Count | Before | Now | Blocks | Ignores | Gap | Smallest gap | Marks blocked | Seconds before | Seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| color | 40 | 75.2% | 75.3% | 89.8% | 60.7% | 29.0 | 7 | 60.0% | 100.4 | 79.6 |
| column | 66 | 74.2% | 75.4% | 90.3% | 60.4% | 29.8 | 10 | 61.7% | 101.2 | 82.7 |
| corners | 53 | 74.7% | 75.4% | 89.0% | 61.8% | 27.2 | 5 | 38.3% | 102.2 | 82.5 |
| diagonal | 120 | 74.2% | 74.8% | 90.1% | 59.4% | 30.7 | 7 | 43.2% | 103.8 | 81.9 |
| near | 41 | 75.5% | 77.1% | 96.3% | 57.9% | 38.4 | 10 | 73.2% | 100.4 | 75.7 |
| powers | 40 | 74.7% | 78.5% | 94.2% | 62.7% | 31.6 | 10 | 66.0% | 102.8 | 77.8 |
| row | 40 | 73.4% | 74.7% | 90.4% | 59.0% | 31.4 | 10 | 62.3% | 103.0 | 82.0 |

30 of 400 bosses show a gap under 15 points. Two samples of 200 plays differ by about four points through luck alone.
<!-- end -->

# The Mill · Cases 5,001–6,000

A hundred chapters, twenty new silhouettes and three rules about a river, wet paper and second thoughts. The volume is written, laid out and playable, but closed: it opens by itself once every case in `dist/mill-budgets.mjs` has a move budget. Until then players keep the [long file](long-file.md) at 5,001–6,000.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 5,001 | Sluice | Every space you clear becomes a channel. Dig one unbroken channel from the spring to the wheel. |
| 5,251 | Pulp | Push a lump and it rolls until something stops it. Lumps that touch stick together, and enough of them make a sheet. |
| 5,501 | Rejects | A red-marked piece only accepts a match of four, or a power. A match of three sends it back to the top. |
| 5,751 | High water | No new rule. All three take turns, with everything from the press and the mail. |

Two rules changed after playing them:

- **Pulp** first moved one space at a time. Joining two lumps took a string of pushes with nothing to decide, and a board ran to 41–90 moves with hints. A lump now rolls until something stops it, so each push is a small aiming puzzle, and hints finish the same boards in 5–10. Hints count the pushes still needed, and a lump shows one dot for each lump in it.
- **Sluice** and **Rejects** play as planned. Their marks were made smaller after a look at the bigger board, so they never cover a piece.

Each rule was checked with three simulated players on the same boards: hints, a player who understands the rule, and one who ignores it. Ignoring it has to cost moves, or the rule is decoration.

| Rule | Hints | Understands it | Ignores it |
| --- | ---: | ---: | ---: |
| Sluice, easy to hard | 4–6 | 6–9 | 10–15 |
| Pulp, easy to hard | 5–10 | 15–21 | 52–90, and wins 3 of 16 hard boards |
| Rejects, easy to hard | 5–6 | 8–12 | 11–18 |

Nothing can lock a board. The water always has a route of spaces that can be matched, a wheel is always placed on one, and dug channels stay dug. Lumps can be pushed even when nothing matches, a new one drops in when a sheet is pressed, and a finished sheet folds into a plane. A reject keeps its color, falls like any piece and can be approved by any power or tool.

Each rule starts on a quiet board and has three practice boards in the same chapter. Later it opens every chapter in its era and shares the seventh case with the earlier rules. Boards in a debut chapter use at most three rules. All others use at most four, except the boss at the end of each volume, which may use five. No chapter repeats a sheet or a job, and no case repeats a sheet, job and extra rule from any case before it, the Night Train's planned ones included.

## The story

`dist/mill-story.mjs` has 20 volumes of five chapters. The train stops beside a still wheel, and Blueline is waiting. 5,001–5,250 is the dry valley, 5,251–5,500 goes from the pulp vat up to the dam, 5,501–5,750 is Redline learning to write YES, and 5,751–6,000 brings the dam down and the river home. Case 5,500 is the turn and case 6,000 the ending. `dist/mill-redline.mjs` has his 30 reviews, numbered 151–180. Pop-ups are drawn in `dist/mill-scenes.mjs`, and the 100 bonus cases are in `dist/mill-bonus.mjs`. Blueline is painted. She stands in the 29 chapters that mention her, and each pose loads with its scene. Art that would improve any of it is listed in [mill-art.md](mill-art.md).

## With and without the Night Train

The campaign is a list, so case 5,001 needs 5,000 cases in front of it. If a volume before this one has not shipped, `drawMill` marks those levels as filed and the engine deals them from the long file, board for board as today. Their chapters get a plain page each and their bonus cases keep the numbered editions. With the Night Train in place none of that is used.

Joining the two branches touches the same lines in 14 files. Every one is a list that needs both entries.

## First results, before the cases are settled again

All 1,000 cases have been measured with 200 attempts each, Pip's two extra moves and no tools, folds, staff skills or shuffles. Two repair passes followed. Targets are the ones in [volume four](fourth-thousand.md).

| Kind | Cases | Wins | In the win range | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| First boards | 3 | 90.7% | 2 | 30.5% | 32.9% | 12.0 | 52 |
| Openers, practice, breathers | 206 | 91.2% | 185 | 28.7% | 25.5% | 16.0 | 70 |
| Regular | 571 | 80.8% | 552 | 19.5% | 39.3% | 19.9 | 88 |
| Peak | 100 | 68.3% | 96 | 14.1% | 50.6% | 22.6 | 100 |
| Hard file | 20 | 57.8% | 18 | 11.1% | 58.2% | 22.3 | 98 |
| Boss | 100 | 74.7% | 100 | 14.6% | 45.6% | 23.3 | 111 |
| All | 1,000 | 80.7% | 953 | 20.2% | 37.9% | 19.7 | 89 |

**These numbers are not good enough to open the volume.** 885 cases meet every target here, but only 472 still do with 200 players the tuning never saw. Those players won 79.5%, and 88 cases fell more than five points outside their range. The tuning chose each budget on the same games it was judged by. `HOLD` in `calibrate-mill.mjs` settles the 636 doubtful cases again, aiming at the middle of each range and asking 200 other players to agree. Until that is done every row in `dist/mill-budgets.mjs` keeps its dash.

## Opening the volume

`millReady` in `dist/mill-budgets.mjs` is true once no row ends in a dash and the Print Shop is open. Setting `globalThis.volumeFourPreview` and `globalThis.volumeSixPreview` to true before the modules load opens it for tests and previews, and `mill-preview.mjs` does that.

After the last budget is in, run `node tools/build-map-art.mjs` and `node make-worker.mjs`. That brings in the Mill's five map pages (501–505), which then come round for all its hundred worlds. They wait in `art-source/map` until then, because a page in `dist` shows at its world even while the volume is closed.

When it opens:

- An endless board already in play at 5,001–6,000 loads and finishes as it was dealt. Boards carry their own rules in the save.
- Players past 5,001 keep their level, stars, coins and bonus stamps. The chapters they passed are open in the Storybook.
- Cases they replay are dealt from the new volume.

## Reproduce

```sh
node calibrate-mill.mjs /tmp/mill.jsonl
REPAIR=20 node calibrate-mill.mjs /tmp/mill.jsonl
REPAIR=40 node calibrate-mill.mjs /tmp/mill.jsonl
node mill-report.mjs /tmp/mill.jsonl /tmp/mill.json
node volume-six-test.mjs /tmp/mill.json
CHECK=50000 node calibrate-mill.mjs /tmp/check.jsonl
HOLD=100000 CHECKED=/tmp/check.jsonl node calibrate-mill.mjs /tmp/mill.jsonl
node mill-report.mjs /tmp/mill.jsonl /tmp/mill.json
CHECK=300000 node calibrate-mill.mjs /tmp/unseen.jsonl
```

A check plays the budgets in `dist/mill-budgets.mjs`, so the report always comes first.

`SAMPLE=1` limits any of them to the sample. `plan-mill.mjs` lays the cases out again and keeps every row that has been measured.

# The Mail Room · Cases 2,001–3,000

A hundred chapters, twenty new silhouettes and four rules about moving mail. Simulated players won 161,584 of 200,000 attempts (80.8%). A typical attempt took 19 turns and 85 modeled seconds. In 39.6% of wins, three or fewer moves were left.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 2,001 | Return address | Clear the arrows next to a parcel and it slides over cleared spaces to its matching stamp. |
| 2,251 | Postage due | In one move, clear the parcel's space and at least as many pieces as its red tag says. |
| 2,501 | Express lane | Clear the space under the cart to load a letter. The cart rolls one space after every move. |
| 2,751 | Dead letters | Clear the pieces below a letter to lower it into the tray. Match the letter itself and it goes back to the top. |

Two rules changed from their first pitch. Postage due asked for a printed number of one element, which was a collect goal with extra steps, so it now asks for one big move. Dead letters sent a letter back on any hit, which let a lucky cascade undo a good plan. Now only the player's own match does that, and the tray is two spaces deep.

Nothing can lock a board. Parcels only ever move closer, an unpaid tag can always be tried again, the cart keeps rolling and a letter is never destroyed. When a goal asks for more mail than fits, the next piece arrives at the end of the move.

Each rule starts on a quiet board and has three practice boards in the same chapter, with no other rules on them. Later it opens every chapter in its era and shares the seventh case with the earlier mail rules. Boards in a debut chapter use at most three rules. All others use at most four, except the boss at the end of each volume, which may use five.

## Results

Each case was played 200 times with Pip's two extra moves and no tools, folds, staff skills or shuffles. "Left" is the median share of moves left in a win.

| Kind | Cases | Target wins | Wins | Target left | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | --- | ---: | --- | ---: | ---: | ---: | ---: |
| First boards | 4 | 90–95% | 91.6% | up to 30% | 29.5% | 41.3% | 10.0 | 44 |
| Openers, practice, breathers | 208 | 90–95% | 91.5% | up to 30% | 28.0% | 29.3% | 15.1 | 66 |
| Regular | 568 | 78–88% | 80.9% | 10–20% | 19.3% | 40.2% | 19.6 | 86 |
| Peak, every ninth case | 100 | 65–75% | 67.9% | up to 12% | 13.4% | 53.5% | 21.1 | 96 |
| Hard file, one per volume | 20 | 55–65% | 58.3% | up to 10% | 11.5% | 56.0% | 23.6 | 100 |
| Boss | 100 | 72–82% | 75.0% | up to 15% | 14.8% | 46.9% | 22.6 | 110 |

Win rates land in their range on average. Peaks and hard files miss the moves-left target by about 1.5 points. At around 26 moves, one move is almost four points, and pushing further meant much longer boards. Taken one by one, 949 of 1,000 cases are in their win range, 640 meet the moves-left target and 613 do both.

The hardest cases are 2,635 and 2,985 (54.5% each). Bosses run long: 2,430 has the longest median at 147 seconds. Gentle case 2,431 leaves the most moves (37%). Every case is also won by the built-in hints alone with at least one of the shown moves to spare. Numbers for each case are in [third-thousand.csv](third-thousand.csv).

## Method

The player policy sees the visible board and never the move count, so one long run shows how an attempt would end under every budget. For each case the script first sizes the goals (pieces to collect, mail to send or boss health) until a typical attempt takes the intended number of turns, then picks the budget that best fits the win rate and the moves left. Cases that clearly missed were dealt again.

These figures come from the same players used for tuning, so they are slightly flattering. Before the last repairs to some 70 cases, a second group of 200 players on 330 cases won 79.5%, against 80.9% for the first group on the same cases. Their lowest case was 47.5%, a hard file.

The modeled seconds cover decisions and animations. They leave out menus, reading and device delays. Simulated players are not people, and people also bring tools, so watch real testers on the peaks first.

Every case is written out in `dist/mail-budgets.mjs`, so changes to earlier chapters cannot alter these boards. Endless boards that were already saved at 2,001–3,000 load unchanged.

## Reproduce

```sh
node calibrate-mail.mjs /tmp/mail.jsonl
REPAIR=20 node calibrate-mail.mjs /tmp/mail.jsonl
node mail-report.mjs /tmp/mail.jsonl /tmp/mail.json
node mailroom-test.mjs /tmp/mail.json
CHECK=1 node calibrate-mail.mjs /tmp/unseen.jsonl
```

Later repairs used `REPAIR=30` and up on single cases, named with `LEVELS`.

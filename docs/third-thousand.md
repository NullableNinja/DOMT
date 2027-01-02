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

## The boards since the new pace

The first 1,000 boards of the Mail Room were replaced in January 2027. The rules, the twenty silhouettes and the story stayed. Every level from 2,001 on now follows the plan of `dist/arrivals.mjs`: one new thing at most in about 46 levels, a cast of six known kinds for every twenty levels, a drawing on one board in ten and a memorable one every fifty. [The plan](plan-1001-3000.md) has the table, and [learning-curve.md](learning-curve.md) has the measured numbers of every level.

Each mail rule still opens on a quiet board. It has two practice boards in the same ten levels, then a rest, and only then shares a board with anything else. Later it opens every chapter in its era and takes turns on the seventh level with the older mail rules and the clips, tickets, blots and pins.

The first version's boards are still written out in `dist/mail-budgets.mjs`, because 301–2,000 were dealt around them. Nobody plays them. Boards that were open when the new ones came load and play on unchanged (`in-play-test.mjs`), and so do older endless boards.

## Tuning it again

```sh
FROM=2001 TO=3000 WORKERS=16 bash tune-middle.sh
node mailroom-test.mjs
```

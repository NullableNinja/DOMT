# The Print Shop · Cases 3,001–4,000

A hundred chapters, twenty new silhouettes and four rules about printing tomorrow's news. The volume is written, laid out and playable, but closed: a measured sample of about 100 cases is in `dist/press-budgets.mjs` and the other 900 have no move budget yet. Players keep the [long file](long-file.md) at 3,001–4,000 until the last one is in.

## The rules

| First case | Rule | In one sentence |
| --- | --- | --- |
| 3,001 | Ink roller | After each move the roller rolls one space toward the side where you cleared more. Roll it onto the gold plates. |
| 3,251 | Headline | Set the next letter with the size of your match: three for a small letter, four or more for a capital, a power for a gold one. |
| 3,501 | Lantern | Make a match that touches the light and Smudge walks to the matched space nearest the lamp. |
| 3,751 | Letterpress | Gather four of any one element on the plate and the press prints. Pieces slide across its edge without a match. |

Three of them changed in testing. To judge a rule, the calibration player played the same boards twice, once ignoring the rule and once playing for it. A rule that plays itself is not a decision.

- **Wet ink** became **Headline**. Ink dried on its own whether or not anyone avoided it, so both players finished in about the same time. Setting type by match size takes a player who ignores it 40 to 81 turns and a player who reads it 11.
- **Lantern** first asked for a chain of matches inside the light. About 95% of moves qualified. Now the light only follows a match that touches it, toward a lamp at a fixed distance: 25 turns without a plan, 15 with one.
- **Letterpress** first asked for three to five of a shown element, which depended on the deal. Any element now counts and it always takes four. Free swaps across the edge are a new verb, and they halve the time for a player who uses them (11 turns against 6 for three pages).

The ink roller kept its pitch. Ignoring it usually means running out of moves (81 turns against 20).

Nothing can lock a board. The roller always has a plate to aim at, any action can set the next letter when it is the right size, Smudge only ever gets closer, and the plate refills like the rest of the sheet. The plate also adds legal moves and never removes one.

Each rule starts on a quiet board and has three practice boards in the same chapter. Later it opens every chapter in its era and shares the seventh case with the earlier rules. Boards in a debut chapter use at most three rules. All others use at most four, except the boss at the end of each volume, which may use five.

## Sample results

SAMPLE_TABLE

## Opening the volume

`pressReady` in `dist/press-budgets.mjs` is true once no row ends in a dash. Until then the shapes, recipes, chapters, reviews, pop-ups and bonus cases all export nothing, and the campaign is 3,000 cases long. Cases 1–3,000 are byte-identical either way. Setting `globalThis.volumeFourPreview=true` before the modules load opens it for tests and previews.

When it opens:

- An endless board already in play at 3,001–4,000 loads and finishes as it was dealt. Boards carry their own rules in the save.
- Players past 3,001 keep their level, stars, coins and bonus stamps. The chapters they passed are open in the Storybook.
- Cases they replay are dealt from the new volume.

## Reproduce

```sh
node calibrate-press.mjs /tmp/press.jsonl
REPAIR=20 node calibrate-press.mjs /tmp/press.jsonl
node press-report.mjs /tmp/press.jsonl /tmp/press.json
node volume-four-test.mjs /tmp/press.json
CHECK=1 node calibrate-press.mjs /tmp/unseen.jsonl
```

`SAMPLE=1` limits any of them to the sample. `plan-press.mjs` lays the cases out again and should not be run once budgets exist.

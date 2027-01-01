# The Print Shop · Cases 3,001–4,000

A hundred chapters, twenty new silhouettes and four rules about printing tomorrow's news. The volume is written, laid out and playable, but closed: a measured sample of 99 cases is in `dist/press-budgets.mjs` and the other 901 have no move budget yet. Players keep the [long file](long-file.md) at 3,001–4,000 until the last one is in.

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
- **Letterpress** first asked for three to five of a shown element, which depended on the deal. Any element now counts and it always takes four. Free swaps across the edge are a new verb, and a player who uses them prints three pages in 5 turns instead of 15. A full plate used to print again and again in one move, so a lucky drop could win a case in two moves. Now it prints one page a move, and a second full plate waits for the next one.

The ink roller kept its pitch. Ignoring it usually means running out of moves (81 turns against 20).

Nothing can lock a board. The roller always has a plate to aim at, any action can set the next letter when it is the right size, Smudge only ever gets closer, and the plate refills like the rest of the sheet. The plate also adds legal moves and never removes one.

Each rule starts on a quiet board and has three practice boards in the same chapter. Later it opens every chapter in its era and shares the seventh case with the earlier rules. Boards in a debut chapter use at most three rules. All others use at most four, except the boss at the end of each volume, which may use five. No chapter repeats a sheet or a job, and no case repeats a sheet, job and extra rule from any of the 3,000 before it.

## Sample results

99 cases: six from each debut chapter, then every thirteenth. Each was played 200 times with Pip's two extra moves and no tools, folds, staff skills or shuffles, exactly as for the [Mail Room](third-thousand.md). "Left" is the median share of moves left in a win.

| Kind | Cases | Target wins | Wins | Target left | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | --- | ---: | --- | ---: | ---: | ---: | ---: |
| First boards | 4 | 90–95% | 91.5% | up to 30% | 26.9% | 39.6% | 12.6 | 49 |
| Openers, practice, breathers | 28 | 90–95% | 92.1% | up to 30% | 27.6% | 27.1% | 16.9 | 71 |
| Regular | 43 | 78–88% | 81.2% | 10–20% | 19.9% | 39.0% | 19.6 | 86 |
| Peak, every ninth case | 11 | 65–75% | 68.2% | up to 12% | 14.0% | 46.0% | 24.1 | 104 |
| Hard file, one per volume | 1 | 55–65% | 61.0% | up to 10% | 12.0% | 52.5% | 22.6 | 99 |
| Boss | 12 | 72–82% | 75.5% | up to 15% | 15.2% | 43.0% | 23.5 | 112 |
| All | 99 | | 82.3% | | 21.1% | 36.5% | 19.6 | 88 |

97 of 99 cases are in their win range. Like the Mail Room, peaks and hard files miss the moves-left target by about two points. Boards with the new rules win 90–93% of the time. Letterpress boards leave the most moves (31%), because gathering four depends more on what falls. Every sampled case is also won by the built-in hints alone.

A second group of 200 players the tuning never saw won 81.8% on the same 99 cases, against 82.3% for the first group. Their lowest was 61.5%, at 3,219, a peak.

Numbers for each case are in [fourth-thousand.csv](fourth-thousand.csv).

## Still to measure

The other 901 cases need a run of `calibrate-press.mjs` and its repair pass. Start from the sample so its boards stay as they are:

```sh
gunzip -c docs/fourth-thousand-sample.jsonl.gz > /tmp/press.jsonl
```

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

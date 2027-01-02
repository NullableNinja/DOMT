# The Print Shop · Cases 3,001–4,000

A hundred chapters, twenty new silhouettes and four rules about printing tomorrow's news. All 1,000 cases are measured and the volume is open. It takes the place of the [long file](long-file.md) at 3,001–4,000, which carries on unchanged from 4,001.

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

## Results

Each case was played 200 times with Pip's two extra moves and no tools, folds, staff skills or shuffles, exactly as for the [Mail Room](third-thousand.md). "Left" is the median share of moves left in a win.

| Kind | Cases | Target wins | Wins | In range | Target left | Left | Wins with 3 or fewer left | Turns | Median seconds |
| --- | ---: | --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| First boards | 4 | 90–96% | 91.6% | 4 | up to 30% | 25.8% | 38.2% | 13.1 | 51 |
| Openers, practice, breathers | 208 | 90–95% | 91.7% | 193 | up to 30% | 27.6% | 27.7% | 16.6 | 72 |
| Regular | 568 | 78–88% | 80.7% | 549 | 10–20% | 19.5% | 39.6% | 20.2 | 88 |
| Peak, every ninth case | 100 | 65–75% | 68.3% | 99 | up to 12% | 13.8% | 50.0% | 23.0 | 104 |
| Hard file, one per volume | 20 | 55–65% | 58.0% | 20 | up to 10% | 10.5% | 58.7% | 23.3 | 104 |
| Boss | 100 | 72–82% | 74.9% | 100 | up to 15% | 15.3% | 44.2% | 23.1 | 112 |
| All | 1,000 | | 80.8% | 965 | | 20.0% | 38.4% | 20.0 | 89 |

That is 161,545 wins in 200,000 attempts. The four eras land within half a point of each other. Peaks still leave almost two points more than their target. Hard files came down to half a point by aiming them at slightly longer games. Lantern and Letterpress boards leave the most moves (30–31%), because both depend more on what falls. The lowest case is 3,485, a hard file, at 55%. Forty-two cases run past two minutes, and the longest is 3,423 at 169 seconds.

Every case is also won by the built-in hints alone, with at least one move to spare.

Openers and breathers, marked `gentle` in the table of cases, are meant to be generous. Do not trim their moves or enlarge their goals because a player with a coworker has moves to spare.

A second group of 200 players the tuning never saw played 99 of the cases and won 81.2%, against 82.2% for the first group. Their lowest was 61.5%, at 3,219, a peak.

Numbers for each case are in [fourth-thousand.csv](fourth-thousand.csv).

No board shows more than three goals or, outside the boss at the end of a volume, more than four rules. The first layout had 208 boards with a fourth goal. They dropped a color collection and were measured again. Storm boards sometimes drew an extra ink blot, so the calibration now passes over those deals.

## Taking over from the long file

`pressReady` in `dist/press-budgets.mjs` is true once no row ends in a dash. If one did, every part of the volume would export nothing and the long file would return. Cases 1–3,000 and 4,001 onward are byte-identical either way.

- A board already in play at 3,001–4,000 loads and finishes as it was dealt, whether it came from the older endless deals or the long file. Boards carry their own rules in the save. `in-play-test.mjs` plays 78 of them, recorded with those releases in `docs/boards-in-play.json.gz`.
- Players past 3,001 keep their level, stars, coins and bonus stamps. The chapters they passed are open in the Storybook.
- New boards and replays are dealt from the new volume.

## Reproduce

```sh
node calibrate-press.mjs /tmp/press.jsonl
REPAIR=20 node calibrate-press.mjs /tmp/press.jsonl
node press-report.mjs /tmp/press.jsonl /tmp/press.json
node volume-four-test.mjs /tmp/press.json
SAMPLE=1 CHECK=1 node calibrate-press.mjs /tmp/unseen.jsonl
```

`SAMPLE=1` limits any of them to 99 cases: six from each debut chapter, then every thirteenth. `plan-press.mjs` lays the cases out again and should not be run once budgets exist.

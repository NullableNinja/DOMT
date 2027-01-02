# The Mill · Cases 5,001–6,000

A hundred chapters, twenty new silhouettes and three rules about a river, wet paper and second thoughts. Every case has a measured move budget, so the volume is open wherever the Print Shop is.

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

## Results

Every case was tuned with simulated players who have Pip's two extra moves and no tools, folds, coworker skills or shuffles. Then 200 players the tuning never saw played the final deals and moves, before the hand changes below. Targets are the ones in [volume four](fourth-thousand.md).

| Kind | Cases | Wins, unseen players |
| --- | ---: | ---: |
| First boards | 3 | 91.2% |
| Openers, practice, breathers | 206 | 91.6% |
| Regular | 571 | 81.8% |
| Peak | 100 | 69.5% |
| Hard file | 20 | 57.8% |
| Boss | 100 | 75.7% |
| All | 1,000 | 81.5% |

804 of the 1,000 cases were inside their win range, and 14 were more than five points outside. With 200 players a case, that check can hardly see finer than this.

A separate run played 985 cases 48 times each with a coworker on duty: 86.6% on a first try, 77.5% on tough cases, 82.4% on bosses, 93.1% on breathers, and 99.9% of cases won within three tries.

### Changed by hand

Fifteen cases got a different goal, size, board or extra rule, in `mill-hand.json`, and were measured again with players from 500000 on. An independent run then played each of them 384 times with a coworker and accepted them. Where several deals were tried, the best one was kept, so the two columns flatter it a little.

| Case | Kind | Win range | 200 new players | All 600 |
| --- | --- | --- | ---: | ---: |
| 5,197 | regular | 78–88% | 82.5% | 81.8% |
| 5,278 | regular | 78–88% | 78.5% | 79.7% |
| 5,285 | hard file | 55–65% | 60.5% | 58.7% |
| 5,359 | peak | 65–75% | 73.5% | 70.5% |
| 5,409 | peak | 65–75% | 67.0% | 65.5% |
| 5,421 | breather | 90–95% | 88.0% | 90.2% |
| 5,441 | breather | 90–95% | 93.0% | 90.2% |
| 5,488 | regular | 78–88% | 78.5% | 80.8% |
| 5,491 | breather | 90–95% | 87.5% | 84.7% |
| 5,514 | regular | 78–88% | 81.0% | 80.8% |
| 5,532 | regular | 78–88% | 80.0% | 82.2% |
| 5,775 | regular | 78–88% | 85.0% | 84.7% |
| 5,819 | peak | 65–75% | 68.0% | 70.2% |
| 5,832 | regular | 78–88% | 80.5% | 79.7% |
| 5,960 | boss | 72–82% | 81.5% | 77.3% |

Nine cases have another number of moves, in `mill-moves.json`, chosen from plays with a coworker: 5,049, 5,269, 5,273, 5,359, 5,489, 5,549, 5,563, 5,579 and 5,708. So 5,359 is shorter than in the table above. Without a coworker's skill the shortened ones are much harder. Counted back from the old plays, 5,269 comes out at 41%, 5,049 at 46%, 5,489 at 50%, 5,359 at 56% and 5,708 at 68%.

### Known misses

- 5,178, 5,451 and 5,901 are three to six points harder than their range over 800 plays. They were left alone.
- 5,491 and 5,421 are still a little hard for breathers.
- 5,198 is generous with a coworker. Without one it wins 81%, so it was left alone.

## Coworkers and bosses

- Reject boards have no blockers, so there the skill of Boximus, the Auditor and Karen approves two red-marked pieces, and their card says so. All of them at once would finish up to half a board. The effect of this on the win rate has not been measured.
- No skill, fold or starting power turns a red-marked piece into a power.
- Bosses at 5,010–6,000 were measured on their plain sheet, without marked strikes. Until `tune-bosses.mjs` has fitted them they use its estimate for later bosses: about 14% more health and 22% fewer moves.

## How it opened

`millReady` in `dist/mill-budgets.mjs` is true once no row ends in a dash and the Print Shop is open. Setting `globalThis.volumeFourPreview` and `globalThis.volumeSixPreview` to true before the modules load opens it for tests and previews, and `mill-preview.mjs` does that.

`node tools/build-map-art.mjs` and `node make-worker.mjs` brought in the Mill's five map pages (501–505), which come round for all its hundred worlds.

For players who were already past it:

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
HOLD=500000 EDIT=mill-hand.json LEVELS=5197,5278 node calibrate-mill.mjs /tmp/mill.jsonl
```

A check plays the budgets in `dist/mill-budgets.mjs`, so the report always comes first.

`SAMPLE=1` limits any of them to the sample. `plan-mill.mjs` lays the cases out again and keeps every row that has been measured.
